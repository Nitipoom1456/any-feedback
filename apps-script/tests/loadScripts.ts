import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import vm from 'node:vm'

export function loadScripts<T = Record<string, any>>(files: string[], globals: Record<string, unknown> = {}): T {
  const context = vm.createContext({ ...globals })
  for (const file of files) vm.runInContext(readFileSync(resolve(process.cwd(), 'apps-script', file), 'utf8'), context, { filename: file })
  return context as T
}
