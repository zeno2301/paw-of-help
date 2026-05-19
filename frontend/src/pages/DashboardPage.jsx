import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import TaskCard from '../components/TaskCard'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { PawPrint, Calendar } from 'lucide-react'
import { Badge } from '../components/ui/Badge'

// Маппинг типов задач для приюта (точные названия как в требованиях)
const SHELTER_TASK_TYPE_LABELS = {
  MEDICAL: 'Ветеринарная помощь',
  TRANSPORT: 'Транспортировка',
  FOSTER: 'Передержка',
  CARE: 'Выгул собаки',
  CARE_CAT: 'Уход за кошкой',
  EVENT: 'Мероприятие',
  REPAIR: 'Ремонт',
  PHOTO: 'Груминг',
  FUNDRAISING: 'Сбор средств',
  OTHER: 'Другое',
}

const ANIMAL_TYPE_LABELS = { DOG: 'Собака', CAT: 'Кошка', OTHER: 'Другое' }

// Компонент карточки задачи для приюта (без кнопок, с новым футером)
function ShelterTaskCard({ task }) {
  const formattedDate = task.scheduledStart
    ? new Date(task.scheduledStart).toISOString().split('T')[0] // Формат ГГГГ-ММ-ДД
    : 'Дата не указана'

  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-3">
      {/* Бейдж с типом задачи */}
      <Badge className="bg-blue-50 text-blue-600 self-start">
        {SHELTER_TASK_TYPE_LABELS[task.taskType] ?? task.taskType}
      </Badge>

      {/* Заголовок и описание */}
      <div className="flex flex-col gap-1">
        <h3 className="font-semibold text-slate-900 text-sm leading-snug">{task.title}</h3>
        {task.description && (
          <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">{task.description}</p>
        )}
      </div>

      {/* Футер с иконками в один ряд */}
      <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
        {/* Слева: иконка лапки + тип животного */}
        {task.animalType && (
          <span className="flex items-center gap-1">
            <PawPrint size={13} />
            {ANIMAL_TYPE_LABELS[task.animalType] ?? 'Животное'}
          </span>
        )}
        
        {/* Справа: иконка календаря + дата */}
        <span className="flex items-center gap-1">
          <Calendar size={13} />
          {formattedDate}
        </span>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/tasks')
      .then((r) => setTasks(r.data))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false))
  }, [])

  const isShelter = user?.role === 'SHELTER_STAFF'
  const isVolunteer = user?.role === 'VOLUNTEER'
  const isPetOwner = user?.role === 'PET_OWNER'

  return (
    <div className="flex min-h-screen bg-slate-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8">
        {/* Заголовок и кнопка для приюта */}
        {isShelter ? (
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Задачи приюта</h1>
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
        ) : tasks.length === 0 ? (
          <p className="text-slate-400 text-sm">Задач пока нет</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) =>
              isShelter ? (
                <ShelterTaskCard key={task.id} task={task} />
              ) : (
                <TaskCard key={task.id} task={task} />
              )
            )}
          </div>
        )}
      </main>
    </div>
  )
}