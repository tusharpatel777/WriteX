const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function getToken() {
  return localStorage.getItem('writex-token')
}

function authHeaders() {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...options.headers,
    },
    ...options,
  })
  if (res.status === 401) {
    // Token expired or invalid — clear and redirect
    localStorage.removeItem('writex-token')
    window.location.href = '/login'
    throw new Error('Session expired')
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Request failed')
  }
  return res.json()
}

// Auth
export const registerUser = (data) =>
  request('/auth/register', { method: 'POST', body: JSON.stringify(data) })
export const loginUser = (data) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(data) })
export const getMe = () => request('/auth/me')

// Documents
export const getDocuments = () => request('/documents')
export const getDocument = (id) => request(`/documents/${id}`)
export const createDocument = (data) =>
  request('/documents', { method: 'POST', body: JSON.stringify(data) })
export const updateDocument = (id, data) =>
  request(`/documents/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteDocument = (id) =>
  request(`/documents/${id}`, { method: 'DELETE' })

// Image upload
export const uploadImage = async (file) => {
  const formData = new FormData()
  formData.append('image', file)
  const res = await fetch(`${API_BASE}/upload/image`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  })
  if (res.status === 401) {
    localStorage.removeItem('writex-token')
    window.location.href = '/login'
    throw new Error('Session expired')
  }
  if (!res.ok) throw new Error('Upload failed')
  return res.json()
}

// AI
export const aiImprove = (text) =>
  request('/ai/improve', { method: 'POST', body: JSON.stringify({ text }) })
export const aiShorten = (text) =>
  request('/ai/shorten', { method: 'POST', body: JSON.stringify({ text }) })
export const aiExpand = (text) =>
  request('/ai/expand', { method: 'POST', body: JSON.stringify({ text }) })
export const aiFixGrammar = (text) =>
  request('/ai/fix-grammar', { method: 'POST', body: JSON.stringify({ text }) })
export const aiChangeTone = (text, tone) =>
  request('/ai/change-tone', { method: 'POST', body: JSON.stringify({ text, tone }) })
export const aiGenerate = (prompt) =>
  request('/ai/generate', { method: 'POST', body: JSON.stringify({ prompt }) })
