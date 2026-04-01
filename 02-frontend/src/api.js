const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080'

async function handleResponse(response) {
  const contentType = response.headers.get('content-type') || ''
  const body = contentType.includes('application/json') ? await response.json() : await response.text()
  if (!response.ok) throw new Error(typeof body === 'string' ? body : body?.message || `Erro ${response.status}`)
  return body
}

export async function getJson(path) {
  const response = await fetch(`${API_BASE}${path}`)
  return handleResponse(response)
}

export async function postJson(path, payload) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload !== undefined ? JSON.stringify(payload) : undefined
  })
  return handleResponse(response)
}
