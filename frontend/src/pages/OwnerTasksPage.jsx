import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import { Badge } from '../components/ui/Badge'
import { PawPrint, Calendar, MapPin } from 'lucide-react'
import VolunteerProfile from '../components/VolunteerProfile'
import { Dialog, DialogContent } from '../components/ui/Dialog'

const MOCK_TASKS = [
  {
    id: 1,
    title: 'Выгул собаки в Сокольниках',
    type: 'Выгул собаки',
    description: 'Нужен волонтёр для ежедневного выгула лабрадора. Район Сокольники, утром и вечером.',
    animal: 'Собака',
    date: '2026-04-05',
    address: 'Москва, парк Сокольники',
    volunteerId: 1,
  },
  {
    id: 2,
    title: 'Транспортировка кошки к ветеринару',
    type: 'Транспортировка',
    description: 'Требуется помощь с перевозкой кошки в клинику на Арбате. Кошка спокойная, переноска есть.',
    animal: 'Кошка',
    date: '2026-04-10',
    address: 'Москва, ул. Арбат, 25',
    volunteerId: 2,
  },
  {
    id: 3,
    title: 'Передержка щенка на 2 недели',
    type: 'Передержка',
    description: 'Ищем временный дом для щенка 3 месяца. Все прививки сделаны, корм предоставляем.',
    animal: 'Собака',
    date: '2026-04-15',
    address: 'Москва, ул. Лесная, 5',
    volunteerId: 3,
  },
  {
    id: 4,
    title: 'Уход за кошкой во время отпуска',
    type: 'Уход за животным',
    description: 'Нужен ответственный человек для кормления и ухода за кошкой 5 дней.',
    animal: 'Кошка',
    date: '2026-04-20',
    address: 'Москва, ул. Пушкина, 10',
    volunteerId: 1,
  },
  {
    id: 5,
    title: 'Ветеринарная помощь на выезде',
    type: 'Ветеринарная помощь',
    description: 'Требуется ветеринар для осмотра бездомных животных в парке Горького.',
    animal: 'Другое',
    date: '2026-04-25',
    address: 'Москва, парк Горького',
    volunteerId: 2,
  },
  {
    id: 6,
    title: 'Фотосессия для питомца',
    type: 'Груминг / Фото',
    description: 'Ищем фотографа для съёмки нашего питомца для социальных сетей.',
    animal: 'Собака',
    date: '2026-04-30',
    address: 'Москва, студия на Тверской',
    volunteerId: 3,
  },
]

const MOCK_VOLUNTEERS = {
  1: {
    id: 1,
    name: 'Анна Петрова',
    rating: 4.8,
    skills: ['Выгул собак', 'Уход за кошками', 'Транспортировка'],
    description: 'Опытный волонтёр с 3-летним стажем. Люблю животных и готова помочь в любое время.',
    phone: '+7 (999) 123-45-67',
    email: 'anna.petova@example.com',
  },
  2: {
    id: 2,
    name: 'Игорь Смирнов',
    rating: 4.5,
    skills: ['Транспортировка', 'Ветеринарная помощь', 'Передержка'],
    description: 'Волонтёр-водитель, имею опыт перевозки животных. Также помогаю в ветклиниках.',
    phone: '+7 (916) 987-65-43',
    email: 'igor.smirnov@example.com',
  },
  3: {
    id: 3,
    name: 'Мария Козлова',
    rating: 5.0,
    skills: ['Передержка', 'Уход за кошками', 'Груминг'],
    description: 'Занимаюсь передержкой животных более 5 лет. Есть отдельная комната для питомцев.',
    phone: '+7 (903) 555-66-77',
    email: 'maria.koz@example.com',
  },
}

export default function OwnerTasksPage() {
  const [selectedVolunteer, setSelectedVolunteer] = useState(null)

  return (
    <div className="flex min-h-screen bg-slate-50 antialiased" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-8">Лента задач</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_TASKS.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onDetails={() => setSelectedVolunteer(MOCK_VOLUNTEERS[task.volunteerId])}
            />
          ))}
        </div>

        {/* Модальное окно профиля волонтёра */}
        <Dialog open={!!selectedVolunteer} onOpenChange={(open) => !open && setSelectedVolunteer(null)}>
          <DialogContent title="Профиль волонтёра">
            {selectedVolunteer && <VolunteerProfile volunteer={selectedVolunteer} />}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}

function TaskCard({ task, onDetails }) {
  const formattedDate = new Date(task.date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-3">
      <Badge className="bg-blue-50 text-blue-600 self-start">
        {task.type}
      </Badge>

      <div className="flex flex-col gap-1 flex-1">
        <h3 className="font-semibold text-slate-900 text-sm leading-snug">{task.title}</h3>
        <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">{task.description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <PawPrint size={13} />
          {task.animal}
        </span>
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
        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors mt-4"
      >
        Подробнее
      </button>
    </div>
  )
}
