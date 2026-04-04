import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8000/api/v1' })

export const uploadCSV = (file, onProgress) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => onProgress && onProgress(Math.round((e.loaded / e.total) * 100))
  })
}

export const getJob = (jobId) => api.get(`/jobs/${jobId}`)
export const listJobs = (skip = 0, limit = 20) => api.get('/jobs', { params: { skip, limit } })
export const getRecords = (params) => api.get('/records/', { params })
export const deleteJob = (jobId) => api.delete(`/records/${jobId}`)
export const getStats = () => api.get('/records/stats')