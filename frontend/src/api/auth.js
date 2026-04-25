import api from './client'

// POST /api/auth/login
// { email, password } → { token, userId, email, role, fullName }
export const login = (data) => api.post('/auth/login', data).then((r) => r.data)

// POST /api/auth/register
// { email, password, fullName, role } → { token, userId, email, role, fullName }
export const register = (data) => api.post('/auth/register', data).then((r) => r.data)

// POST /api/shelters
export const createShelter = (data) => api.post('/shelters', data).then((r) => r.data)
