import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const SCRIPT = resolve(process.cwd(), 'scripts/release.sh')

const cleanEnv = {
  PATH: process.env.PATH ?? '',
  HOME: tmpdir(),
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_TERMINAL_PROMPT: '0',
}

function sh(cwd: string, command: string, args: string[]) {
  const result = spawnSync(command, args, { cwd, env: cleanEnv, encoding: 'utf8' })
  return { status: result.status, stdout: result.stdout, stderr: result.stderr }
}

function git(cwd: string, ...args: string[]) {
  const result = sh(cwd, 'git', args)
  if (result.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${result.stderr}`)
  return result.stdout.trim()
}

function configure(repo: string) {
  git(repo, 'config', 'user.name', 'Release Test')
  git(repo, 'config', 'user.email', 'release@example.com')
  git(repo, 'config', 'commit.gpgsign', 'false')
  git(repo, 'config', 'tag.gpgsign', 'false')
}

const roots: string[] = []

function setup() {
  const root = mkdtempSync(join(tmpdir(), 'release-test-'))
  roots.push(root)
  const remote = join(root, 'remote.git')
  const work = join(root, 'work')
  git(root, 'init', '--bare', '-q', '-b', 'main', remote)
  git(root, 'clone', '-q', remote, work)
  configure(work)
  git(work, 'switch', '-q', '-c', 'main')
  writeFileSync(join(work, 'app.txt'), 'v1')
  git(work, 'add', '.')
  git(work, 'commit', '-q', '-m', 'first')
  git(work, 'push', '-q', '-u', 'origin', 'main')
  return { root, remote, work }
}

const release = (repo: string, mode: string, version: string) => sh(repo, 'bash', [SCRIPT, mode, version])

afterAll(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true })
})

describe('scripts/release.sh', () => {
  test.each(['', 'v1.2', '1.2.3', 'v1.2.3-beta', 'v1.2.3 ', 'v01.2'])('rejects the version %j', (version) => {
    const { work } = setup()
    const result = release(work, 'check', version)
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('VERSION')
  })

  test('rejects an unknown subcommand', () => {
    const { work } = setup()
    const result = release(work, 'ship', 'v1.0.0')
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('usage')
  })

  test('refuses to release from a branch other than main', () => {
    const { work } = setup()
    git(work, 'switch', '-q', '-c', 'feature')
    const result = release(work, 'check', 'v1.0.0')
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('main')
  })

  test('refuses to release with uncommitted changes', () => {
    const { work } = setup()
    writeFileSync(join(work, 'draft.txt'), 'wip')
    const result = release(work, 'check', 'v1.0.0')
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('commit or stash')
  })

  test('refuses when main has commits that are not on origin', () => {
    const { work } = setup()
    writeFileSync(join(work, 'app.txt'), 'v2')
    git(work, 'commit', '-q', '-am', 'local only')
    const result = release(work, 'check', 'v1.0.0')
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('origin/main')
  })

  test('refuses when origin has commits main does not', () => {
    const { root, remote, work } = setup()
    const other = join(root, 'other')
    git(root, 'clone', '-q', remote, other)
    configure(other)
    writeFileSync(join(other, 'app.txt'), 'v2')
    git(other, 'commit', '-q', '-am', 'someone else')
    git(other, 'push', '-q', 'origin', 'main')
    const result = release(work, 'check', 'v1.0.0')
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('origin/main')
  })

  test('refuses a version that is already tagged locally', () => {
    const { work } = setup()
    git(work, 'tag', 'v1.0.0')
    const result = release(work, 'check', 'v1.0.0')
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('v1.0.0 already exists')
  })

  test('refuses a version that is already tagged on origin', () => {
    const { root, remote, work } = setup()
    const other = join(root, 'other')
    git(root, 'clone', '-q', remote, other)
    configure(other)
    git(other, 'tag', 'v1.0.0')
    git(other, 'push', '-q', 'origin', 'v1.0.0')
    const result = release(work, 'check', 'v1.0.0')
    expect(result.status).not.toBe(0)
    expect(result.stderr).toContain('v1.0.0 already exists')
  })

  test('check passes on a clean, up-to-date main and creates nothing', () => {
    const { work, remote } = setup()
    const result = release(work, 'check', 'v1.0.0')
    expect(result.status).toBe(0)
    expect(git(work, 'tag', '--list')).toBe('')
    expect(git(remote, 'tag', '--list')).toBe('')
  })

  test('tag creates an annotated tag on HEAD and pushes it to origin', () => {
    const { work, remote } = setup()
    const result = release(work, 'tag', 'v1.0.0')
    expect(result.status).toBe(0)
    expect(git(work, 'cat-file', '-t', 'v1.0.0')).toBe('tag')
    expect(git(work, 'rev-parse', 'v1.0.0^{commit}')).toBe(git(work, 'rev-parse', 'HEAD'))
    expect(git(remote, 'rev-parse', 'v1.0.0^{commit}')).toBe(git(work, 'rev-parse', 'HEAD'))
  })

  test('a rejected push removes the local tag so the release can be retried', () => {
    const { work, remote } = setup()
    const hook = join(remote, 'hooks', 'pre-receive')
    writeFileSync(hook, '#!/bin/sh\nexit 1\n', { mode: 0o755 })
    const failed = release(work, 'tag', 'v1.0.0')
    expect(failed.status).not.toBe(0)
    expect(failed.stderr).toContain('nothing was released')
    expect(git(work, 'tag', '--list')).toBe('')
    rmSync(hook)
    expect(release(work, 'tag', 'v1.0.0').status).toBe(0)
    expect(git(remote, 'rev-parse', 'v1.0.0^{commit}')).toBe(git(work, 'rev-parse', 'HEAD'))
  })
})
