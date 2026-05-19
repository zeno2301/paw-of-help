import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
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

function PrivateRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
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
  )
}