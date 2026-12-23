import axios from 'axios'

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
const API_BASE_URL = rawApiUrl
  ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 180000, // 3 min timeout for OCR processing
})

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
export const getReportUrl = (id) => `${API_BASE_URL}/report/${id}`
export const getSampleImageUrl = () => `${API_BASE_URL}/sample-image`

export default api
