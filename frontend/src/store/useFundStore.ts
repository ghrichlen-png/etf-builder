import { create } from 'zustand'
import client from '../api/client'
import type { Fund, Holding } from '../types'

// Backend returns snake_case; map to camelCase Fund shape
function mapFund(raw: Record<string, unknown>): Fund {
  return {
    id: raw.id as string,
    userId: raw.user_id as string,
    name: raw.name as string,
    ticker: raw.ticker as string,
    description: raw.description as string,
    totalValue: raw.total_value as number,
    createdAt: raw.created_at as string,
    updatedAt: raw.updated_at as string,
    holdings: ((raw.holdings ?? []) as Record<string, unknown>[]).map(mapHolding),
  }
}

function mapHolding(raw: Record<string, unknown>): Holding {
  return {
    id: raw.id as string,
    fundId: raw.fund_id as string,
    symbol: raw.symbol as string,
    name: raw.name as string,
    weight: raw.weight as number,
    shares: raw.shares as number | null,
    price: raw.price as number | null,
    sector: raw.sector as string | null,
    marketCap: raw.market_cap as number | null,
  }
}

interface FundStore {
  funds: Fund[]
  activeFund: Fund | null
  isLoading: boolean
  error: string | null

  fetchFunds: () => Promise<void>
  fetchFund: (id: string) => Promise<void>
  createFund: (name: string, ticker: string, description: string) => Promise<Fund>
  updateHolding: (
    fundId: string,
    holding: { symbol: string; name?: string; weight: number },
  ) => Promise<void>
  removeHolding: (fundId: string, holdingId: string) => Promise<void>
  rebalance: (fundId: string) => Promise<void>
  setActiveFund: (fund: Fund | null) => void
}

export const useFundStore = create<FundStore>((set) => ({
  funds: [],
  activeFund: null,
  isLoading: false,
  error: null,

  fetchFunds: async () => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await client.get<unknown[]>('/funds')
      set({ funds: data.map((f) => mapFund(f as Record<string, unknown>)), isLoading: false })
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
    }
  },

  fetchFund: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await client.get<unknown>(`/funds/${id}`)
      set({ activeFund: mapFund(data as Record<string, unknown>), isLoading: false })
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false })
    }
  },

  createFund: async (name, ticker, description) => {
    const { data } = await client.post<unknown>('/funds', { name, ticker, description })
    const fund = mapFund(data as Record<string, unknown>)
    set((state) => ({ funds: [fund, ...state.funds] }))
    return fund
  },

  updateHolding: async (fundId, holding) => {
    const { data } = await client.put<unknown>(`/funds/${fundId}/holdings`, holding)
    const updated = mapHolding(data as Record<string, unknown>)
    set((state) => ({
      activeFund: state.activeFund
        ? {
            ...state.activeFund,
            holdings: state.activeFund.holdings.some((h) => h.id === updated.id)
              ? state.activeFund.holdings.map((h) => (h.id === updated.id ? updated : h))
              : [...state.activeFund.holdings, updated],
          }
        : null,
    }))
  },

  removeHolding: async (fundId, holdingId) => {
    await client.delete(`/funds/${fundId}/holdings/${holdingId}`)
    set((state) => ({
      activeFund: state.activeFund
        ? {
            ...state.activeFund,
            holdings: state.activeFund.holdings.filter((h) => h.id !== holdingId),
          }
        : null,
    }))
  },

  rebalance: async (fundId) => {
    const { data } = await client.post<unknown[]>(`/funds/${fundId}/rebalance`)
    const holdings = (data as Record<string, unknown>[]).map(mapHolding)
    set((state) => ({
      activeFund: state.activeFund ? { ...state.activeFund, holdings } : null,
    }))
  },

  setActiveFund: (fund) => set({ activeFund: fund }),
}))
