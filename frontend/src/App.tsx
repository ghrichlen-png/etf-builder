import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import Builder from './screens/Builder'
import Compare from './screens/Compare'
import FundDetail from './screens/FundDetail'
import Home from './screens/Home'
import Screener from './screens/Screener'

const NAV_TABS = [
  { to: '/', label: 'Home', icon: '🏠', end: true },
  { to: '/build', label: 'Build', icon: '🔧', end: false },
  { to: '/screener', label: 'Screener', icon: '🔍', end: false },
  { to: '/compare', label: 'Compare', icon: '📊', end: false },
]

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col h-screen bg-gray-50 max-w-lg mx-auto">
        <main className="flex-1 overflow-y-auto pb-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/fund/:id" element={<FundDetail />} />
            <Route path="/build" element={<Builder />} />
            <Route path="/build/:id" element={<Builder />} />
            <Route path="/screener" element={<Screener />} />
            <Route path="/compare" element={<Compare />} />
          </Routes>
        </main>

        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around py-1.5 z-10 max-w-lg mx-auto">
          {NAV_TABS.map(({ to, label, icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-4 py-1 text-xs rounded-lg transition-colors ${
                  isActive ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`
              }
            >
              <span className="text-lg leading-none">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </BrowserRouter>
  )
}
