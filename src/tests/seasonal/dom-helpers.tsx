/**
 * Minimal React-in-a-DOM harness for the seasonal pop-up tests (run them with
 * `// @vitest-environment happy-dom`). Uses React's own `act`, no extra library.
 */
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { vi } from 'vitest'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

export function mount(ui: ReactNode) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  act(() => root.render(ui))

  return {
    container,
    rerender: (next: ReactNode) => act(() => root.render(next)),
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

/** Element by aria-label anywhere in the document, or null. */
export function byLabel(label: string): HTMLElement | null {
  return document.querySelector(`[aria-label="${label}"]`)
}

export function click(element: Element | null) {
  if (!element) throw new Error('Element to click was not found')
  act(() => (element as HTMLElement).click())
}

export function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

export function pressKey(key: string) {
  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  })
}
