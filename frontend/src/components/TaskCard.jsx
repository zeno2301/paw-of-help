import { Calendar, PawPrint } from 'lucide-react'
import { Badge } from './ui/Badge'
import api from '../api/client'
import { useState, useEffect } from 'react'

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

// Глобальный кэш уже отправленных откликов чтобы не дублировать запросы
const appliedCache = new Set()

export default function TaskCard({ task, onApplied }) {
  const [loading, setLoading] = useState(false)
  const [applied, setApplied] = useState(appliedCache.has(task.id))

  const handleApply = async () => {
    if (applied || loading) return
    setLoading(true)
    try {
      await api.post(`/tasks/${task.id}/applications`, { message: '' })
      appliedCache.add(task.id)
      setApplied(true)
      onApplied?.()
    } catch (err) {
      // Если уже откликнулся (400) — помечаем как applied
      if (err.response?.status === 400) {
        appliedCache.add(task.id)
        setApplied(true)
      }
    } finally {
      setLoading(false)
    }
  }

  const formattedDate = task.scheduledStart
    ? new Date(task.scheduledStart).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
    : 'Дата не указана'

  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-3">
      <div>
        <Badge className="bg-blue-50 text-blue-600">
          {TASK_TYPE_LABELS[task.taskType] ?? task.taskType}
        </Badge>
      </div>

      <div className="flex flex-col gap-1 flex-1">
        <h3 className="font-semibold text-slate-900 text-sm leading-snug">{task.title}</h3>
        {task.description && (
          <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">{task.description}</p>
        )}
      </div>

      <div className="flex items-center gap-4 text-xs text-slate-400">
        {task.animalType && (
          <span className="flex items-center gap-1">
            <PawPrint size={13} />
            {ANIMAL_TYPE_LABELS[task.animalType] ?? 'Животное'}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Calendar size={13} />
          {formattedDate}
        </span>
      </div>

      <button
        onClick={handleApply}
        disabled={loading || applied}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50"
      >
        {applied ? 'Отклик отправлен ✓' : loading ? 'Отправляем...' : 'Откликнуться'}
      </button>
    </div>
  )
}
