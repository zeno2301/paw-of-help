import { Calendar, PawPrint } from 'lucide-react'
import { Badge } from './ui/Badge'
import api from '../api/client'
import { useState, useEffect } from 'react'
import { useApp } from '../App'
import { useAuth } from '../context/AuthContext'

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

export default function TaskCard({ 
  task, 
  onApplied, 
  onDetails,
  onDelete,
  variant = 'volunteer' // 'volunteer' или 'creator'
}) {
  const [loading, setLoading] = useState(false)
  const [applied, setApplied] = useState(appliedCache.has(task.id))
  const { addResponse } = useApp()
  const { user } = useAuth()

  // Проверяем, является ли задача локальной (созданной при ошибке API)
  const isLocalTask = task.isLocal || task.id > 1000000000 // ID как timestamp указывает на локальную задачу

  const handleApply = async () => {
    if (applied || loading) return
    setLoading(true)
    try {
      if (!isLocalTask) {
        // Для реальных задач отправляем запрос на сервер
        await api.post(`/tasks/${task.id}/applications`, { message: '' })
      }
      appliedCache.add(task.id)
      setApplied(true)
      onApplied?.()
      
      // Добавляем отклик в глобальное состояние с данными текущего пользователя
      addResponse(task.id)
    } catch (err) {
      // Если уже откликнулся (400) — помечаем как applied
      if (err.response?.status === 400) {
        appliedCache.add(task.id)
        setApplied(true)
        // Также добавляем отклик в глобальное состояние
        addResponse(task.id)
      }
      // Для локальных задач игнорируем ошибки 404
      else if (isLocalTask && err.response?.status === 404) {
        appliedCache.add(task.id)
        setApplied(true)
        addResponse(task.id)
      }
    } finally {
      setLoading(false)
    }
  }

  const formattedDate = task.scheduledStart
    ? new Date(task.scheduledStart).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
    : 'Дата не указана'

  // Определяем тип животного для отображения
  const animalDisplay = task.animalType 
    ? ANIMAL_TYPE_LABELS[task.animalType] || 'Животное'
    : task.animalId 
      ? `Животное #${task.animalId}`
      : null

  // Определяем, какую кнопку показывать
  const showDetailsButton = !!onDetails
  const showApplyButton = variant === 'volunteer' && !showDetailsButton
  const showNoButton = variant === 'creator'
  const showDeleteButton = variant === 'creator' && onDelete

  return (
    <div className={`flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-3 ${showNoButton ? 'min-h-0' : ''}`}>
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

      {/* Строка с иконками и кнопкой удаления */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-4">
          {/* Слева: иконка лапки + тип животного */}
          {animalDisplay && (
            <span className="flex items-center gap-1">
              <PawPrint size={13} />
              {animalDisplay}
            </span>
          )}
          
          {/* Справа: иконка календаря + дата */}
          <span className="flex items-center gap-1">
            <Calendar size={13} />
            {formattedDate}
          </span>
        </div>

        {/* Кнопка удаления для создателей задач */}
        {showDeleteButton && (
          <button
            onClick={() => onDelete(task.id)}
            className="bg-red-600 hover:bg-red-700 text-white text-xs h-7 px-3 rounded transition-colors"
          >
            Удалить
          </button>
        )}
      </div>

      {/* Кнопка "Подробнее" - если передан onDetails */}
      {showDetailsButton && (
        <button
          onClick={() => onDetails(task)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
        >
          Подробнее
        </button>
      )}

      {/* Кнопка отклика - только для волонтёров без onDetails */}
      {showApplyButton && (
        <button
          onClick={handleApply}
          disabled={loading || applied}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50"
        >
          {applied ? 'Отклик отправлен ✓' : loading ? 'Отправляем...' : 'Откликнуться'}
        </button>
      )}
    </div>
  )
}