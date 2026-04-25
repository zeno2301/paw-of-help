import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { Badge } from '../components/ui/Badge'
import api from '../api/client'
import { PawPrint, Calendar, MapPin, Sparkles } from 'lucide-react'

const TASK_TYPE_LABELS = {
  MEDICAL: 'Ветеринарная помощь',
  TRANSPORT: 'Транспортировка',
  FOSTER: 'Передержка',
  CARE: 'Уход',
  EVENT: 'Мероприятие',
  REPAIR: 'Ремонт',
  PHOTO: 'Фото',
  FUNDRAISING: 'Сбор средств',
  OTHER: 'Другое',
}

const ANIMAL_TYPE_LABELS = { DOG: 'Собака', CAT: 'Кошка', OTHER: 'Другое' }

// Маппинг: тип задачи → навыки которые нужны
const TASK_TYPE_TO_SKILL_NAMES = {
  CARE: ['Выгул собак', 'Уход за кошками'],
  TRANSPORT: ['Транспортировка'],
  MEDICAL: ['Ветеринарная помощь'],
  FOSTER: ['Передержка', 'Уход за кошками', 'Выгул собак'],
}

function matchesProfile(task, profile) {
  if (!profile) return true

  const prefs = profile.preferences ?? {}
  const skillNames = (profile.skills ?? []).map((s) => s.name)

  // Если у волонтёра нет ни одного навыка — не показываем ничего
  if (skillNames.length === 0) return false

  // Фильтр по типу животного из предпочтений
  if (task.animalType === 'CAT' && !prefs.worksWithCats) return false
  if (task.animalType === 'DOG' && !prefs.worksWithDogs) return false

  // Если у задачи есть requiredSkills — проверяем совпадение с навыками волонтёра
  if (task.requiredSkills?.length > 0) {
    const required = task.requiredSkills.map((s) => s.name)
    return required.some((r) => skillNames.includes(r))
  }

  // Если requiredSkills нет — матчим по типу задачи
  const relatedSkills = TASK_TYPE_TO_SKILL_NAMES[task.taskType] ?? []
  if (relatedSkills.length === 0) return false
  return relatedSkills.some((s) => skillNames.includes(s))
}

export default function MatchPage() {
  const [tasks, setTasks] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applied, setApplied] = useState({})

  useEffect(() => {
    Promise.all([api.get('/tasks'), api.get('/me')])
      .then(([tasksRes, meRes]) => {
        setProfile(meRes.data)
        const matched = tasksRes.data.filter((t) => matchesProfile(t, meRes.data))
        setTasks(matched)
      })
      .catch(() => setTasks([]))
      .finally(() => setLoading(false))
  }, [])

  const handleApply = async (taskId) => {
    try {
      await api.post(`/tasks/${taskId}/applications`, { message: '' })
      setApplied((prev) => ({ ...prev, [taskId]: true }))
    } catch {
      setApplied((prev) => ({ ...prev, [taskId]: true }))
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8">
        {/* Заголовок */}
        <div className="flex items-center gap-3 mb-2">
          <Sparkles size={24} className="text-violet-500" />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Подбор задач</h1>
        </div>
        {profile && (
          <p className="text-sm text-slate-400 mb-8">
            Задачи подобраны на основе ваших навыков и предпочтений
          </p>
        )}

        {loading ? (
          <p className="text-slate-400 text-sm">Подбираем задачи...</p>
        ) : tasks.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <MatchCard
                key={task.id}
                task={task}
                isApplied={!!applied[task.id]}
                onApply={() => handleApply(task.id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function MatchCard({ task, isApplied, onApply }) {
  const formattedDate = task.scheduledStart
    ? new Date(task.scheduledStart).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
    : 'Дата не указана'

  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-3">
      {/* Бейдж — фиолетовый */}
      <Badge className="bg-violet-50 text-violet-600 self-start">
        {TASK_TYPE_LABELS[task.taskType] ?? task.taskType}
      </Badge>

      {/* Заголовок и описание */}
      <div className="flex flex-col gap-1 flex-1">
        <h3 className="font-semibold text-slate-900 text-sm leading-snug">{task.title}</h3>
        {task.description && (
          <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">{task.description}</p>
        )}
      </div>

      {/* Инфо-строка */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
        {task.animalType && (
          <span className="flex items-center gap-1">
            <PawPrint size={13} />
            {ANIMAL_TYPE_LABELS[task.animalType]}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Calendar size={13} />
          {formattedDate}
        </span>
        {task.address && (
          <span className="flex items-center gap-1">
            <MapPin size={13} />
            <span className="truncate max-w-[120px]">{task.address}</span>
          </span>
        )}
      </div>

      {/* Кнопка */}
      <button
        onClick={onApply}
        disabled={isApplied}
        className="w-full bg-[#00A84E] hover:bg-[#009944] text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-50"
      >
        {isApplied ? 'Отклик отправлен ✓' : 'Откликнуться'}
      </button>
    </div>
  )
}

function EmptyState() {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-16 h-16 rounded-full bg-violet-50 flex items-center justify-center">
        <Sparkles size={28} className="text-violet-400" />
      </div>
      <p className="text-slate-500 text-base font-medium text-center max-w-xs">
        Пока нет новых задач, подходящих вашим навыкам. Попробуйте обновить профиль!
      </p>
      <button
        onClick={() => navigate('/profile')}
        className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-lg transition-colors"
      >
        Обновить профиль
      </button>
    </div>
  )
}
