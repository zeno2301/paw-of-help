import api from './client'

// GET /api/tasks
export const getTasks = () => api.get('/tasks').then((r) => r.data)

// GET /api/tasks/mine
export const getMyTasks = () => api.get('/tasks/mine').then((r) => r.data)

// GET /api/tasks/{id}
export const getTask = (id) => api.get(`/tasks/${id}`).then((r) => r.data)

// POST /api/tasks
export const createTask = (data) => api.post('/tasks', data).then((r) => r.data)

// PATCH /api/tasks/{id}
export const updateTask = (id, data) => api.patch(`/tasks/${id}`, data).then((r) => r.data)

// DELETE /api/tasks/{id}
export const deleteTask = (id) => api.delete(`/tasks/${id}`)

// POST /api/tasks/{id}/applications
export const applyToTask = (id, data) => api.post(`/tasks/${id}/applications`, data).then((r) => r.data)

// GET /api/tasks/{id}/applications
export const getTaskApplications = (id) => api.get(`/tasks/${id}/applications`).then((r) => r.data)

// GET /api/tasks/{id}/matches
export const getTaskMatches = (id) => api.get(`/tasks/${id}/matches`).then((r) => r.data)

// GET /api/responses/to-me (отклики на задачи созданные текущим пользователем)
export const getCreatedTaskApplications = () => api.get('/responses/to-me').then((r) => r.data)

// PATCH /api/responses/{id}/status
export const updateApplicationStatus = (id, status) => 
  api.patch(`/responses/${id}/status`, null, { params: { status } }).then((r) => r.data)

// DELETE /api/responses/{id}
export const deleteApplication = (id) => api.delete(`/responses/${id}`)