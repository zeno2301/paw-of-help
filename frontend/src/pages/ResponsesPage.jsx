import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import { Badge } from '../components/ui/Badge'
import { Dialog, DialogContent } from '../components/ui/Dialog'
import { Avatar, AvatarFallback } from '../components/ui/Avatar'
import { User, Phone, Mail, Bell, CheckCircle, XCircle, Calendar, PawPrint } from 'lucide-react'
import { useApp } from '../App'
import { useAuth } from '../context/AuthContext'

export default function ResponsesPage() {
  const { user } = useAuth()
  const { responses, tasks, updateResponseStatus } = useApp()
  const [selectedVolunteer, setSelectedVolunteer] = useState(null)
  const [showContactInfo, setShowContactInfo] = useState(false)

  // Фильтруем отклики: показываем только те, которые адресованы текущему владельцу/приюту
  const myResponses = responses.filter(response => 
    response.taskCreatorId === user?.id || response.taskCreatorId === 'unknown' || response.taskCreatorId === null
  )

  // Объединяем данные: для каждого отклика находим задачу, данные волонтёра берём из самого отклика
  const enrichedResponses = myResponses.map(response => {
    const task = tasks.find(t => t.id === response.taskId)
    return {
      ...response,
      task,
    }
  }).filter(r => r.task) // отфильтровываем отклики с отсутствующими задачами

  const handleShowProfile = (response) => {
    // Создаём объект волонтёра из данных отклика
    const volunteerData = {
      name: response.volunteerName,
      phone: response.volunteerPhone,
      email: response.volunteerEmail,
      skills: response.volunteerSkills || [],
      about: response.volunteerAbout || '',
      rating: response.volunteerRating || 0,
    }
    setSelectedVolunteer(volunteerData)
  }

  const handleShowContacts = () => {
    setShowContactInfo(true)
  }

  const handleCloseContactInfo = () => {
    setShowContactInfo(false)
  }

  const handleAccept = (responseId) => {
    updateResponseStatus(responseId, 'accepted')
  }

  const handleDecline = (responseId) => {
    updateResponseStatus(responseId, 'declined')
  }

  // Группируем отклики по статусу для удобства отображения
  const pendingResponses = enrichedResponses.filter(r => r.status === 'pending')
  const acceptedResponses = enrichedResponses.filter(r => r.status === 'accepted')
  const declinedResponses = enrichedResponses.filter(r => r.status === 'declined')

  return (
    <div className="flex min-h-screen bg-slate-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
            <Bell size={24} className="text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Отклики на задачи</h1>
            <p className="text-slate-500 text-base">
              Здесь отображаются отклики волонтёров на ваши задачи. Вы можете принять или отклонить отклик.
            </p>
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Ожидают решения</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{pendingResponses.length}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                <Bell size={20} className="text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Принятые</p>
                <p className="text-3xl font-bold text-emerald-600 mt-2">{acceptedResponses.length}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center">
                <CheckCircle size={20} className="text-emerald-600" />
              </div>
            </div>
          </div>
          <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Отклонённые</p>
                <p className="text-3xl font-bold text-red-600 mt-2">{declinedResponses.length}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
                <XCircle size={20} className="text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Список откликов */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900">Ожидающие решения ({pendingResponses.length})</h2>
          {pendingResponses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                <Bell size={28} className="text-slate-400" />
              </div>
              <p className="text-slate-500 text-base font-medium text-center max-w-xs">
                Пока нет откликов, ожидающих решения.
                <br />
                Как только волонтёр откликнется на вашу задачу, он появится здесь.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {pendingResponses.map((response) => (
                <ResponseCard
                  key={response.id}
                  response={response}
                  onShowProfile={() => handleShowProfile(response)}
                  onAccept={() => handleAccept(response.id)}
                  onDecline={() => handleDecline(response.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Принятые отклики (свёрнутый раздел) */}
        {acceptedResponses.length > 0 && (
          <div className="space-y-6 mt-12">
            <h2 className="text-xl font-bold text-slate-900">Принятые ({acceptedResponses.length})</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {acceptedResponses.slice(0, 4).map((response) => (
                <ResponseCard
                  key={response.id}
                  response={response}
                  onShowProfile={() => handleShowProfile(response)}
                  showActions={false}
                />
              ))}
            </div>
          </div>
        )}

        {/* Отклонённые отклики (свёрнутый раздел) */}
        {declinedResponses.length > 0 && (
          <div className="space-y-6 mt-12">
            <h2 className="text-xl font-bold text-slate-900">Отклонённые ({declinedResponses.length})</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {declinedResponses.slice(0, 4).map((response) => (
                <ResponseCard
                  key={response.id}
                  response={response}
                  onShowProfile={() => handleShowProfile(response)}
                  showActions={false}
                />
              ))}
            </div>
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
                  <p className="text-base font-medium text-slate-900">{selectedVolunteer.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-slate-500" />
                <div>
                  <p className="text-sm text-slate-400">Email</p>
                  <p className="text-base font-medium text-slate-900">{selectedVolunteer.email}</p>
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

function ResponseCard({ response, onShowProfile, onAccept, onDecline, showActions = true }) {
  const { task } = response

  const formattedDate = task?.scheduledStart
    ? new Date(task.scheduledStart).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
    : 'Дата не указана'

  const animalDisplay = task?.animalType
    ? task.animalType === 'DOG' ? 'Собака' : task.animalType === 'CAT' ? 'Кошка' : 'Другое'
    : null

  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-4">
      {/* Заголовок задачи */}
      <div>
        <Badge className="bg-blue-50 text-blue-600 mb-2">
          {task?.taskType === 'CARE' ? 'Уход' :
           task?.taskType === 'TRANSPORT' ? 'Транспортировка' :
           task?.taskType === 'FOSTER' ? 'Передержка' :
           task?.taskType === 'MEDICAL' ? 'Ветеринарная помощь' :
           task?.taskType === 'PHOTO' ? 'Фото' : task?.taskType || 'Задача'}
        </Badge>
        <h3 className="font-semibold text-slate-900 text-base leading-snug">{task?.title || 'Задача'}</h3>
        {task?.description && (
          <p className="text-slate-500 text-sm leading-relaxed line-clamp-2 mt-2">{task.description}</p>
        )}
      </div>

      {/* Информация о задаче */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        {animalDisplay && (
          <span className="flex items-center gap-1">
            <PawPrint size={13} />
            {animalDisplay}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Calendar size={13} />
          {formattedDate}
        </span>
      </div>

      {/* Информация о волонтёре */}
      <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
        <Avatar className="h-10 w-10 bg-gradient-to-br from-violet-500 to-blue-600">
          <AvatarFallback className="text-white text-sm">
            <User size={16} />
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h4 className="font-medium text-slate-900 text-sm">{response.volunteerName}</h4>
          <p className="text-slate-500 text-xs">Навыки: {response.volunteerSkills?.length || 0}</p>
        </div>
        <button
          onClick={onShowProfile}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium underline"
        >
          Посмотреть профиль
        </button>
      </div>

      {/* Действия (только для ожидающих откликов) */}
      {showActions && response.status === 'pending' && (
        <div className="flex gap-3 pt-3 border-t border-slate-100">
          <button
            onClick={onAccept}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
          >
            Принять
          </button>
          <button
            onClick={onDecline}
            className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold py-2.5 rounded-lg transition-colors"
          >
            Отклонить
          </button>
        </div>
      )}

      {/* Статус (для принятых/отклонённых) */}
      {!showActions && (
        <div className={`pt-3 border-t border-slate-100 ${response.status === 'accepted' ? 'text-emerald-600' : 'text-red-600'}`}>
          <div className="flex items-center gap-2">
            {response.status === 'accepted' ? (
              <>
                <CheckCircle size={16} />
                <span className="text-sm font-medium">Принято</span>
              </>
            ) : (
              <>
                <XCircle size={16} />
                <span className="text-sm font-medium">Отклонено</span>
              </>
            )}
          </div>
        </div>
      )}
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
          <StarRating value={volunteer.rating || 0} />
        </div>
      </div>

      {/* Навыки */}
      {volunteer.skills && volunteer.skills.length > 0 && (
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
      )}

      {/* О себе */}
      {volunteer.about && (
        <div>
          <p className="text-sm font-medium text-slate-900 mb-2">О себе</p>
          <p className="text-sm text-slate-600 leading-relaxed">{volunteer.about}</p>
        </div>
      )}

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