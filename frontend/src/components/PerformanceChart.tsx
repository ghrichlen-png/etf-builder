import { useEffect, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import client from '../api/client'

interface DataPoint {
  symbol: string
  return_pct: number
  normalizedReturn: number
}

interface Props {
  fundId: string
}

export default function PerformanceChart({ fundId }: Props) {
  const [data, setData] = useState<DataPoint[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [totalReturn, setTotalReturn] = useState<number | null>(null)

  useEffect(() => {
    const load = async () => {
      setIsLoading(true)
      try {
        const end = new Date().toISOString().split('T')[0]
        const start = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0]
        const { data: result } = await client.post<{
          total_return_pct: number
          snapshots: { symbol: string; weight: number; return_pct: number }[]
        }>(`/backtest/${fundId}`, { start_date: start, end_date: end })

        setTotalReturn(result.total_return_pct)
        setData(
          result.snapshots.map((s) => ({
            symbol: s.symbol,
            return_pct: s.return_pct,
            normalizedReturn: parseFloat((100 + s.return_pct).toFixed(2)),
          })),
        )
      } catch {
        setData([])
        setTotalReturn(null)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [fundId])

  if (isLoading) {
    return (
      <div className="h-40 flex items-center justify-center text-gray-400 text-sm bg-white rounded-xl shadow-sm">
        Loading chart...
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="h-32 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 text-sm">
        No backtest data available
      </div>
    )
  }

  const returnColor = (totalReturn ?? 0) >= 0 ? '#16a34a' : '#dc2626'

  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-700">Holdings Return (1Y)</h2>
        {totalReturn != null && (
          <span
            className="text-sm font-bold"
            style={{ color: returnColor }}
          >
            {totalReturn >= 0 ? '+' : ''}
            {totalReturn.toFixed(2)}%
          </span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis dataKey="symbol" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip
            formatter={(value: number, name: string) => [
              name === 'normalizedReturn' ? `${value}%` : `${value}%`,
              name === 'normalizedReturn' ? 'Indexed (base 100)' : 'Return',
            ]}
          />
          <Line
            type="monotone"
            dataKey="normalizedReturn"
            stroke="#2563eb"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
