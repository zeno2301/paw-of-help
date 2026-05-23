import { createContext, useContext, useState, useMemo, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { getTasks, createTask as apiCreateTask, getCreatedTaskApplications } from './api/task'
import { getMyShelters, updateShelter as apiUpdateShelter } from './api/shelter'
import { getUserProfile } from './api/user'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ProfilePage from './pages/ProfilePage'
import TasksPage from './pages/TasksPage'
import CreateTaskPage from './pages/CreateTaskPage'
import MyApplicationsPage from './pages/MyApplicationsPage'
import MatchPage from './pages/MatchPage'
import ShelterVolunteersPage from './pages/ShelterVolunteersPage'
import ResponsesPage from './pages/ResponsesPage'

// Моковые задачи для инициализации (если API недоступно) - пустой массив
const INITIAL_TASKS = []

// Дефолтный профиль приюта
const DEFAULT_SHELTER_PROFILE = {
  email: 'shelter@example.com',
  name: 'Приют Лапа',
  description: 'Официальный приют для бездомных животных. Мы помогаем найти дом каждому питомцу и обеспечиваем качественный уход.',
}

// Моковые волонтёры для инициализации (только для страницы подбора волонтёров) - пустой массив
const INITIAL_VOLUNTEERS = []

// Моковые отклики для инициализации
const INITIAL_RESPONSES = []

// Создаём контекст для глобального состояния приложения
const AppContext = createContext(null)

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}

