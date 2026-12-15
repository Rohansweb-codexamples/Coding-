const request = async (path, options = {}) => {
  const response = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!response.ok) {
    let detail = {}
    try {
      detail = await response.json()
    } catch {
      detail = {}
    }
    throw new Error(detail.error || `Request failed (${response.status})`)
  }
  if (response.status === 204) return null
  return response.json()
}

export const listProjects = () => request('/projects')
export const getProject = (id) => request(`/projects/${id}`)
export const createProject = (payload) =>
  request('/projects', { method: 'POST', body: JSON.stringify(payload) })
export const updateProject = (id, payload) =>
  request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
export const deleteProject = (id) => request(`/projects/${id}`, { method: 'DELETE' })
