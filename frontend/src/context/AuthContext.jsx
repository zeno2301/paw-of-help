import { createContext, useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login as apiLogin, register as apiRegister } from '../api/auth'
import { createShelter } from '../api/auth'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  })
  const navigate = useNavigate()

  const saveSession = (data) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify({
      id: data.userId,
      email: data.email,
      fullName: data.fullName,
      role: data.role,
    }))
    setToken(data.token)
    setUser({ id: data.userId, email: data.email, fullName: data.fullName, role: data.role })
  }

  const login = async (email, password) => {
    const data = await apiLogin({ email, password })
    saveSession(data)
    navigate('/dashboard')
  }

  // После регистрации волонтёра — патчим профиль с навыками и предпочтениями
  // После регистрации приюта — создаём карточку приюта через POST /api/shelters
  const register = async (email, password, fullName, role, extra = {}) => {
    const data = await apiRegister({ email, password, fullName, role })
    saveSession(data)

    if (role === 'VOLUNTEER') {
      const { skillIds = [], preferences = {} } = extra
      if (skillIds.length > 0 || Object.keys(preferences).length > 0) {
        await api.patch('/me', { skillIds, preferences })
      }
    }

    if (role === 'SHELTER_STAFF') {
      const { organizationName, description, phone } = extra
      await createShelter({
        name: organizationName,
        description: description || '',
        phone: phone || '',
      })
    }

    navigate('/dashboard')
    return data // Возвращаем данные регистрации
  }

  const updateUser = (data) => {
    const updated = { ...user, ...data }
    localStorage.setItem('user', JSON.stringify(updated))
    setUser(updated)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    navigate('/')
  }

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)