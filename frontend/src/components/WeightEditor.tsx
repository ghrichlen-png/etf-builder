import { useState } from 'react'
import client from '../api/client'
import { useFundStore } from '../store/useFundStore'
import type { Fund } from '../types'

interface SearchResult {
  symbol: string
  name: string
  stockExchange: string
}

interface Props {
  fund: Fund
}

export default function WeightEditor({ fund }: Props) {
  const { updateHolding, removeHolding } = useFundStore()
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)

  const search = async () => {
    if (!query.trim()) return
    setIsSearching(true)
    try {
      const { data } = await client.get<SearchResult[]>(
        `/screener/search?q=${encodeURIComponent(query.trim())}`,
      )
      setSearchResults(data)
    } finally {
      setIsSearching(false)
    }
  }

  const addHolding = async (symbol: string, name: string) => {
    await updateHolding(fund.id, { symbol, name, weight: 0 })
    setQuery('')
    setSearchResults([])
  }

  const handleWeightChange = async (symbol: string, weight: number) => {
    await updateHolding(fund.id, { symbol, weight })
  }

  const handleRemove = async (holdingId: string) => {
    await removeHolding(fund.id, holdingId)
  }

  const totalWeight = fund.holdings.reduce((sum, h) => sum + h.weight, 0)
  const isBalanced = Math.abs(totalWeight - 100) < 0.01

  return (
    <div className="space-y-4">
      {/* Search bar */}
      <div className="flex gap-2">
        <input
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Search ticker or company..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
        />
        <button
          onClick={search}
          disabled={isSearching || !query.trim()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isSearching ? '...' : 'Search'}
        </button>
      </div>

      {/* Search results dropdown */}
      {searchResults.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 divide-y divide-gray-50 max-h-48 overflow-y-auto">
          {searchResults.map((r) => (
            <button
              key={r.symbol}
              onClick={() => addHolding(r.symbol, r.name)}
              className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors flex items-center justify-between"
            >
              <span className="font-semibold text-gray-900 text-sm">{r.symbol}</span>
              <span className="text-gray-400 text-xs truncate max-w-[180px] ml-2">{r.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Holdings list */}
      <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
        {fund.holdings.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">
            Search for a stock above to add your first holding.
          </p>
        ) : (
          fund.holdings.map((h) => (
            <div key={h.id} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm">{h.symbol}</p>
                <p className="text-xs text-gray-400 truncate">{h.name}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.1}
                  value={h.weight}
                  onChange={(e) =>
                    handleWeightChange(h.symbol, parseFloat(e.target.value) || 0)
                  }
                  className="w-20 text-right border border-gray-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-500 text-sm w-4">%</span>
                <button
                  onClick={() => handleRemove(h.id)}
                  className="text-gray-300 hover:text-red-500 transition-colors text-base leading-none ml-1"
                  aria-label="Remove holding"
                >
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Weight total */}
      {fund.holdings.length > 0 && (
        <div
          className={`text-right text-sm font-semibold ${isBalanced ? 'text-green-600' : 'text-orange-500'}`}
        >
          Total: {totalWeight.toFixed(2)}%
          {!isBalanced && (
            <span className="text-xs font-normal text-gray-400 ml-1">
              — hit Rebalance to normalize
            </span>
          )}
        </div>
      )}
    </div>
  )
}
