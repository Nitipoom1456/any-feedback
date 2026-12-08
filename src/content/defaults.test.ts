import { createEnvironment } from '../../apps-script/tests/fakes'
import { defaults } from './defaults'

test('bundled defaults mirror exactly what setup() seeds and doGet serves', () => {
  const { script } = createEnvironment()
  script.setup()
  const { ok, ...served } = JSON.parse(script.doGet({ parameter: { action: 'config' } }).getContent())
  expect(ok).toBe(true)
  expect(defaults).toEqual(served)
})
