export interface Holding {
  id: string
  fundId: string
  symbol: string
  name: string
  weight: number
  shares: number | null
  price: number | null
  sector: string | null
  marketCap: number | null
}

export interface Fund {
  id: string
  userId: string
  name: string
  ticker: string
  description: string
  totalValue: number
  createdAt: string
  updatedAt: string
  holdings: Holding[]
}

export type ScreenerOperator = 'gt' | 'lt' | 'gte' | 'lte' | 'eq' | 'contains'

export interface ScreenerRule {
  id: string
  field: string
  operator: ScreenerOperator
  value: number | string
}

export interface Snapshot {
  id: string
  fundId: string
  date: string
  totalValue: number
  returnPct: number
  holdingsSnapshot: Holding[]
}
