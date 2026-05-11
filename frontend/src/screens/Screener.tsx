import { useState } from 'react'
import client from '../api/client'
import ScreenerFilter from '../components/ScreenerFilter'
import type { ScreenerRule } from '../types'

interface ScreenerResult {
  symbol: string
  name: string
  price: number | null
  market_cap: number | null
  sector: string | null
  pe_ratio: number | null
  dividend_yield: number | null
  beta: number | null
}

function fmt(n: number | null, prefix = '') {
  if (n == null) return '—'
  if (Math.abs(n) >= 1_000_000_000) return `${prefix}${(n / 1_000_000_000).toFixed(1)}B`
  if (Math.abs(n) >= 1_000_000) return `${prefix}${(n / 1_000_000).toFixed(1)}M`
  return `${prefix}${n.toLocaleString()}`
}

export default function Screener() {
  const [rules, setRules] = useState<ScreenerRule[]>([])
  const [results, setResults] = useState<ScreenerResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [ran, setRan] = useState(false)

  const addRule = () => {
    setRules((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        field: 'marketCap',
        operator: 'gt',
        value: 1_000_000_000,
      },
    ])
  }

  const removeRule = (id: string) => setRules((prev) => prev.filter((r) => r.id !== id))

  const updateRule = (id: string, partial: Partial<ScreenerRule>) =>
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...partial } : r)))

  const runScreener = async () => {
    setIsLoading(true)
    setRan(false)
    try {
      const { data } = await client.post<ScreenerResult[]>('/screener/run', {
        rules,
        limit: 50,
      })
      setResults(data)
    } finally {
      setIsLoading(false)
      setRan(true)
    }
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between pt-2">
        <h1 className="text-2xl font-bold text-gray-900">Screener</h1>
        <button
          onClick={addRule}
          className="text-sm text-blue-600 font-medium border border-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
        >
          + Filter
        </button>
      </div>

      <div className="space-y-2">
        {rules.map((rule) => (
          <ScreenerFilter key={rule.id} rule={rule} onChange={updateRule} onRemove={removeRule} />
        ))}
        {rules.length === 0 && (
          <p className="text-sm text-gray-400">Add filters above to screen stocks.</p>
        )}
      </div>

      <button
        onClick={runScreener}
        disabled={isLoading}
        className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {isLoading ? 'Running...' : 'Run Screener'}
      </button>

      {ran && results.length === 0 && (
        <p className="text-center text-gray-400 text-sm py-4">No results matched your filters.</p>
      )}

      {results.length > 0 && (
        <section>
          <p className="text-xs text-gray-500 mb-2">{results.length} results</p>
          <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
            {results.map((stock) => (
              <div key={stock.symbol} className="flex items-center justify-between px-4 py-3">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{stock.symbol}</p>
                  <p className="text-xs text-gray-500 truncate max-w-[160px]">{stock.name}</p>
                  {stock.sector && (
                    <span className="inline-block bg-blue-50 text-blue-600 text-xs px-1.5 py-0.5 rounded mt-0.5">
                      {stock.sector}
                    </span>
                  )}
                </div>
                <div className="text-right shrink-0 ml-3">
                  <p className="font-semibold text-gray-900 text-sm">{fmt(stock.price, '$')}</p>
                  <p className="text-xs text-gray-500">Cap {fmt(stock.market_cap)}</p>
                  <p className="text-xs text-gray-500">P/E {stock.pe_ratio?.toFixed(1) ?? '—'}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
