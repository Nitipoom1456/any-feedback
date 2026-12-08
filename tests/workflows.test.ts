import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parse } from 'yaml'

interface Step {
  id?: string
  name?: string
  uses?: string
  run?: string
  with?: Record<string, unknown>
  env?: Record<string, string>
}

interface Job {
  'runs-on': string
  environment?: string | { name: string }
  steps: Step[]
}

interface Workflow {
  on: Record<string, unknown>
  permissions: Record<string, string>
  concurrency?: { group: string; 'cancel-in-progress'?: boolean }
  jobs: Record<string, Job>
}

const load = (name: string): { workflow: Workflow; raw: string } => {
  const raw = readFileSync(resolve(process.cwd(), '.github/workflows', name), 'utf8')
  return { workflow: parse(raw) as Workflow, raw }
}

const allSteps = (workflow: Workflow) => Object.values(workflow.jobs).flatMap((job) => job.steps)

const runIndex = (steps: Step[], command: string) => steps.findIndex((step) => step.run?.split('\n').some((line) => line.trim() === command))

const PINNED = /^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/

describe('ci.yml', () => {
  const { workflow, raw } = load('ci.yml')
  const steps = allSteps(workflow)

  test('runs on pushes to main and on pull requests, never on tags', () => {
    expect(workflow.on).toEqual({ push: { branches: ['main'] }, pull_request: null })
  })

  test('grants the token read-only access to contents', () => {
    expect(workflow.permissions).toEqual({ contents: 'read' })
  })

  test('installs, tests, builds and audits in that order', () => {
    const order = ['npm ci', 'npm test', 'npm run build', 'npm audit --audit-level=high'].map((command) => runIndex(steps, command))
    expect(order.every((index) => index >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
  })

  test('pins every action to a full commit SHA', () => {
    const uses = steps.filter((step) => step.uses).map((step) => step.uses!)
    expect(uses.length).toBeGreaterThan(0)
    for (const action of uses) expect(action).toMatch(PINNED)
  })

  test('does not leave the git token in the checkout', () => {
    const checkout = steps.find((step) => step.uses?.startsWith('actions/checkout@'))!
    expect(checkout.with).toMatchObject({ 'persist-credentials': false })
  })

  test('uses Node 22', () => {
    const setup = steps.find((step) => step.uses?.startsWith('actions/setup-node@'))!
    expect(setup.with).toMatchObject({ 'node-version': 22 })
  })

  test('has no comments', () => {
    expect(raw.split('\n').filter((line) => line.trim().startsWith('#') || / #/.test(line))).toEqual([])
  })
})

describe('release.yml', () => {
  const { workflow, raw } = load('release.yml')
  const jobs = Object.values(workflow.jobs)
  const steps = allSteps(workflow)
  const deployIndex = steps.findIndex((step) => step.uses?.startsWith('cloudflare/wrangler-action@'))
  const deploy = steps[deployIndex]
  const runScripts = steps.map((step) => step.run ?? '').join('\n')

  test('runs only when a v* tag is pushed', () => {
    expect(workflow.on).toEqual({ push: { tags: ['v*'] } })
  })

  test('deploys through the production environment', () => {
    expect(jobs).toHaveLength(1)
    const environment = jobs[0].environment
    expect(typeof environment === 'string' ? environment : environment?.name).toBe('production')
  })

  test('grants the token read-only access to contents', () => {
    expect(workflow.permissions).toEqual({ contents: 'read' })
  })

  test('never cancels a release that is already deploying', () => {
    expect(workflow.concurrency).toEqual({ group: 'release', 'cancel-in-progress': false })
  })

  test('pins every action to a full commit SHA and keeps the git token out of the checkout', () => {
    for (const step of steps.filter((s) => s.uses)) expect(step.uses).toMatch(PINNED)
    expect(steps.find((s) => s.uses?.startsWith('actions/checkout@'))!.with).toMatchObject({ 'persist-credentials': false })
  })

  test('installs, tests and builds before deploying', () => {
    const order = ['npm ci', 'npm test', 'npm run build'].map((command) => runIndex(steps, command))
    expect(order.every((index) => index >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(deployIndex).toBeGreaterThan(order[2])
  })

  test('builds with the Apps Script URL from the environment variables', () => {
    const build = steps[runIndex(steps, 'npm run build')]
    expect(build.env).toEqual({ VITE_APPS_SCRIPT_URL: '${{ vars.VITE_APPS_SCRIPT_URL }}' })
  })

  test('stops before building when a required variable is missing or the project name is unsafe', () => {
    const guardIndex = steps.findIndex((step) => step.run?.includes('CLOUDFLARE_PAGES_PROJECT') && step.run.includes('VITE_APPS_SCRIPT_URL'))
    expect(guardIndex).toBeGreaterThanOrEqual(0)
    expect(guardIndex).toBeLessThan(runIndex(steps, 'npm run build'))
    const guard = steps[guardIndex]
    expect(guard.env).toEqual({
      VITE_APPS_SCRIPT_URL: '${{ vars.VITE_APPS_SCRIPT_URL }}',
      CLOUDFLARE_PAGES_PROJECT: '${{ vars.CLOUDFLARE_PAGES_PROJECT }}',
    })
    expect(guard.run).toContain('^[a-z0-9-]+$')
  })

  test('checks the built bundle really contains the Apps Script URL', () => {
    const checkIndex = steps.findIndex((step) => step.run?.includes('dist/assets/'))
    expect(checkIndex).toBeGreaterThan(runIndex(steps, 'npm run build'))
    expect(checkIndex).toBeLessThan(deployIndex)
    expect(steps[checkIndex].env).toEqual({ VITE_APPS_SCRIPT_URL: '${{ vars.VITE_APPS_SCRIPT_URL }}' })
  })

  test('deploys dist to the Pages project as production with the Cloudflare secrets', () => {
    expect(deploy.uses).toMatch(PINNED)
    expect(deploy.with).toEqual({
      apiToken: '${{ secrets.CLOUDFLARE_API_TOKEN }}',
      accountId: '${{ secrets.CLOUDFLARE_ACCOUNT_ID }}',
      command: 'pages deploy dist --project-name=${{ vars.CLOUDFLARE_PAGES_PROJECT }} --branch=main --commit-hash=${{ github.sha }}',
    })
  })

  test('deploys with the wrangler version locked in package-lock.json', () => {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'))
    const lock = JSON.parse(readFileSync(resolve(process.cwd(), 'package-lock.json'), 'utf8'))
    expect(pkg.devDependencies.wrangler).toMatch(/^\d+\.\d+\.\d+$/)
    expect(lock.packages['node_modules/wrangler'].version).toBe(pkg.devDependencies.wrangler)
    expect(lock.packages['node_modules/wrangler'].integrity).toMatch(/^sha512-/)
    expect(deploy.with).not.toHaveProperty('wranglerVersion')
  })

  test('fails the run unless Cloudflare reports the upload as the production deployment', () => {
    expect(deploy.id).toBe('deploy')
    const verify = steps[deployIndex + 1]
    expect(verify.env).toEqual({ PAGES_ENVIRONMENT: '${{ steps.deploy.outputs.pages-environment }}' })
    expect(verify.run).toContain('"$PAGES_ENVIRONMENT" == production')
  })

  test('uses the secrets only in the deploy step', () => {
    expect(raw.match(/secrets\./g)).toHaveLength(2)
    expect(runScripts).not.toMatch(/secrets\.|\$\{\{/)
  })

  test('never puts tag names or event data into a command', () => {
    expect(raw).not.toMatch(/github\.(ref_name|ref|head_ref|event)\b/)
  })

  test('has no comments', () => {
    expect(raw.split('\n').filter((line) => line.trim().startsWith('#') || / #/.test(line))).toEqual([])
  })
})
