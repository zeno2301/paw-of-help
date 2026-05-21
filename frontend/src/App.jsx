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
  
  // Глобальное состояние задач
  const [tasks, setTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(false)
  const [tasksError, setTasksError] = useState(null)
  
  // Глобальное состояние профиля приюта
  const [shelterProfile, setShelterProfile] = useState(null)
  const [shelterProfileLoading, setShelterProfileLoading] = useState(false)
  const [shelterProfileError, setShelterProfileError] = useState(null)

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
        setShelterProfile(null)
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
          // Нет приюта, можно создать позже
          setShelterProfile(null)
        }
      } catch (err) {
        setShelterProfileError(err.message)
        console.error('Failed to load shelter profile:', err)
      } finally {
        setShelterProfileLoading(false)
      }
    }
    loadShelterProfile()
  }, [user])

  // Функция для добавления новой задачи
  const addTask = async (newTask) => {
    try {
      // Отправляем задачу на сервер
      const createdTask = await apiCreateTask(newTask)
      // Добавляем задачу в локальное состояние
      setTasks(prevTasks => [createdTask, ...prevTasks])
      return createdTask
    } catch (err) {
      console.error('Failed to create task:', err)
      throw err
    }
  }

  // Функция для обновления профиля приюта
  const updateShelterProfile = async (updatedProfile) => {
    if (!shelterProfile?.id) {
      console.error('No shelter profile to update')
      return
    }
    try {
      const updated = await apiUpdateShelter(shelterProfile.id, updatedProfile)
      setShelterProfile(updated)
    } catch (err) {
      console.error('Failed to update shelter profile:', err)
      throw err
    }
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
  }), [tasks, tasksLoading, tasksError, shelterProfile, shelterProfileLoading, shelterProfileError])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

function PrivateRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/tasks" element={<PrivateRoute><TasksPage /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/my-applications" element={<PrivateRoute><MyApplicationsPage /></PrivateRoute>} />
        <Route path="/match" element={<PrivateRoute><MatchPage /></PrivateRoute>} />
        <Route path="/create-task" element={<PrivateRoute><CreateTaskPage /></PrivateRoute>} />
        <Route path="/shelter-volunteers" element={<PrivateRoute><ShelterVolunteersPage /></PrivateRoute>} />
      </Routes>
    </AppProvider>
  )
}