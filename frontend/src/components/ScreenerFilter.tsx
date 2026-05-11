import type { ScreenerOperator, ScreenerRule } from '../types'

const FIELDS = [
  { key: 'marketCap', label: 'Market Cap' },
  { key: 'peRatio', label: 'P/E Ratio' },
  { key: 'dividendYield', label: 'Dividend Yield' },
  { key: 'beta', label: 'Beta' },
  { key: 'volume', label: 'Volume' },
  { key: 'sector', label: 'Sector' },
  { key: 'priceChange1Y', label: '1Y Change %' },
]

const OPERATORS: { key: ScreenerOperator; label: string }[] = [
  { key: 'gt', label: '>' },
  { key: 'gte', label: '>=' },
  { key: 'lt', label: '<' },
  { key: 'lte', label: '<=' },
  { key: 'eq', label: '=' },
  { key: 'contains', label: 'contains' },
]

interface Props {
  rule: ScreenerRule
  onChange: (id: string, partial: Partial<ScreenerRule>) => void
  onRemove: (id: string) => void
}

export default function ScreenerFilter({ rule, onChange, onRemove }: Props) {
  return (
    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
      <select
        value={rule.field}
        onChange={(e) => onChange(rule.id, { field: e.target.value })}
        className="flex-1 text-sm bg-transparent focus:outline-none text-gray-700"
      >
        {FIELDS.map((f) => (
          <option key={f.key} value={f.key}>
            {f.label}
          </option>
        ))}
      </select>

      <select
        value={rule.operator}
        onChange={(e) => onChange(rule.id, { operator: e.target.value as ScreenerOperator })}
        className="text-sm bg-transparent focus:outline-none text-gray-700 w-20"
      >
        {OPERATORS.map((op) => (
          <option key={op.key} value={op.key}>
            {op.label}
          </option>
        ))}
      </select>

      <input
        type="text"
        value={String(rule.value)}
        onChange={(e) => onChange(rule.id, { value: e.target.value })}
        className="w-28 text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 text-right"
        placeholder="Value"
      />

      <button
        onClick={() => onRemove(rule.id)}
        className="text-gray-300 hover:text-red-500 transition-colors text-sm leading-none"
        aria-label="Remove filter"
      >
        ✕
      </button>
    </div>
  )
}
