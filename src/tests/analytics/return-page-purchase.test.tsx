import { isValidElement, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const stripeMock = vi.hoisted(() => ({ retrieve: vi.fn() }))
vi.mock('@/lib/stripe', () => ({ stripe: { checkout: { sessions: { retrieve: stripeMock.retrieve } } } }))
vi.mock('next/navigation', () => ({ redirect: vi.fn() }))

import Return from '@/app/(frontend)/return/page'
import TrackVoucherPurchase from '@/components/analytics/track-voucher-purchase'

/** Props of every TrackVoucherPurchase element in a rendered server-component tree. */
function findPurchaseTrackers(node: ReactNode): Array<Record<string, unknown>> {
  if (Array.isArray(node)) return node.flatMap(findPurchaseTrackers)
  if (!isValidElement(node)) return []
  const props = node.props as { children?: ReactNode } & Record<string, unknown>
  const own = node.type === TrackVoucherPurchase ? [props] : []
  return [...own, ...findPurchaseTrackers(props.children)]
}

function mockOrderApi({ isDuplicate, ok = true }: { isDuplicate: boolean; ok?: boolean }) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url.endsWith('/api/create-order')) {
        return { ok, json: async () => ({ orderId: 'order-1', isDuplicate }) }
      }
      return { ok: true, json: async () => ({ voucherCode: 'GIFT-1', isDuplicate }) }
    }),
  )
}

async function renderReturnPage() {
  return Return({ searchParams: Promise.resolve({ session_id: 'cs_live_a1b2c3d4e5f6g7h8' }) })
}

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  stripeMock.retrieve.mockResolvedValue({
    status: 'complete',
    customer_details: { email: 'guest@example.com', name: 'Guest' },
    amount_total: 7500,
    currency: 'eur',
    line_items: { data: [{ description: 'Gutschein', quantity: 1, amount_total: 7500 }] },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('/return voucher purchase tracking', () => {
  it('tracks a newly created order with amount and currency only', async () => {
    mockOrderApi({ isDuplicate: false })

    const trackers = findPurchaseTrackers(await renderReturnPage())

    // orderRef is the last 8 characters of the session id, used only as an in-memory guard.
    expect(trackers).toEqual([{ orderRef: 'e5f6g7h8', amount: 75, currency: 'EUR' }])
  })

  it('does not track again when the page is reloaded for an existing order', async () => {
    mockOrderApi({ isDuplicate: true })

    expect(findPurchaseTrackers(await renderReturnPage())).toEqual([])
  })

  it('does not track when the order could not be saved', async () => {
    mockOrderApi({ isDuplicate: false, ok: false })

    expect(findPurchaseTrackers(await renderReturnPage())).toEqual([])
  })
})
