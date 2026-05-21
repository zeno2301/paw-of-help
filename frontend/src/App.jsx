import { createContext, useContext, useState, useMemo, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { getTasks, createTask as apiCreateTask } from './api/task'
import { getMyShelters, updateShelter as apiUpdateShelter } from './api/shelter'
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

// Моковые задачи для инициализации (если API недоступно)
const INITIAL_TASKS = [
  {
    id: 1,
    title: 'Выгул собаки в Сокольниках',
    taskType: 'CARE',
    description: 'Нужен волонтёр для ежедневного выгула лабрадора. Район Сокольники, утром и вечером.',
    scheduledStart: '2026-05-01T10:00:00',
    animalType: 'DOG',
    author: { type: 'owner', name: 'Анна Петрова', contact: '+7 916 123 45 67' },
    address: 'Москва, парк Сокольники',
  },
  {
    id: 2,
    title: 'Транспортировка кошки к ветеринару',
    taskType: 'TRANSPORT',
    description: 'Требуется помощь с перевозкой кошки в клинику на Арбате. Кошка спокойная, переноска есть.',
    scheduledStart: '2026-04-28T14:00:00',
    animalType: 'CAT',
    author: { type: 'owner', name: 'Игорь Смирнов', contact: '@igor_help' },
  },
  {
    id: 3,
    title: 'Уход за животными в приюте',
    taskType: 'CARE',
    description: 'Волонтёры нужны для кормления и ухода за животными. Работа 3 часа в день.',
    scheduledStart: '2026-04-30T09:00:00',
    animalType: null,
    author: { type: 'shelter', name: 'Приют "Добрые руки"', contact: '+7 495 000 11 22' },
    address: 'Москва, ул. Лесная, 5',
  },
  {
    id: 4,
    title: 'Фотосессия для животных приюта',
    taskType: 'PHOTO',
    description: 'Ищем волонтёра-фотографа для съёмки животных с целью размещения анкет на сайте.',
    scheduledStart: '2026-05-03T12:00:00',
    animalType: null,
    author: { type: 'shelter', name: 'Приют "Лапки"', contact: '+7 495 333 44 55' },
  },
  {
    id: 5,
    title: 'Ветеринарная помощь на выезде',
    taskType: 'MEDICAL',
    description: 'Нужен волонтёр с медицинскими знаниями для осмотра бездомных животных в парке Горького.',
    scheduledStart: '2026-05-02T11:00:00',
    animalType: null,
    author: { type: 'shelter', name: 'Фонд "Зоозащита"', contact: '@zoozashita' },
  },
  {
    id: 6,
    title: 'Передержка щенка на 2 недели',
    taskType: 'FOSTER',
    description: 'Ищем временный дом для щенка 3 месяца. Все прививки сделаны, корм предоставляем.',
    scheduledStart: '2026-05-05T10:00:00',
    animalType: 'DOG',
    author: { type: 'owner', name: 'Мария Козлова', contact: '+7 903 555 66 77' },
  },
]

// Дефолтный профиль приюта
const DEFAULT_SHELTER_PROFILE = {
  email: 'shelter@example.com',
  name: 'Приют Лапа',
  description: 'Официальный приют для бездомных животных. Мы помогаем найти дом каждому питомцу и обеспечиваем качественный уход.',
}

// Моковые волонтёры для инициализации (только для страницы подбора волонтёров)
const INITIAL_VOLUNTEERS = [
  {
    id: 1,
    name: 'Анна Петрова',
    rating: 4.8,
    skills: ['Выгул собак', 'Уход за кошками', 'Транспортировка'],
    about: 'Опытный волонтёр с большой любовью к животным. Помогаю приютам уже более 3 лет. Имею опыт работы с собаками и кошками разных пород и возрастов.',
    contact: {
      phone: '+7 (999) 123-45-67',
      email: 'anna.petrova@example.com'
    }
  },
  {
    id: 2,
    name: 'Иван Сидоров',
    rating: 4.5,
    skills: ['Ветеринарная помощь', 'Передержка'],
    about: 'Студент ветеринарного факультета. Готов помогать с медицинскими процедурами и консультациями. Имею опыт работы в клинике.',
    contact: {
      phone: '+7 (999) 234-56-78',
      email: 'ivan.sidorov@example.com'
    }
  },
  {
    id: 3,
    name: 'Мария Иванова',
    rating: 4.9,
    skills: ['Груминг', 'Фото', 'Уход за кошками'],
    about: 'Профессиональный фотограф и грумер. Делаю красивые фото животных для сайтов приютов, помогаю с уходом за шерстью.',
    contact: {
      phone: '+7 (999) 345-67-89',
      email: 'maria.ivanova@example.com'
    }
  },
  {
    id: 4,
    name: 'Петр Алексеев',
    rating: 4.3,
    skills: ['Транспортировка', 'Выгул собак', 'Ремонт'],
    about: 'Водитель с собственным автомобилем. Помогаю с перевозкой животных к ветеринару и на передержку. Также могу помочь с мелким ремонтом в приютах.',
    contact: {
      phone: '+7 (999) 456-78-90',
      email: 'petr.alekseev@example.com'
    }
  },
]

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
  const [currentUser, setCurrentUser] = useState(null)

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

  // Функция для добавления новой задачи в глобальный массив
  const addTask = async (newTask) => {
    try {
      // Пытаемся отправить задачу на сервер
      const createdTask = await apiCreateTask(newTask)
      // Добавляем задачу в локальное состояние (в начало списка)
      setTasks(prevTasks => [createdTask, ...prevTasks])
      return createdTask
    } catch (err) {
      console.error('Failed to create task via API, using local state:', err)
      // Если API недоступно, создаем локальную задачу
      const localTask = {
        ...newTask,
        // Убедимся, что есть все необходимые поля
        id: newTask.id || Date.now(),
        animalType: newTask.animalType || 'DOG',
        author: newTask.author || { 
          type: user?.role === 'SHELTER_STAFF' ? 'shelter' : 'owner', 
          name: user?.fullName || 'Пользователь', 
          contact: user?.email || '' 
        },
        address: newTask.address || 'Адрес не указан',
        scheduledStart: newTask.scheduledStart || newTask.deadline ? new Date(newTask.deadline).toISOString() : undefined,
        // Для совместимости с существующим кодом
        deadline: newTask.deadline || null,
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
    setCurrentUser(prev => ({ ...prev, ...userData }))
  }

  // Функция для добавления отклика на задачу
  const addResponse = (taskId) => {
    if (!currentUser) {
      console.error('Cannot add response: currentUser is not set')
      return null
    }

    const newResponse = {
      id: Date.now(),
      taskId,
      volunteerId: currentUser.id,
      volunteerName: currentUser.name || currentUser.fullName || 'Волонтёр',
      volunteerPhone: currentUser.phone || '',
      volunteerEmail: currentUser.email || '',
      volunteerSkills: currentUser.skills || [],
      volunteerAbout: currentUser.about || '',
      status: 'pending',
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
  }), [tasks, tasksLoading, tasksError, shelterProfile, shelterProfileLoading, shelterProfileError, volunteers, responses, currentUser])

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