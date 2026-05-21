import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'
import { Badge } from '../components/ui/Badge'
import { Dialog, DialogContent } from '../components/ui/Dialog'
import { Avatar, AvatarFallback } from '../components/ui/Avatar'
import { User, Phone, Mail, Loader2 } from 'lucide-react'
import api from '../api/client'
import { useApp } from '../App'

// Моковые данные волонтёров (используются только если в глобальном состоянии нет волонтёров)
const MOCK_VOLUNTEERS = [
  {
    id: 1,
    name: 'Анна Петрова',
    rating: 4.8,
    skills: ['Выгул собак', 'Уход за кошками', 'Транспортировка'],
    about: 'Опытный волонтёр с большой любовью к животным. Помогаю приютам уже более 3 лет. Имею опыт работы с собаками и кошками разных пород и возрастов.',
    contact: {
      phone: '+7 (999) 123-45-67',
      email: 'anna.petrova@example.com'
    }
  },
  {
    id: 2,
    name: 'Иван Сидоров',
    rating: 4.5,
    skills: ['Ветеринарная помощь', 'Передержка'],
    about: 'Студент ветеринарного факультета. Готов помогать с медицинскими процедурами и консультациями. Имею опыт работы в клинике.',
    contact: {
      phone: '+7 (999) 234-56-78',
      email: 'ivan.sidorov@example.com'
    }
  },
  {
    id: 3,
    name: 'Мария Иванова',
    rating: 4.9,
    skills: ['Груминг', 'Фото', 'Уход за кошками'],
    about: 'Профессиональный фотограф и грумер. Делаю красивые фото животных для сайтов приютов, помогаю с уходом за шерстью.',
    contact: {
      phone: '+7 (999) 345-67-89',
      email: 'maria.ivanova@example.com'
    }
  },
  {
    id: 4,
    name: 'Петр Алексеев',
    rating: 4.3,
    skills: ['Транспортировка', 'Выгул собак', 'Ремонт'],
    about: 'Водитель с собственным автомобилем. Помогаю с перевозкой животных к ветеринару и на передержку. Также могу помочь с мелким ремонтом в приютах.',
    contact: {
      phone: '+7 (999) 456-78-90',
      email: 'petr.alekseev@example.com'
    }
  },
]

