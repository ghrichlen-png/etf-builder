import { Link } from 'react-router-dom'
import type { Fund } from '../types'

interface Props {
  fund: Fund
}

export default function FundCard({ fund }: Props) {
  const topHoldings = fund.holdings.slice(0, 3)
  const extra = fund.holdings.length - topHoldings.length

  return (
    <Link
      to={`/fund/${fund.id}`}
      className="block bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0">
          <h2 className="font-semibold text-gray-900 truncate">{fund.name}</h2>
          <p className="text-xs font-mono text-gray-500 mt-0.5">{fund.ticker}</p>
        </div>
        <div className="text-right shrink-0 ml-3">
          <p className="font-bold text-gray-900">${fund.totalValue.toLocaleString()}</p>
          <p className="text-xs text-gray-400">{fund.holdings.length} holdings</p>
        </div>
      </div>

      {topHoldings.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {topHoldings.map((h) => (
            <span
              key={h.id}
              className="inline-flex items-center gap-1 bg-blue-50 rounded-full px-2.5 py-0.5 text-xs"
            >
              <span className="font-semibold text-blue-700">{h.symbol}</span>
              <span className="text-blue-400">{h.weight.toFixed(1)}%</span>
            </span>
          ))}
          {extra > 0 && (
            <span className="bg-gray-100 rounded-full px-2.5 py-0.5 text-xs text-gray-500">
              +{extra} more
            </span>
          )}
        </div>
      )}
    </Link>
  )
}
