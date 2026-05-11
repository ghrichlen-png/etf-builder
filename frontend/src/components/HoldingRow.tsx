import type { Holding } from '../types'

interface Props {
  holding: Holding
}

export default function HoldingRow({ holding }: Props) {
  const value =
    holding.price != null && holding.shares != null
      ? holding.price * holding.shares
      : null

  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-blue-700">
            {holding.symbol.slice(0, 2).toUpperCase()}
          </span>
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 text-sm">{holding.symbol}</p>
          <p className="text-xs text-gray-500 truncate max-w-[140px]">
            {holding.name || holding.symbol}
          </p>
          {holding.sector && (
            <span className="text-xs text-blue-500">{holding.sector}</span>
          )}
        </div>
      </div>
      <div className="text-right shrink-0 ml-3">
        <p className="font-semibold text-gray-900 text-sm">{holding.weight.toFixed(2)}%</p>
        {value != null && (
          <p className="text-xs text-gray-400">
            ${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </p>
        )}
        {holding.price != null && (
          <p className="text-xs text-gray-400">${holding.price.toFixed(2)}</p>
        )}
      </div>
    </div>
  )
}
