import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Search, Store } from 'lucide-react'
import { useStore, categories, hash } from './store'
export function Welcome() {
  const { user } = useStore()
  if (user) return <Navigate to="/home" replace />
  const choices = [['buyer', Search, 'بدوّر على حاجة', 'اكتب طلبك والبائعين القريبين يردوا عليك', 'bg-teal'],
    ['seller', Store, 'بقدّم حاجة', 'استقبل طلبات الناس القريبة منك', 'bg-sun']]
  return <div className="space-y-6 text-center">
    <img src="logo.png" alt="NearBuy" className="mx-auto w-64 rounded-3xl bg-white p-3" />
    <h1 className="text-3xl">أنت هنا ليه؟</h1>
    <div className="grid gap-4 sm:grid-cols-2">{choices.map(([type, Icon, title, text, color]) =>
      <Link key={type} to={`/auth/${type}`} className="card space-y-3 hover:border-teal">
        <span className={`${color} mx-auto block w-fit rounded-2xl p-4 text-white`}><Icon size={32} /></span>
        <h2 className="text-2xl">{title}</h2><p>{text}</p></Link>)}</div>
  </div>
}
export function Auth() {
  const { type } = useParams()
  const { user, db, update, login } = useStore()
  const [isNew, setNew] = useState(true), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/home" replace />
  const seller = type === 'seller'
  const submit = async e => {
    e.preventDefault(); setError(''); setBusy(true)
    const f = Object.fromEntries(new FormData(e.target)), email = f.email.trim().toLowerCase()
    const pass = await hash(f.password), found = db.users.find(u => u.email === email)
    if (!isNew) {
      if (found?.pass === pass) return login(found.id)
      setError('الإيميل أو كلمة السر غلط')
    } else if (found) setError('الإيميل ده متسجل قبل كده، سجّل دخول')
    else {
      const u = { id: crypto.randomUUID(), type: seller ? 'seller' : 'buyer', name: f.name, email, pass, category: f.category, loc: null }
      update(d => ({ ...d, users: [...d.users, u] })); return login(u.id)
    }
    setBusy(false)
  }
  return <form onSubmit={submit} className="card mx-auto max-w-sm space-y-3">
    <h1 className="text-2xl">{isNew ? `حساب جديد: ${seller ? 'بقدّم حاجة' : 'بدوّر على حاجة'}` : 'تسجيل الدخول'}</h1>
    {isNew && <input className="input" name="name" placeholder={seller ? 'اسم المحل أو مقدّم الخدمة' : 'اسمك'} required />}
    <input className="input" name="email" type="email" placeholder="الإيميل" required />
    <input className="input" name="password" type="password" placeholder="كلمة السر (8 حروف على الأقل)" minLength="8" required />
    {isNew && seller && <>
      <select className="input" name="category" required defaultValue=""><option value="" disabled>بتبيع إيه؟</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
    </>}
    {error && <p role="alert" className="font-bold text-red-700">{error}</p>}
    <button className="btn w-full" disabled={busy}>{isNew ? 'إنشاء الحساب' : 'دخول'}</button>
    <button type="button" className="w-full underline" onClick={() => setNew(!isNew)}>{isNew ? 'عندي حساب' : 'حساب جديد'}</button>
  </form>
}
