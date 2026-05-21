import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import { Badge } from '../components/ui/Badge'
import { Dialog, DialogContent } from '../components/ui/Dialog'
import { useApp } from '../App'
import { PawPrint, Calendar, Phone, User, Building2, MapPin, Loader2 } from 'lucide-react'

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

const FILTER_OPTIONS = [
  { label: 'Все', value: '' },
  { label: 'Уход', value: 'CARE' },
  { label: 'Транспорт', value: 'TRANSPORT' },
  { label: 'Ветеринар', value: 'MEDICAL' },
  { label: 'Передержка', value: 'FOSTER' },
]

export default function TasksPage() {
  const { tasks, tasksLoading, tasksError } = useApp()
  const [activeFilter, setActiveFilter] = useState('')
  const [selectedTask, setSelectedTask] = useState(null)

  const filtered = activeFilter
    ? tasks.filter((t) => t.taskType === activeFilter)
    : tasks

  return (
    <div className="flex min-h-screen bg-slate-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8">
        {/* Заголовок */}
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-6">Лента задач</h1>

        {/* Фильтры */}
        <div className="flex flex-wrap gap-2 mb-8">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeFilter === f.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Состояние загрузки */}
        {tasksLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="ml-3 text-slate-600">Загружаем задачи...</span>
          </div>
        )}

        {/* Состояние ошибки */}
        {tasksError && !tasksLoading && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-700 text-sm">Не удалось загрузить задачи: {tasksError}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 text-red-600 hover:text-red-800 text-sm font-medium"
            >
              Попробовать снова
            </button>
          </div>
        )}

        {/* Сетка */}
        {!tasksLoading && !tasksError && tasks.length === 0 ? (
          <p className="text-slate-400 text-sm">Задач пока нет</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((task) => (
              <TaskCard key={task.id} task={task} onDetails={() => setSelectedTask(task)} />
            ))}
          </div>
        )}
      </main>

      {/* Модальное окно */}
      <Dialog open={!!selectedTask} onOpenChange={(open) => !open && setSelectedTask(null)}>
        <DialogContent title={selectedTask?.title}>
          {selectedTask && <TaskDetails task={selectedTask} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function TaskCard({ task, onDetails }) {
  const formattedDate = task.scheduledStart
    ? new Date(task.scheduledStart).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
    : 'Дата не указана'

  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-3">
      <Badge className="bg-blue-50 text-blue-600 self-start">
        {TASK_TYPE_LABELS[task.taskType] ?? task.taskType}
      </Badge>

      <div className="flex flex-col gap-1 flex-1">
        <h3 className="font-semibold text-slate-900 text-sm leading-snug">{task.title}</h3>
        <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">{task.description}</p>
      </div>

      <div className="flex items-center gap-4 text-xs text-slate-400">
        {task.animalId && (
          <span className="flex items-center gap-1">
            <PawPrint size={13} />
            Животное #{task.animalId}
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

      <button
        onClick={onDetails}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
      >
        Подробнее
      </button>
    </div>
  )
}

function TaskDetails({ task }) {
  const isShelter = task.shelterId != null

  return (
    <div className="flex flex-col gap-4">
      {/* Тип заказчика */}
      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
        {isShelter
          ? <Building2 size={18} className="text-slate-500 shrink-0" />
          : <User size={18} className="text-slate-500 shrink-0" />
        }
        <div>
          <p className="text-xs text-slate-400">Заказчик</p>
          <p className="text-sm font-medium text-slate-900">
            {isShelter ? 'Приют' : 'Владелец'} · {task.createdByName || 'Неизвестно'}
          </p>
        </div>
      </div>

      {/* Контакт */}
      {task.createdById && (
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
          <Phone size={18} className="text-slate-500 shrink-0" />
          <div>
            <p className="text-xs text-slate-400">Контакт</p>
            <p className="text-sm font-medium text-slate-900">
              ID пользователя: {task.createdById}
            </p>
          </div>
        </div>
      )}

      {/* Полное описание */}
      <div>
        <p className="text-xs text-slate-400 mb-1.5">Описание</p>
        <p className="text-sm text-slate-700 leading-relaxed">{task.description}</p>
      </div>

      {/* Адрес */}
      {task.address && (
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
          <MapPin size={18} className="text-slate-500 shrink-0" />
          <div>
            <p className="text-xs text-slate-400">Адрес</p>
            <p className="text-sm font-medium text-slate-900">{task.address}</p>
          </div>
        </div>
      )}

      {/* Дата */}
      {task.scheduledStart && (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Calendar size={13} />
          {new Date(task.scheduledStart).toLocaleDateString('ru-RU', {
            day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
          })}
        </div>
      )}

      {/* Статус и приоритет */}
      <div className="flex gap-4">
        {task.status && (
          <div>
            <p className="text-xs text-slate-400">Статус</p>
            <p className="text-sm font-medium text-slate-900">{task.status}</p>
          </div>
        )}
        {task.priority && (
          <div>
            <p className="text-xs text-slate-400">Приоритет</p>
            <p className="text-sm font-medium text-slate-900">{task.priority}</p>
          </div>
        )}
      </div>
    </div>
  )
}