function AppProvider({ children }) {
  const { user } = useAuth()
  
  // Глобальное состояние задач - ЕДИНЫЙ ИСТОЧНИК ПРАВДЫ
  const [tasks, setTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(false)
  const [tasksError, setTasksError] = useState(null)
  
  // Глобальное состояние профиля приюта
  const [shelterProfile, setShelterProfile] = useState(DEFAULT_SHELTER_PROFILE)
  const [shelterProfileLoading, setShelterProfileLoading] = useState(false)
  const [shelterProfileError, setShelterProfileError] = useState(null)

  // Глобальное состояние волонтёров (для страницы подбора волонтёров)
  const [volunteers, setVolunteers] = useState(INITIAL_VOLUNTEERS)

  // Глобальное состояние откликов
  const [responses, setResponses] = useState(INITIAL_RESPONSES)

  // Глобальное состояние текущего пользователя (волонтёра)
  const [currentUser, setCurrentUser] = useState(() => {
    // Инициализируем currentUser из данных пользователя при загрузке
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  // Загрузка задач при монтировании
  useEffect(() => {
    const loadTasks = async () => {
      setTasksLoading(true)
      setTasksError(null)
      try {
        const data = await getTasks()
        setTasks(data)
      } catch (err) {
        setTasksError(err.message)
        console.error('Failed to load tasks:', err)
        // Если API недоступно, используем моковые данные
        setTasks(INITIAL_TASKS)
      } finally {
        setTasksLoading(false)
      }
    }
    loadTasks()
  }, [])

  // Обновляем currentUser при изменении user и очищаем отклики при логауте
  useEffect(() => {
    if (user) {
      setCurrentUser(prev => ({
        ...(prev || {}),
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        name: user.fullName,
        role: user.role,
      }))
    } else {
      setCurrentUser(null)
      setResponses([]) // Очищаем отклики при логауте
    }
  }, [user])

  // Загрузка полного профиля пользователя (включая телефон) при изменении user
  useEffect(() => {
    const loadUserProfile = async () => {
      if (!user?.id) return
      
      try {
        const profile = await getUserProfile(user.id)
        console.log('Loaded user profile:', profile)
        
        // Обновляем currentUser с данными из профиля (телефон, навыки и т.д.)
        setCurrentUser(prev => ({
          ...(prev || {}),
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          name: user.fullName,
          role: user.role,
          phone: profile.phone || prev?.phone || '',
          skills: profile.skills?.map(s => s.name) || prev?.skills || [],
          about: profile.about || prev?.about || '',
          rating: profile.rating || prev?.rating || 0,
        }))
      } catch (err) {
        console.error('Failed to load user profile:', err)
        // Если не удалось загрузить профиль, оставляем текущие данные
      }
    }
    
    loadUserProfile()
  }, [user])

  // Загрузка профиля приюта, если пользователь является сотрудником приюта
  useEffect(() => {
    const loadShelterProfile = async () => {
      if (user?.role !== 'SHELTER_STAFF') {
        setShelterProfile(DEFAULT_SHELTER_PROFILE)
        return
      }
      setShelterProfileLoading(true)
      setShelterProfileError(null)
      try {
        const shelters = await getMyShelters()
        if (shelters.length > 0) {
          // Берём первый приют
          setShelterProfile(shelters[0])
        } else {
          // Нет приюта, используем дефолтный
          setShelterProfile(DEFAULT_SHELTER_PROFILE)
        }
      } catch (err) {
        setShelterProfileError(err.message)
        console.error('Failed to load shelter profile:', err)
        setShelterProfile(DEFAULT_SHELTER_PROFILE)
      } finally {
        setShelterProfileLoading(false)
      }
    }
    loadShelterProfile()
  }, [user])

  // Загрузка откликов для владельцев, приютов и админов
  useEffect(() => {
    const loadResponses = async () => {
      // Загружаем отклики только для тех, кто может их просматривать (владельцы, приюты, админы)
      if (user?.role === 'PET_OWNER' || user?.role === 'SHELTER_STAFF' || user?.role === 'ADMIN') {
        try {
          const data = await getCreatedTaskApplications()
          // Важно: полностью заменяем массив, а не добавляем
          setResponses(Array.isArray(data) ? data : [])
        } catch (err) {
          console.error('Failed to load responses:', err)
          setResponses([])
        }
      } else if (user?.role === 'VOLUNTEER') {
        // Для волонтёров очищаем отклики (у них свои отклики хранятся отдельно)
        setResponses([])
      }
    }
    loadResponses()
  }, [user])

  // Функция для добавления новой задачи в глобальный массив
  const addTask = async (taskData) => {
    // Извлекаем поля, которые не должны отправляться на сервер
    const { animalType, ...apiData } = taskData
    
    try {
      // Пытаемся отправить задачу на сервер
      const createdTask = await apiCreateTask(apiData)
      // Добавляем animalType к задаче, если он был передан
      if (animalType) {
        createdTask.animalType = animalType
      }
      // Добавляем задачу в локальное состояние (в начало списка)
      setTasks(prevTasks => [createdTask, ...prevTasks])
      return createdTask
    } catch (err) {
      console.error('Failed to create task via API, using local state:', err)
      // Если API недоступно, создаем локальную задачу (только для отображения)
      const localTask = {
        ...taskData, // Включаем все поля, включая animalType
        id: Date.now(),
        isLocal: true, // Помечаем как локальную задачу
        // Добавляем дополнительные поля для совместимости
        author: { 
          type: user?.role === 'SHELTER_STAFF' ? 'shelter' : 'owner', 
          name: user?.fullName || 'Пользователь', 
          contact: user?.email || '' 
        },
        createdById: user?.id || null,
      }
      // Добавляем задачу в локальное состояние (в начало списка)
      setTasks(prevTasks => [localTask, ...prevTasks])
      return localTask
    }
  }

  // Функция для обновления профиля приюта
  const updateShelterProfile = async (updatedProfile) => {
    if (!shelterProfile?.id) {
      // Если нет ID (моковый профиль), просто обновляем локальное состояние
      setShelterProfile(prev => ({ ...prev, ...updatedProfile }))
      return
    }
    try {
      const updated = await apiUpdateShelter(shelterProfile.id, updatedProfile)
      setShelterProfile(updated)
    } catch (err) {
      console.error('Failed to update shelter profile:', err)
      // Если API недоступно, обновляем локальное состояние
      setShelterProfile(prev => ({ ...prev, ...updatedProfile }))
    }
  }

  // Функция для обновления данных текущего пользователя (волонтёра)
  const updateCurrentUser = (userData) => {
    const updated = { ...currentUser, ...userData }
    setCurrentUser(updated)
  }

  // Функция для добавления отклика на задачу
  const addResponse = (taskId) => {
    const userData = currentUser || user
    if (!userData) {
      console.error('Cannot add response: user is not set')
      return null
    }

    // Находим задачу, чтобы получить данные создателя
    const task = tasks.find(t => t.id === taskId)
    if (!task) {
      console.error('Task not found:', taskId)
      return null
    }

    const newResponse = {
      id: Date.now(),
      taskId,
      taskTitle: task.title,
      taskCreatorId: task.createdById || task.author?.id || null,
      volunteerId: userData.id,
      volunteerName: userData.name || userData.fullName || 'Волонтёр',
      volunteerPhone: userData.phone || '',
      volunteerEmail: userData.email || '',
      volunteerSkills: userData.skills || [],
      volunteerAbout: userData.about || '',
      volunteerRating: userData.rating || 0,
      status: 'PENDING', // Используем верхний регистр для единообразия
    }

    setResponses(prev => [newResponse, ...prev])
    return newResponse
  }

  // Функция для обновления статуса отклика
  const updateResponseStatus = (responseId, status) => {
    setResponses(prev => prev.map(r => 
      r.id === responseId ? { ...r, status } : r
    ))
  }

  const value = useMemo(() => ({
    tasks,
    setTasks,
    tasksLoading,
    tasksError,
    shelterProfile,
    shelterProfileLoading,
    shelterProfileError,
    updateShelterProfile,
    addTask,
    volunteers,
    setVolunteers,
    responses,
    setResponses,
    addResponse,
    updateResponseStatus,
    currentUser,
    updateCurrentUser,
  }), [tasks, tasksLoading, tasksError, shelterProfile, shelterProfileLoading, shelterProfileError, volunteers, responses, currentUser, user])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

function PrivateRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

// Компонент для рендеринга маршрутов в зависимости от роли
function AuthenticatedRoutes() {
  const { user } = useAuth()
  const isVolunteer = user?.role === 'VOLUNTEER'
  const isPetOwner = user?.role === 'PET_OWNER'
  const isShelter = user?.role === 'SHELTER_STAFF'
  const isAdmin = user?.role === 'ADMIN'

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* Общие маршруты для всех авторизованных пользователей */}
      <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
      <Route path="/tasks" element={<PrivateRoute><TasksPage /></PrivateRoute>} />
      
      {/* Маршруты для владельцев и приютов (создателей задач) */}
      {(isPetOwner || isShelter || isAdmin) && (
        <Route path="/create-task" element={<PrivateRoute><CreateTaskPage /></PrivateRoute>} />
      )}
      
      {/* Маршрут "Подбор волонтёров" для владельцев и приютов */}
      {(isPetOwner || isShelter || isAdmin) && (
        <Route path="/shelter-volunteers" element={<PrivateRoute><ShelterVolunteersPage /></PrivateRoute>} />
      )}
      
      {/* Маршрут "Мои отклики" только для волонтёров и админов */}
      {(isVolunteer || isAdmin) && (
        <Route path="/my-applications" element={<PrivateRoute><MyApplicationsPage /></PrivateRoute>} />
      )}
      
      {/* Маршрут "Подбор задач" только для волонтёров и админов */}
      {(isVolunteer || isAdmin) && (
        <Route path="/match" element={<PrivateRoute><MatchPage /></PrivateRoute>} />
      )}

      {/* Маршрут "Отклики на задачи" только для владельцев и приютов */}
      {(isPetOwner || isShelter || isAdmin) && (
        <Route path="/responses" element={<PrivateRoute><ResponsesPage /></PrivateRoute>} />
      )}
      
      {/* Резервный редирект для несуществующих маршрутов */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AuthenticatedRoutes />
    </AppProvider>
  )
}