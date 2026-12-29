import { Landmark } from 'lucide-react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate, Link, Outlet } from 'react-router-dom'
import { StoreProvider, useStore } from './store'
import { Welcome, Auth } from './Auth'
import { Buyer, Seller, Places, LocationGate } from './Pages'
import './index.css'
function Layout() {
  const { user, login } = useStore()
  return <>
    <header className="border-b-4 border-sun bg-white"><nav className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-3 font-bold">
      <Link to="/" dir="ltr" className="me-auto font-display text-3xl font-extrabold">Near<span className="text-teal">Buy</span></Link>
      <Link to="/places" className="flex items-center gap-2 rounded-full bg-gradient-to-l from-teal to-navy px-4 py-2 font-display text-lg font-extrabold text-white shadow-md ring-2 ring-sun"><Landmark size={20} className="text-sun" />دور العبادة</Link>
      {user && <button onClick={() => login(null)}>خروج</button>}
    </nav></header>
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8"><Outlet /></main>
  </>
}
function Home() {
  const { user } = useStore()
  if (!user) return <Navigate to="/" replace />
  if (!user.loc) return <LocationGate />
  return user.type === 'seller' ? <Seller /> : <Buyer />
}
createRoot(document.getElementById('root')).render(
  <StoreProvider><HashRouter><Routes><Route element={<Layout />}>
    <Route index element={<Welcome />} />
    <Route path="auth/:type" element={<Auth />} />
    <Route path="home" element={<Home />} />
    <Route path="places" element={<Places />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Route></Routes></HashRouter></StoreProvider>)
