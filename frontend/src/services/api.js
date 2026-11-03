import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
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
export const getReportUrl = (id) => `/api/report/${id}`
export const getSampleImageUrl = () => `/api/sample-image`

export default api
