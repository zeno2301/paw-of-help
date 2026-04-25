import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { Badge } from '../components/ui/Badge'
import { Dialog, DialogContent } from '../components/ui/Dialog'
import api from '../api/client'
import { PawPrint, Calendar, Phone, User, Building2, MapPin } from 'lucide-react'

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

const FILTER_OPTIONS = [
  { label: 'Все', value: '' },
  { label: 'Уход', value: 'CARE' },
  { label: 'Транспорт', value: 'TRANSPORT' },
  { label: 'Ветеринар', value: 'MEDICAL' },
  { label: 'Передержка', value: 'FOSTER' },
]

const MOCK_TASKS = [
  {
    id: 1, title: 'Выгул собаки в Сокольниках', taskType: 'CARE',
    description: 'Нужен волонтёр для ежедневного выгула лабрадора. Район Сокольники, утром и вечером.',
    scheduledStart: '2026-05-01T10:00:00', animalType: 'DOG',
    author: { type: 'owner', name: 'Анна Петрова', contact: '+7 916 123 45 67' },
    address: 'Москва, парк Сокольники',
  },
  {
    id: 2, title: 'Транспортировка кошки к ветеринару', taskType: 'TRANSPORT',
    description: 'Требуется помощь с перевозкой кошки в клинику на Арбате. Кошка спокойная, переноска есть.',
    scheduledStart: '2026-04-28T14:00:00', animalType: 'CAT',
    author: { type: 'owner', name: 'Игорь Смирнов', contact: '@igor_help' },
  },
  {
    id: 3, title: 'Уход за животными в приюте', taskType: 'CARE',
    description: 'Волонтёры нужны для кормления и ухода за животными. Работа 3 часа в день.',
    scheduledStart: '2026-04-30T09:00:00', animalType: null,
    author: { type: 'shelter', name: 'Приют "Добрые руки"', contact: '+7 495 000 11 22' },
    address: 'Москва, ул. Лесная, 5',
  },
  {
    id: 4, title: 'Фотосессия для животных приюта', taskType: 'PHOTO',
    description: 'Ищем волонтёра-фотографа для съёмки животных с целью размещения анкет на сайте.',
    scheduledStart: '2026-05-03T12:00:00', animalType: null,
    author: { type: 'shelter', name: 'Приют "Лапки"', contact: '+7 495 333 44 55' },
  },
  {
    id: 5, title: 'Ветеринарная помощь на выезде', taskType: 'MEDICAL',
    description: 'Нужен волонтёр с медицинскими знаниями для осмотра бездомных животных в парке Горького.',
    scheduledStart: '2026-05-02T11:00:00', animalType: null,
    author: { type: 'shelter', name: 'Фонд "Зоозащита"', contact: '@zoozashita' },
  },
  {
    id: 6, title: 'Передержка щенка на 2 недели', taskType: 'FOSTER',
    description: 'Ищем временный дом для щенка 3 месяца. Все прививки сделаны, корм предоставляем.',
    scheduledStart: '2026-05-05T10:00:00', animalType: 'DOG',
    author: { type: 'owner', name: 'Мария Козлова', contact: '+7 903 555 66 77' },
  },
]

export default function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('')
  const [selectedTask, setSelectedTask] = useState(null)

  useEffect(() => {
    api.get('/tasks')
      .then((r) => setTasks(r.data))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false))
  }, [])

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

        {/* Сетка */}
        {loading ? (
          <p className="text-slate-400 text-sm">Загружаем задачи...</p>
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
  const isShelf = task.author?.type === 'shelter'

  return (
    <div className="flex flex-col gap-4">
      {/* Тип заказчика */}
      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
        {isShelf
          ? <Building2 size={18} className="text-slate-500 shrink-0" />
          : <User size={18} className="text-slate-500 shrink-0" />
        }
        <div>
          <p className="text-xs text-slate-400">Заказчик</p>
          <p className="text-sm font-medium text-slate-900">
            {isShelf ? 'Приют' : 'Владелец'} · {task.author?.name}
          </p>
        </div>
      </div>

      {/* Контакт */}
      {task.author?.contact && (
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
          <Phone size={18} className="text-slate-500 shrink-0" />
          <div>
            <p className="text-xs text-slate-400">Контакт</p>
            <p className="text-sm font-medium text-slate-900">{task.author.contact}</p>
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
    </div>
  )
}
