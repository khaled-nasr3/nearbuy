import { createContext, useContext, useEffect, useState } from 'react'
export const categories = ['مطعم', 'شاورما', 'صيدلية', 'سوبر ماركت', 'إلكترونيات', 'ملابس', 'خدمات وصيانة']
const empty = { users: [], requests: [], places: [] }
const read = () => { try { return JSON.parse(localStorage.getItem('nb')) || empty } catch { return empty } }
export const hash = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))).map(b => b.toString(16)).join('-')
export const locate = () => new Promise(res => navigator.geolocation
  ? navigator.geolocation.getCurrentPosition(p => res([p.coords.latitude, p.coords.longitude]), () => res(null), { timeout: 8000 }) : res(null))
export function distance(a, b) {
  if (!a || !b) return null
  const r = Math.PI / 180
  const h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}
const Ctx = createContext()
export const useStore = () => useContext(Ctx)
export function StoreProvider({ children }) {
  const [db, setDb] = useState(read)
  // sessionStorage: كل تبويب له حساب مستقل لتجربة المشتري والبائع معاً
  const [uid, setUid] = useState(() => sessionStorage.getItem('uid'))
  useEffect(() => { const sync = () => setDb(read()); addEventListener('storage', sync); return () => removeEventListener('storage', sync) }, [])
  const update = fn => { const next = fn(read()); localStorage.setItem('nb', JSON.stringify(next)); setDb(next) }
  const login = id => { id ? sessionStorage.setItem('uid', id) : sessionStorage.removeItem('uid'); setUid(id) }
  return <Ctx.Provider value={{ db, update, login, user: db.users.find(u => u.id === uid) }}>{children}</Ctx.Provider>
}
