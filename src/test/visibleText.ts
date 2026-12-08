const THAI = /[฀-๿]/

export function thaiLeftovers(root: HTMLElement = document.body): string[] {
  const found: string[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const value = walker.currentNode.textContent ?? ''
    if (THAI.test(value)) found.push(value)
  }
  root.querySelectorAll('*').forEach((el) => {
    for (const attr of ['placeholder', 'aria-label', 'title', 'alt']) {
      const value = el.getAttribute(attr)
      if (value && THAI.test(value)) found.push(`${attr}=${value}`)
    }
  })
  return found
}
