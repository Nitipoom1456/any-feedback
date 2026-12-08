import { th } from './th'
import { en } from './en'

test('Thai and English dictionaries have the same keys and no blanks', () => {
  expect(Object.keys(en).sort()).toEqual(Object.keys(th).sort())
  for (const value of [...Object.values(th), ...Object.values(en)]) expect(value.trim()).not.toBe('')
})

test('error toasts use the copy from the spec', () => {
  expect(th.errorRateLimited).toBe('ส่งถี่ไปนิด ลองใหม่อีกสักครู่นะ')
  expect(th.errorGeneric).toBe('ส่งไม่สำเร็จ ลองใหม่อีกครั้งนะ')
})
