import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithLang } from '../test/render'
import { NameField } from './NameField'

test('shows an empty input with the random name as placeholder', () => {
  renderWithLang(<NameField value="" placeholder="นากใจดี 🦦" onChange={() => {}} onReroll={() => {}} />)
  const input = screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น')
  expect(input).toHaveValue('')
  expect(input).toHaveAttribute('placeholder', 'นากใจดี 🦦')
})

test('the dice button re-rolls', async () => {
  const onReroll = vi.fn()
  renderWithLang(<NameField value="" placeholder="x" onChange={() => {}} onReroll={onReroll} />)
  await userEvent.click(screen.getByRole('button', { name: 'สุ่มชื่อใหม่' }))
  expect(onReroll).toHaveBeenCalledTimes(1)
})

test('caps the name at 40 characters', () => {
  const onChange = vi.fn()
  renderWithLang(<NameField value="" placeholder="x" onChange={onChange} onReroll={() => {}} />)
  fireEvent.change(screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น'), { target: { value: '🦦'.repeat(45) } })
  expect(onChange).toHaveBeenCalledWith('🦦'.repeat(40))
})
