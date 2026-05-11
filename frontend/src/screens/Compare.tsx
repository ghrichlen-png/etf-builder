import { useEffect } from 'react'
import { useFundStore } from '../store/useFundStore'
import { useState } from 'react'
import type { Fund } from '../types'

const COLORS = ['text-blue-600', 'text-purple-600', 'text-pink-600']

function topSectors(fund: Fund): string {
  const map: Record<string, number> = {}
  for (const h of fund.holdings) {
    const s = h.sector ?? 'Unknown'
    map[s] = (map[s] ?? 0) + h.weight
  }
  return (
    Object.entries(map)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2)
      .map(([s]) => s)
      .join(', ') || '—'
  )
}

export default function Compare() {
  const { funds, fetchFunds } = useFundStore()
  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => {
    fetchFunds()
  }, [fetchFunds])

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((s) => s !== id)
        : prev.length < 3
          ? [...prev, id]
          : prev,
    )
  }

  const selectedFunds = funds.filter((f) => selected.includes(f.id))

  return (
    <div className="p-4 space-y-4">
      <div className="pt-2">
        <h1 className="text-2xl font-bold text-gray-900">Compare</h1>
        <p className="text-sm text-gray-500 mt-0.5">Select up to 3 funds to compare.</p>
      </div>

      {/* Fund selector */}
      <div className="grid gap-2">
        {funds.map((fund, idx) => {
          const isSelected = selected.includes(fund.id)
          const colorIdx = selected.indexOf(fund.id)
          return (
            <button
              key={fund.id}
              onClick={() => toggle(fund.id)}
              className={`flex items-center justify-between p-3 rounded-xl border transition-colors text-left ${
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {isSelected && (
                  <span className={`text-xs font-bold w-4 ${COLORS[colorIdx]}`}>
                    {colorIdx + 1}
                  </span>
                )}
                <span className="font-medium text-gray-900 text-sm">{fund.name}</span>
              </div>
              <span className="text-xs font-mono text-gray-500">{fund.ticker}</span>
            </button>
          )
        })}
        {funds.length === 0 && (
          <p className="text-gray-400 text-sm">No funds available.</p>
        )}
      </div>

      {/* Comparison table */}
      {selectedFunds.length >= 2 && (
        <section>
          <h2 className="text-base font-semibold text-gray-800 mb-2">Side-by-Side</h2>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-2.5 text-gray-500 font-medium">Metric</th>
                  {selectedFunds.map((f, i) => (
                    <th key={f.id} className={`text-right px-4 py-2.5 font-semibold ${COLORS[i]}`}>
                      {f.ticker}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                <tr>
                  <td className="px-4 py-2.5 text-gray-600">Holdings</td>
                  {selectedFunds.map((f) => (
                    <td key={f.id} className="px-4 py-2.5 text-right font-medium text-gray-900">
                      {f.holdings.length}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-gray-600">Total Value</td>
                  {selectedFunds.map((f) => (
                    <td key={f.id} className="px-4 py-2.5 text-right font-medium text-gray-900">
                      ${f.totalValue.toLocaleString()}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-gray-600">Top Sectors</td>
                  {selectedFunds.map((f) => (
                    <td key={f.id} className="px-4 py-2.5 text-right text-gray-700 text-xs">
                      {topSectors(f)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-gray-600">Largest Holding</td>
                  {selectedFunds.map((f) => {
                    const top = [...f.holdings].sort((a, b) => b.weight - a.weight)[0]
                    return (
                      <td key={f.id} className="px-4 py-2.5 text-right font-medium text-gray-900 text-xs">
                        {top ? `${top.symbol} (${top.weight.toFixed(1)}%)` : '—'}
                      </td>
                    )
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
