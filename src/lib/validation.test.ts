import { validateSubmission } from './validation'
import { validationCases } from './validationCases'

describe('validateSubmission (client)', () => {
  test.each(validationCases.filter((c) => !c.serverOnly))('$label → valid: $valid', ({ body, valid }) => {
    expect(validateSubmission(body)).toBe(valid)
  })
})
