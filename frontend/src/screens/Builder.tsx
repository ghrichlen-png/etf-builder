import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import WeightEditor from '../components/WeightEditor'
import { useFundStore } from '../store/useFundStore'

export default function Builder() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const { activeFund, isLoading, fetchFund, createFund, rebalance } = useFundStore()

  const [name, setName] = useState('')
  const [ticker, setTicker] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (id) fetchFund(id)
  }, [id, fetchFund])

  const handleCreate = async () => {
    if (!name.trim() || !ticker.trim()) return
    setCreating(true)
    try {
      const fund = await createFund(name.trim(), ticker.trim().toUpperCase(), description.trim())
      navigate(`/build/${fund.id}`, { replace: true })
    } finally {
      setCreating(false)
    }
  }

  const handleRebalance = async () => {
    if (activeFund) await rebalance(activeFund.id)
  }

  // New-fund creation form
  if (!id) {
    return (
      <div className="p-4 max-w-md mx-auto space-y-4 pt-8">
        <h1 className="text-2xl font-bold text-gray-900">New Fund</h1>

        <div className="space-y-3">
          <input
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Fund name (e.g. My Tech Fund)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
            placeholder="Ticker (e.g. MTECH)"
            value={ticker}
            onChange={(e) => setTicker(e.target.value.toUpperCase())}
            maxLength={10}
          />
          <textarea
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Description (optional)"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <button
          onClick={handleCreate}
          disabled={!name.trim() || !ticker.trim() || creating}
          className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {creating ? 'Creating...' : 'Create Fund'}
        </button>
      </div>
    )
  }

  if (isLoading || !activeFund) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-start justify-between pt-2">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{activeFund.name}</h1>
          <p className="text-xs font-mono text-gray-500 mt-0.5">{activeFund.ticker}</p>
        </div>
        <button
          onClick={handleRebalance}
          className="text-sm border border-blue-600 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
        >
          Rebalance
        </button>
      </div>

      <WeightEditor fund={activeFund} />
    </div>
  )
}
