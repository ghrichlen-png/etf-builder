import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import FundCard from '../components/FundCard'
import { useFundStore } from '../store/useFundStore'

export default function Home() {
  const { funds, isLoading, error, fetchFunds } = useFundStore()

  useEffect(() => {
    fetchFunds()
  }, [fetchFunds])

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-6 pt-2">
        <h1 className="text-2xl font-bold text-gray-900">My ETFs</h1>
        <Link
          to="/build"
          className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + New Fund
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      )}

      {!isLoading && funds.length === 0 && !error && (
        <div className="text-center py-20">
          <p className="text-4xl mb-3">📈</p>
          <p className="text-gray-600 font-medium mb-1">No funds yet</p>
          <p className="text-gray-400 text-sm">Create your first custom ETF to get started.</p>
        </div>
      )}

      <div className="grid gap-3">
        {funds.map((fund) => (
          <FundCard key={fund.id} fund={fund} />
        ))}
      </div>
    </div>
  )
}
