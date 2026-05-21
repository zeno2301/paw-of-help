import api from './client'

// GET /api/shelters/mine
export const getMyShelters = () => api.get('/shelters/mine').then((r) => r.data)

// GET /api/shelters/{id}
export const getShelter = (id) => api.get(`/shelters/${id}`).then((r) => r.data)

// POST /api/shelters
export const createShelter = (data) => api.post('/shelters', data).then((r) => r.data)

// PATCH /api/shelters/{id}
export const updateShelter = (id, data) => api.patch(`/shelters/${id}`, data).then((r) => r.data)