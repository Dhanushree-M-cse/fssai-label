import axios from 'axios'

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
const API_BASE_URL = rawApiUrl
  ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : '/api'

export const AUTH_TOKEN_KEY = 'fssai_auth_token'

// In production (e.g. Vercel) without VITE_API_URL configured, run OCR & compliance
// screening directly in the browser using Tesseract.js — zero external backend required.
export const isBrowserOnlyMode = () => !rawApiUrl && !import.meta.env.DEV

export const hasConfiguredApiUrl = () => Boolean(rawApiUrl)

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 180000, // 3 min timeout for OCR processing
})

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY)
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // Ignore storage access errors
  }
  return config
})

export const getApiErrorMessage = (err, fallback = 'Request failed. Please try again.') => {
  const status = err.response?.status
  const apiError = err.response?.data?.error

  if (typeof apiError === 'string' && apiError.trim()) {
    return apiError.trim()
  }

  if (status === 404 || status === 405) {
    return 'Backend API is not connected. Running in browser mode instead.'
  }

  if (apiError && typeof apiError === 'object') {
    if (typeof apiError.message === 'string' && apiError.message.trim()) {
      return apiError.message.trim()
    }
    try {
      return JSON.stringify(apiError)
    } catch {
      return fallback
    }
  }

  if (err.code === 'ERR_NETWORK' || !err.response) {
    return rawApiUrl
      ? 'Cannot connect to the configured backend API. Please check that the server is running and CORS is allowed.'
      : 'Cannot connect to backend API on http://localhost:5000. Please make sure the Flask backend is running (run start.bat).'
  }

  const dataMessage = err.response?.data?.message
  if (typeof dataMessage === 'string' && dataMessage.trim()) {
    return dataMessage.trim()
  }

  return err.message || fallback
}

// Auth API
export const registerApi = (payload) => api.post('/auth/register', payload)
export const loginApi = (payload) => api.post('/auth/login', payload)
export const meApi = () => api.get('/auth/me')
export const logoutApi = () => api.post('/auth/logout')

// Compliance API
export const verifyLabel = (formData, onProgress) =>
  api.post('/verify', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress,
  })

export const reEvaluateCompliance = (payload) =>
  api.post('/re-evaluate', payload)

export const getHistory = () => api.get('/history')
export const getHistoryItem = (id) => api.get(`/history/${id}`)
export const deleteHistoryItem = (id) => api.delete(`/history/${id}`)
export const getReportUrl = (id) => {
  const token = (() => {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY) || ''
    } catch {
      return ''
    }
  })()
  const qs = token ? `?token=${encodeURIComponent(token)}` : ''
  return `${API_BASE_URL}/report/${id}${qs}`
}
export const getSampleImageUrl = () =>
  isBrowserOnlyMode() ? '/sample/potato_chips_goodbite.png' : `${API_BASE_URL}/sample-image`
export const getStaticSampleImageUrl = () => '/sample/potato_chips_goodbite.png'

export default api
