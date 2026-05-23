import { NavLink } from 'react-router-dom'
import { Home, User, ListTodo, PlusCircle, Sparkles, ClipboardList, Users, Search, Bell } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../App'
import { Avatar, AvatarFallback } from './ui/Avatar'

const NAV_ITEMS_BY_ROLE = {
  VOLUNTEER: [
    { to: '/dashboard', label: 'Главная', icon: Home, end: true },
    { to: '/profile', label: 'Профиль', icon: User },
    { to: '/tasks', label: 'Задачи', icon: ListTodo },
    { to: '/my-applications', label: 'Мои отклики', icon: ClipboardList },
    // Убраны: 'Подбор' и 'Создать задачу' для волонтёра
  ],
  PET_OWNER: [
    { to: '/dashboard', label: 'Главная', icon: Home, end: true },
    { to: '/profile', label: 'Профиль', icon: User },
    { to: '/tasks', label: 'Задачи', icon: ListTodo },
    { to: '/create-task', label: 'Создать задачу', icon: PlusCircle },
    { to: '/shelter-volunteers', label: 'Подбор', icon: Search }, // Добавлен 'Подбор' вместо 'Мои отклики'
    { to: '/responses', label: 'Отклики', icon: Bell },
  ],
  SHELTER_STAFF: [
    { to: '/dashboard', label: 'Задачи приюта', icon: Home, end: true },
    { to: '/profile', label: 'Профиль приюта', icon: User },
    { to: '/tasks', label: 'Лента задач', icon: ListTodo },
    { to: '/shelter-volunteers', label: 'Подбор волонтёров', icon: Users },
    { to: '/create-task', label: 'Создать задачу', icon: PlusCircle },
    { to: '/responses', label: 'Отклики', icon: Bell },
    // Убраны: 'Мои отклики' для приюта
  ],
  ADMIN: [
    { to: '/dashboard', label: 'Главная', icon: Home, end: true },
    { to: '/profile', label: 'Профиль', icon: User },
    { to: '/tasks', label: 'Задачи', icon: ListTodo },
    { to: '/create-task', label: 'Создать задачу', icon: PlusCircle },
    { to: '/my-applications', label: 'Мои отклики', icon: ClipboardList },
    { to: '/match', label: 'Подбор', icon: Sparkles },
    { to: '/responses', label: 'Отклики', icon: Bell },
  ],
}

const DEFAULT_NAV_ITEMS = [
  { to: '/dashboard', label: 'Главная', icon: Home, end: true },
  { to: '/profile', label: 'Профиль', icon: User },
  { to: '/tasks', label: 'Задачи', icon: ListTodo },
  { to: '/create-task', label: 'Создать задачу', icon: PlusCircle },
  { to: '/my-applications', label: 'Мои отклики', icon: ClipboardList },
  { to: '/match', label: 'Подбор', icon: Sparkles },
  { to: '/responses', label: 'Отклики', icon: Bell },
]

const ROLE_LABELS = {
  VOLUNTEER: 'Волонтёр',
  PET_OWNER: 'Владелец',
  SHELTER_STAFF: 'Приют',
  ADMIN: 'Админ',
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const { responses } = useApp()

  const initials = user?.fullName
    ? user.fullName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  const navItems = user?.role && NAV_ITEMS_BY_ROLE[user.role]
    ? NAV_ITEMS_BY_ROLE[user.role]
    : DEFAULT_NAV_ITEMS

  // Количество ожидающих откликов (улучшенная регистронезависимая проверка)
  const pendingCount = responses.filter(r => {
    if (!r) return false
    
    // Получаем статус из любого возможного поля
    const rawStatus = r.status || r.applicationStatus || r.state || ''
    const status = String(rawStatus).toUpperCase().trim()
    
    // Считаем ожидающими: PENDING, PENDING_APPROVAL, а также пустой статус
    return status === 'PENDING' || 
           status === 'PENDING_APPROVAL' || 
           status === ''
  }).length

  // Отладка (можно закомментировать после проверки)
  console.log('Sidebar responses count:', responses.length)
  console.log('Sidebar pending count:', pendingCount)
  console.log('Sidebar user role:', user?.role)
  if (responses.length > 0) {
    console.log('First response:', responses[0])
    console.log('Status of first:', responses[0].status, 'applicationStatus:', responses[0].applicationStatus)
  }

  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 flex flex-col bg-white border-r border-slate-100 px-4 py-6">
      {/* Логотип */}
      <div className="mb-8 px-2">
        <span className="text-xl font-bold text-slate-900">Лапа Помощи</span>
      </div>

      {/* Навигация */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <Icon size={18} />
            {label}
            {label === 'Отклики' && pendingCount > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Профиль внизу */}
      <div className="border-t border-slate-100 pt-4 mt-4">
        <div className="flex items-center gap-3 px-2">
          <Avatar>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-slate-900 truncate">{user?.fullName}</span>
              <span className="text-sm font-medium text-slate-900">({ROLE_LABELS[user?.role] ?? user?.role})</span>
            </div>
            <button onClick={logout} className="text-xs text-slate-400 hover:text-red-500 text-left transition-colors">
              Выйти
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}