export default function ShelterVolunteersPage() {
  const { volunteers, setVolunteers } = useApp()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedVolunteer, setSelectedVolunteer] = useState(null)
  const [showContactInfo, setShowContactInfo] = useState(false)

  useEffect(() => {
    // Если в глобальном состоянии уже есть волонтёры, не загружаем повторно
    if (volunteers.length > 0) {
      return
    }
    
    // Сначала пытаемся загрузить волонтёров через API
    const loadVolunteers = async () => {
      setLoading(true)
      try {
        // Здесь можно добавить реальный запрос к API, когда он будет доступен
        // const response = await api.get('/api/volunteers')
        // setVolunteers(response.data)
        
        // Пока используем моковые данные
        setVolunteers(MOCK_VOLUNTEERS)
      } catch (err) {
        setError(err.message)
        // Если API недоступно, используем моковые данные
        setVolunteers(MOCK_VOLUNTEERS)
      } finally {
        setLoading(false)
      }
    }
    
    loadVolunteers()
  }, [volunteers.length, setVolunteers])

  const handleShowProfile = (volunteer) => {
    setSelectedVolunteer(volunteer)
  }

  const handleShowContacts = () => {
    setShowContactInfo(true)
  }

  const handleCloseContactInfo = () => {
    setShowContactInfo(false)
  }

  return (
    <div className="flex min-h-screen bg-slate-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-8">Подбор волонтёров</h1>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="ml-3 text-slate-600">Загружаем волонтёров...</span>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">Не удалось загрузить список волонтёров: {error}</p>
          </div>
        ) : volunteers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
              <User size={28} className="text-slate-400" />
            </div>
            <p className="text-slate-500 text-base font-medium text-center max-w-xs">
              Функциональность подбора волонтёров находится в разработке.
              <br />
              Скоро здесь появится список волонтёров, подходящих для ваших задач.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {volunteers.map((volunteer) => (
              <VolunteerCard
                key={volunteer.id}
                volunteer={volunteer}
                onShowProfile={() => handleShowProfile(volunteer)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Модальное окно профиля волонтёра */}
      <Dialog open={!!selectedVolunteer} onOpenChange={(open) => !open && setSelectedVolunteer(null)}>
        <DialogContent title="Профиль пользователя">
          {selectedVolunteer && (
            <VolunteerProfileDetails
              volunteer={selectedVolunteer}
              onShowContacts={handleShowContacts}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Модальное окно контактной информации */}
      <Dialog open={showContactInfo} onOpenChange={(open) => !open && handleCloseContactInfo()}>
        <DialogContent title="Контактная информация" className="max-w-md">
          {selectedVolunteer && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Phone size={18} className="text-slate-500" />
                <div>
                  <p className="text-sm text-slate-400">Телефон</p>
                  <p className="text-base font-medium text-slate-900">{selectedVolunteer.contact.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-slate-500" />
                <div>
                  <p className="text-sm text-slate-400">Email</p>
                  <p className="text-base font-medium text-slate-900">{selectedVolunteer.contact.email}</p>
                </div>
              </div>
              <button
                onClick={handleCloseContactInfo}
                className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium py-2.5 rounded-lg transition-colors mt-4"
              >
                Закрыть
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function VolunteerCard({ volunteer, onShowProfile }) {
  const initials = volunteer.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-4">
      {/* Аватар и имя */}
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12 bg-gradient-to-br from-violet-500 to-blue-600">
          <AvatarFallback className="text-white">
            <User size={20} />
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-semibold text-slate-900 text-sm">{volunteer.name}</h3>
          <StarRating value={volunteer.rating} />
        </div>
      </div>

      {/* Навыки */}
      <div>
        <p className="text-xs text-slate-500 mb-2">Навыки:</p>
        <div className="flex flex-wrap gap-1.5">
          {volunteer.skills.map((skill, idx) => (
            <Badge key={idx} className="bg-green-50 text-green-700 border-green-200">
              {skill}
            </Badge>
          ))}
        </div>
      </div>

      {/* Кнопка */}
      <button
        onClick={onShowProfile}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors mt-auto"
      >
        Посмотреть профиль
      </button>
    </div>
  )
}

function VolunteerProfileDetails({ volunteer, onShowContacts }) {
  const initials = volunteer.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="space-y-6">
      {/* Аватар и имя */}
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16 bg-gradient-to-br from-violet-500 to-blue-600">
          <AvatarFallback className="text-white text-lg">
            <User size={24} />
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="text-xl font-bold text-slate-900">{volunteer.name}</h3>
          <StarRating value={volunteer.rating} />
        </div>
      </div>

      {/* Навыки */}
      <div>
        <p className="text-sm font-medium text-slate-900 mb-2">Навыки</p>
        <div className="flex flex-wrap gap-2">
          {volunteer.skills.map((skill, idx) => (
            <Badge key={idx} className="bg-green-50 text-green-700 border-green-200">
              {skill}
            </Badge>
          ))}
        </div>
      </div>

      {/* О себе */}
      <div>
        <p className="text-sm font-medium text-slate-900 mb-2">О себе</p>
        <p className="text-sm text-slate-600 leading-relaxed">{volunteer.about}</p>
      </div>

      {/* Кнопка показа контактов */}
      <button
        onClick={onShowContacts}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
      >
        Показать контакты
      </button>
    </div>
  )
}

function StarRating({ value }) {
  const fullStars = Math.floor(value)
  const hasHalfStar = value % 1 >= 0.5
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)

  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[...Array(fullStars)].map((_, i) => (
          <svg key={`full-${i}`} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
        {hasHalfStar && (
          <svg className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
            <defs>
              <linearGradient id="half">
                <stop offset="50%" stopColor="currentColor" />
                <stop offset="50%" stopColor="#D1D5DB" />
              </linearGradient>
            </defs>
            <path fill="url(#half)" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <svg key={`empty-${i}`} className="w-4 h-4 text-slate-300 fill-current" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <span className="text-sm font-medium text-slate-700 ml-1">{value.toFixed(1)}</span>
    </div>
  )
}