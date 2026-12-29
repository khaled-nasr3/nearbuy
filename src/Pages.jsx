import { useState } from 'react'
import { Search, MapPin } from 'lucide-react'
import { useStore, categories, locate, distance } from './store'
const data = e => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)) }
const mapLink = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
const Map = ({ q }) => <a className="flex items-center gap-1 underline" target="_blank" rel="noreferrer" href={mapLink(q)}><MapPin size={16} />افتح على الخريطة</a>
const km = (a, b) => { const d = distance(a, b); return d === null ? 'المسافة غير معروفة' : `على بعد ${d.toFixed(1)} كم` }
const states = { pending: 'في انتظار ردك', accepted: 'تم القبول', rejected: 'تم الرفض' }

export function Buyer() {
  const { user, db, update } = useStore()
  const [sent, setSent] = useState('')
  const submit = async e => {
    const form = e.target, f = data(e)
    const r = { id: crypto.randomUUID(), buyerId: user.id, buyerName: user.name, text: f.text, category: f.category, km: +f.km, loc: (await locate()) || user.loc, offers: [] }
    update(d => ({ ...d, requests: [r, ...d.requests] })); form.reset()
    setSent('طلبك اتبعت للبائعين القريبين')
  }
  const answer = (rid, oid, status) => update(d => ({ ...d, requests: d.requests.map(r => r.id !== rid ? r : { ...r, offers: r.offers.map(o => o.id === oid ? { ...o, status } : o) }) }))
  const mine = db.requests.filter(r => r.buyerId === user.id)
  return <>
    <form onSubmit={submit} className="card space-y-3">
      <h1 className="text-3xl">أنت بتدوّر على إيه؟</h1>
      <div className="relative"><Search className="absolute start-4 top-3.5 text-teal" size={20} />
        <input className="input !ps-12" name="text" aria-label="طلبك" placeholder="مثلاً: ساندوتش شاورما فراخ" required /></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <select className="input" name="category" required defaultValue=""><option value="" disabled>اختار النوع</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
        <select className="input" name="km" aria-label="المساحة" defaultValue="3">{[1, 3, 5, 10].map(n => <option key={n} value={n}>في حدود {n} كم</option>)}</select>
      </div>
      <button className="btn w-full">ابعت الطلب</button>
      {sent && <p role="status">{sent}</p>}
    </form>
    <h2 className="text-2xl">طلباتي</h2>
    {!mine.length && <p>لسه مبعتش أي طلب.</p>}
    {mine.map(r => <div key={r.id} className="card space-y-3">
      <b>{r.text}</b> <span className="text-sm">({r.category})</span>
      {!r.offers.length && <p>مستنيين رد البائعين…</p>}
      {r.offers.map(o => <div key={o.id} className="space-y-2 rounded-2xl bg-mist p-4">
        <b>{o.shop}</b><p>{o.details}</p><p>السعر: {o.price} جنيه</p><p>{km(r.loc, o.loc)}</p>
        <Map q={o.loc.join(',')} />
        {o.status === 'pending' ? <div className="flex gap-2"><button className="btn" onClick={() => answer(r.id, o.id, 'accepted')}>قبول</button><button className="btn-light" onClick={() => answer(r.id, o.id, 'rejected')}>رفض</button></div> : <p className="font-bold">{states[o.status]}</p>}
      </div>)}
    </div>)}
  </>
}
export function Seller() {
  const { user, db, update } = useStore()
  const list = db.requests.filter(r => { const d = distance(r.loc, user.loc); return r.category === user.category && (d === null || d <= r.km) })
  const reply = (e, rid) => {
    const f = data(e)
    const o = { ...f, id: crypto.randomUUID(), sellerId: user.id, shop: user.name, loc: user.loc, status: 'pending' }
    update(d => ({ ...d, requests: d.requests.map(r => r.id === rid ? { ...r, offers: [...r.offers, o] } : r) }))
  }
  return <>
    <h1 className="text-3xl">طلبات قريبة منك ({user.category})</h1>
    {!list.length && <p>مفيش طلبات دلوقتي. أول ما حد يطلب من نوعك هيظهر هنا.</p>}
    {list.map(r => { const mine = r.offers.find(o => o.sellerId === user.id)
      return <div key={r.id} className="card space-y-3">
        <p><b>{r.buyerName}</b> بيدوّر على <b>{r.text}</b></p><p className="text-sm">{km(user.loc, r.loc)}</p>
        {mine ? <p className="font-bold">ردك اتبعت: {mine.status === 'pending' ? 'في انتظار المشتري' : states[mine.status]}</p> :
          <form onSubmit={e => reply(e, r.id)} className="space-y-2">
            <textarea className="input" name="details" aria-label="تفاصيل المنتج" placeholder="تفاصيل المنتج" required />
            <input className="input" name="price" type="number" min="0" aria-label="السعر" placeholder="السعر بالجنيه" required />
            <button className="btn">ابعت العرض ومكاني</button>
          </form>}
      </div> })}
  </>
}
export function Places() {
  const { user, db, update } = useStore()
  const add = e => { const form = e.target, p = { ...data(e), id: crypto.randomUUID() }; update(d => ({ ...d, places: [p, ...d.places] })); form.reset() }
  return <>
    <h1 className="text-3xl">دور العبادة</h1>
    {user ? <form onSubmit={add} className="card grid gap-3 sm:grid-cols-2">
      <input className="input" name="name" placeholder="الاسم" required />
      <select className="input" name="kind" aria-label="النوع"><option>مسجد</option><option>كنيسة</option></select>
      <input className="input sm:col-span-2" name="address" placeholder="العنوان" required />
      <button className="btn sm:col-span-2">أضف المكان</button>
    </form> : <p>سجّل دخول علشان تضيف مكان.</p>}
    {!db.places.length && <p>مفيش أماكن مضافة لسه.</p>}
    {db.places.map(p => <div key={p.id} className="card space-y-1"><b>{p.name}</b><p>{p.kind}، {p.address}</p><Map q={`${p.name} ${p.address}`} /></div>)}
  </>
}

export function LocationGate() {
  const { user, update } = useStore()
  const [state, set] = useState('idle')
  const allow = async () => {
    set('busy')
    const loc = await locate()
    if (!loc) return set('denied')
    update(d => ({ ...d, users: d.users.map(u => u.id === user.id ? { ...u, loc } : u) }))
  }
  return <div className="card mx-auto max-w-sm space-y-4 text-center">
    <MapPin size={48} className="mx-auto text-teal" />
    <h1 className="text-2xl">اسمح لنا نوصل لموقعك</h1>
    <p>علشان نوصّل الطلبات بين الناس القريبة من بعض.</p>
    {state === 'denied' && <p role="alert" className="font-bold text-red-700">معرفناش نحدد موقعك. فعّل إذن الموقع من إعدادات المتصفح وحاول تاني.</p>}
    <button className="btn w-full" onClick={allow} disabled={state === 'busy'}>{state === 'busy' ? 'بنحدد موقعك…' : 'السماح بالوصول للموقع'}</button>
  </div>
}
