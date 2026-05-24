import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import TaskCard from '../components/TaskCard'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../App'

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { tasks, responses, shelterProfile } = useApp()
  const [loading] = useState(false) // Теперь задачи загружаются из глобального состояния

  const isShelter = user?.role === 'SHELTER_STAFF'
  const isVolunteer = user?.role === 'VOLUNTEER'
  const isPetOwner = user?.role === 'PET_OWNER'
  const isCreator = isShelter || isPetOwner // Владельцы и приюты - создатели задач

  // Для создателей задач показываем только свои задачи
  let creatorTasks = []
  if (isCreator) {
    if (isShelter && shelterProfile?.id) {
      // Для приюта показываем все задачи приюта, а не только созданные текущим пользователем
      creatorTasks = tasks.filter(task => task.shelterId === shelterProfile.id)
    } else {
      // Для владельцев показываем задачи, созданные текущим пользователем
      creatorTasks = tasks.filter(task => task.createdById === user?.id)
    }
  } else {
    creatorTasks = tasks
  }

  // Исключаем задачи, у которых есть отклик со статусом ACCEPTED
  const displayedTasks = creatorTasks.filter(task => {
    const hasAcceptedResponse = responses.some(r => {
      if (!r || r.taskId !== task.id) return false
      const status = String(r.status || r.applicationStatus || '').toUpperCase().trim()
      return status === 'ACCEPTED'
    })
    return !hasAcceptedResponse
  })

  return (
    <div className="flex min-h-screen bg-slate-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8">
        {/* Заголовок и кнопка для создателей задач (приюты и владельцы) */}
        {isCreator ? (
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {isShelter ? 'Задачи приюта' : 'Мои задачи'}
            </h1>
            <button
              onClick={() => navigate('/create-task')}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-colors"
            >
              Создать задачу
            </button>
          </div>
        ) : (
          <h1 className="text-2xl font-bold text-slate-900 mb-8">
            {isVolunteer ? 'Доступные задачи' : 'Мои задачи'}
          </h1>
        )}

        {loading ? (
          <div className="text-slate-400 text-sm">Загружаем задачи...</div>
        ) : displayedTasks.length === 0 ? (
          <p className="text-slate-400 text-sm">Задач пока нет</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedTasks.map((task) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                variant={isCreator ? 'creator' : 'volunteer'}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}