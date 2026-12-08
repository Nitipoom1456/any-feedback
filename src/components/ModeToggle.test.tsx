import { render, screen } from '@testing-library/react'
import { ModeToggle } from './ModeToggle'

test('disables Deep talk and shows a note when there are no questions', () => {
  render(<ModeToggle mode="quick" deepAvailable={false} onChange={() => {}} />)
  expect(screen.getByRole('radio', { name: 'Deep talk 💭' })).toBeDisabled()
  expect(screen.getByText('ตอนนี้ยังไม่มีคำถามสำหรับ Deep talk นะ')).toBeInTheDocument()
})

test('enables Deep talk when questions exist', () => {
  render(<ModeToggle mode="quick" deepAvailable onChange={() => {}} />)
  expect(screen.getByRole('radio', { name: 'Deep talk 💭' })).toBeEnabled()
})
