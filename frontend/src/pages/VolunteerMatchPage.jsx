import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import { Badge } from '../components/ui/Badge'
import { Star, User } from 'lucide-react'
import VolunteerProfile from '../components/VolunteerProfile'
import { Dialog, DialogContent } from '../components/ui/Dialog'

const MOCK_VOLUNTEERS = [
  {
    id: 1,
    name: 'Анна Петрова',
    rating: 4.8,
    skills: ['Выгул собак', 'Уход за кошками', 'Транспортировка'],
    description: 'Опытный волонтёр с 3-летним стажем. Люблю животных и готова помочь в любое время.',
    phone: '+7 (999) 123-45-67',
    email: 'anna.petova@example.com',
  },
  {
    id: 2,
    name: 'Игорь Смирнов',
    rating: 4.5,
    skills: ['Транспортировка', 'Ветеринарная помощь', 'Передержка'],
    description: 'Волонтёр-водитель, имею опыт перевозки животных. Также помогаю в ветклиниках.',
    phone: '+7 (916) 987-65-43',
    email: 'igor.smirnov@example.com',
  },
  {
    id: 3,
    name: 'Мария Козлова',
    rating: 5.0,
    skills: ['Передержка', 'Уход за кошками', 'Груминг'],
    description: 'Занимаюсь передержкой животных более 5 лет. Есть отдельная комната для питомцев.',
    phone: '+7 (903) 555-66-77',
    email: 'maria.koz@example.com',
  },
  {
    id: 4,
    name: 'Дмитрий Волков',
    rating: 4.2,
    skills: ['Выгул собак', 'Ветеринарная помощь'],
    description: 'Студент ветеринарного факультета, готов помогать с выгулом и простыми процедурами.',
    phone: '+7 (901) 234-56-78',
    email: 'dmitry.volkov@example.com',
  },
  {
    id: 5,
    name: 'Елена Соколова',
    rating: 4.9,
    skills: ['Уход за кошками', 'Груминг', 'Фотосессия'],
    description: 'Профессиональный грумер и фотограф животных. Делаю красивые снимки для соцсетей.',
    phone: '+7 (905) 876-54-32',
    email: 'elena.sokolova@example.com',
  },
  {
    id: 6,
    name: 'Алексей Морозов',
    rating: 4.7,
    skills: ['Транспортировка', 'Передержка', 'Выгул собак'],
    description: 'Имею большой автомобиль, удобный для перевозки животных. Помогаю с передержкой.',
    phone: '+7 (999) 888-77-66',
    email: 'alexey.morozov@example.com',
  },
]

export default function VolunteerMatchPage() {
  const [selectedVolunteer, setSelectedVolunteer] = useState(null)

  return (
    <div className="flex min-h-screen bg-slate-50 antialiased" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-8">Подбор волонтёров</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_VOLUNTEERS.map((volunteer) => (
            <VolunteerCard
              key={volunteer.id}
              volunteer={volunteer}
              onViewProfile={() => setSelectedVolunteer(volunteer)}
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

function VolunteerCard({ volunteer, onViewProfile }) {
  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-4">
      {/* Аватар и имя */}
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center">
          <User size={20} className="text-blue-500" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">{volunteer.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={i < Math.floor(volunteer.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300'}
                />
              ))}
            </div>
            <span className="text-sm font-medium text-slate-700">{volunteer.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Навыки */}
      <div>
        <p className="text-xs text-slate-400 mb-2">Навыки:</p>
        <div className="flex flex-wrap gap-2">
          {volunteer.skills.slice(0, 3).map((skill, idx) => (
            <Badge key={idx} className="bg-emerald-50 text-emerald-600 border-emerald-100">
              {skill}
            </Badge>
          ))}
        </div>
      </div>

      {/* Кнопка */}
      <button
        onClick={onViewProfile}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors"
      >
        Посмотреть профиль
      </button>
    </div>
  )
}
