const API_BASE_URL = import.meta.env.VITE_API_URL || ''

async function request(url, options) {
  const response = await fetch(url, options)
  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(result.error || 'The server could not process your request.')
  }
  return result
}

export async function uploadResume(file) {
  const formData = new FormData()
  formData.append('resume', file)
  return request(`${API_BASE_URL}/api/resume/upload`, { method: 'POST', body: formData })
}
