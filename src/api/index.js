import axios from 'axios'
// جاهز للربط مع Laravel لاحقاً. حالياً البيانات محفوظة في المتصفح (src/store.jsx)
export const http = axios.create({ baseURL: import.meta.env.VITE_API_URL, headers: { Accept: 'application/json' } })
