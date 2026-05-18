import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import { Badge } from '../components/ui/Badge'
import { PawPrint, Calendar } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const MOCK_MY_TASKS = [
  {
    id: 1,
    title: 'Выгул собаки в Сокольниках',
    type: 'Выгул собаки',
    description: 'Нужен волонтёр для ежедневного выгула лабрадора. Район Сокольники, утром и вечером.',
    animal: 'Собака',
    date: '2026-04-05',
    status: 'active',
  },
  {
    id: 2,
    title: 'Транспортировка кошки к ветеринару',
    type: 'Транспортировка',
    description: 'Требуется помощь с перевозкой кошки в клинику на Арбате. Кошка спокойная, переноска есть.',
    animal: 'Кошка',
    date: '2026-04-10',
    status: 'pending',
  },
  {
    id: 3,
    title: 'Передержка щенка на 2 недели',
    type: 'Передержка',
    description: 'Ищем временный дом для щенка 3 месяца. Все прививки сделаны, корм предоставляем.',
    animal: 'Собака',
    date: '2026-04-15',
    status: 'active',
  },
  {
    id: 4,
    title: 'Уход за кошкой во время отпуска',
    type: 'Уход за животным',
    description: 'Нужен ответственный человек для кормления и ухода за кошкой 5 дней.',
    animal: 'Кошка',
    date: '2026-04-20',
    status: 'completed',
  },
  {
    id: 5,
    title: 'Ветеринарная помощь на выезде',
    type: 'Ветеринарная помощь',
    description: 'Требуется ветеринар для осмотра бездомных животных в парке Горького.',
    animal: 'Другое',
    date: '2026-04-25',
    status: 'active',
  },
  {
    id: 6,
    title: 'Фотосессия для питомца',
    type: 'Груминг / Фото',
    description: 'Ищем фотографа для съёмки нашего питомца для социальных сетей.',
    animal: 'Собака',
    date: '2026-04-30',
    status: 'pending',
  },
]

export default function OwnerDashboardPage() {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen bg-slate-50 antialiased" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8">
        {/* Заголовок и кнопка */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Мои задачи</h1>
          <button
            onClick={() => navigate('/create-task')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-4 py-2 font-medium transition-colors"
          >
            Создать задачу
          </button>
        </div>

        {/* Сетка задач */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_MY_TASKS.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      </main>
    </div>
  )
}

function TaskCard({ task }) {
  const formattedDate = new Date(task.date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-3">
      {/* Бейдж */}
      <Badge className="bg-blue-50 text-blue-600 self-start">
        {task.type}
      </Badge>

      {/* Описание */}
      <div className="flex flex-col gap-1 flex-1">
        <h3 className="font-semibold text-slate-900 text-sm leading-snug">{task.title}</h3>
        <p className="text-slate-700 text-sm leading-relaxed line-clamp-3">{task.description}</p>
      </div>

      {/* Футер с иконками */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <PawPrint size={13} />
          {task.animal}
        </span>
        <span className="flex items-center gap-1">
          <Calendar size={13} />
          {formattedDate}
        </span>
      </div>
    </div>
  )
}
