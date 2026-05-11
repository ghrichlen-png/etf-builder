import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import HoldingRow from '../components/HoldingRow'
import PerformanceChart from '../components/PerformanceChart'
import SectorBreakdown from '../components/SectorBreakdown'
import { useFundStore } from '../store/useFundStore'

export default function FundDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { activeFund, isLoading, fetchFund } = useFundStore()

  useEffect(() => {
    if (id) fetchFund(id)
  }, [id, fetchFund])

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  if (!activeFund) return null

  return (
    <div className="p-4 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={() => navigate(-1)}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
        >
          ←
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-gray-900 truncate">{activeFund.name}</h1>
          <p className="text-xs font-mono text-gray-500">{activeFund.ticker}</p>
        </div>
        <Link
          to={`/build/${activeFund.id}`}
          className="text-sm text-blue-600 font-medium px-3 py-1.5 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
        >
          Edit
        </Link>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-3 shadow-sm">
          <p className="text-xs text-gray-500 mb-0.5">Total Value</p>
          <p className="font-bold text-gray-900">${activeFund.totalValue.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl p-3 shadow-sm">
          <p className="text-xs text-gray-500 mb-0.5">Holdings</p>
          <p className="font-bold text-gray-900">{activeFund.holdings.length}</p>
        </div>
      </div>

      <PerformanceChart fundId={activeFund.id} />

      <SectorBreakdown holdings={activeFund.holdings} />

      {/* Holdings list */}
      <section>
        <h2 className="text-base font-semibold text-gray-800 mb-2">Holdings</h2>
        <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
          {activeFund.holdings.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">
              No holdings yet.{' '}
              <Link to={`/build/${activeFund.id}`} className="text-blue-600 underline">
                Add some
              </Link>
              .
            </p>
          ) : (
            activeFund.holdings.map((holding) => (
              <HoldingRow key={holding.id} holding={holding} />
            ))
          )}
        </div>
      </section>
    </div>
  )
}
