import api from './client'

// GET /api/users/{id}/profile
export const getUserProfile = (userId) => api.get(`/users/${userId}/profile`).then((r) => r.data)