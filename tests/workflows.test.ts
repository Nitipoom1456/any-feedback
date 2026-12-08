import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parse } from 'yaml'

interface Step {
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
