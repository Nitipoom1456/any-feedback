import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { defaults } from './content/defaults'
import { thaiLeftovers } from './test/visibleText'

async function renderApp() {
  render(<App />)
  return screen.findByRole('heading', { name: 'Anytime Feedback' })
}

test('renders the shell from bundled defaults when no endpoint is configured', async () => {
  await renderApp()
  expect(screen.getByText(defaults.settings.greeting_th)).toBeInTheDocument()
})

test('opens in Thai on Quick mode', async () => {
  await renderApp()
  expect(document.documentElement.lang).toBe('th')
  const modes = screen.getByRole('radiogroup', { name: 'โหมด' })
  expect(within(modes).getByRole('radio', { name: 'Quick ⚡' })).toBeChecked()
  expect(within(modes).getByRole('radio', { name: 'Deep talk 💭' })).not.toBeChecked()
})

test('the TH/EN toggle switches every visible string to English and back', async () => {
  const user = userEvent.setup()
  await renderApp()
  await user.click(screen.getByRole('button', { name: /EN/ }))
  expect(document.documentElement.lang).toBe('en')
  expect(screen.getByText(defaults.settings.greeting_en)).toBeInTheDocument()
  expect(thaiLeftovers()).toEqual([])
  await user.click(screen.getByRole('button', { name: /TH/ }))
  expect(screen.getByText(defaults.settings.greeting_th)).toBeInTheDocument()
})

test('switching mode updates the toggle', async () => {
  const user = userEvent.setup()
  await renderApp()
  await user.click(screen.getByRole('radio', { name: 'Deep talk 💭' }))
  expect(screen.getByRole('radio', { name: 'Deep talk 💭' })).toBeChecked()
})

test('Quick mode shows the name field, mascot and message box', async () => {
  await renderApp()
  expect(screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น')).toHaveValue('')
  expect(screen.getByRole('img', { name: 'น้องบล็อบ มาสคอตของภูมิ' })).toBeInTheDocument()
  expect(screen.getByLabelText('ข้อความถึงภูมิ')).toBeInTheDocument()
})

test('switching language re-rolls the placeholder name but keeps a typed one', async () => {
  const user = userEvent.setup()
  await renderApp()
  const input = screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น')
  await user.click(screen.getByRole('button', { name: /EN/ }))
  expect(screen.getByLabelText('Name Poom will see').getAttribute('placeholder')).toMatch(/^[A-Z][a-z]+ [A-Z]/)
  await user.type(input, 'Mint')
  await user.click(screen.getByRole('button', { name: /TH/ }))
  expect(screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น')).toHaveValue('Mint')
})
