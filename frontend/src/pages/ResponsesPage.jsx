import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import { Badge } from '../components/ui/Badge'
import { Dialog, DialogContent } from '../components/ui/Dialog'
import { Avatar, AvatarFallback } from '../components/ui/Avatar'
import { User, Phone, Mail, Bell, CheckCircle, XCircle, Calendar, PawPrint, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../App'
import { getCreatedTaskApplications, updateApplicationStatus, deleteApplication } from '../api/task'
import { getUserProfile } from '../api/user'

// Вспомогательная функция для нормализации статуса (регистронезависимая)
const normalizeStatus = (status) => {
  if (!status) return ''
  return String(status).toUpperCase().trim()
}

// Функция для получения статуса заявки из любого возможного поля
const getApplicationStatus = (app) => {
  if (!app) return '';
  const rawStatus = app.status || app.applicationStatus || app.state || '';
  return String(rawStatus).toUpperCase().trim();
};

// Функция для извлечения данных волонтёра из заявки (улучшенная версия)
const getVolunteerData = (app) => {
  if (!app) return null;

  // Попытка 1: данные на верхнем уровне (если бэкенд их положил)
  const name = 
    app.volunteerName || 
    app.volunteer?.fullName || 
    app.volunteer?.name || 
    app.user?.fullName ||
    app.user?.name ||
    app.userName ||
    'Волонтёр';

  const phone = 
    app.volunteerPhone || 
    app.volunteer?.phone || 
    app.user?.phone ||
    app.userPhone ||
    '';

  const email = 
    app.volunteerEmail || 
    app.volunteer?.email || 
    app.user?.email ||
    app.userEmail ||
    '';

  // Сохраняем оригинальные поля volunteerPhone и volunteerEmail для прямого доступа
  const volunteerPhone = phone;
  const volunteerEmail = email;

  // Если есть volunteerId, но нет данных, можно было бы сделать запрос к API,
  // но пока просто возвращаем то, что есть
  const volunteerId = app.volunteerId || app.volunteer?.id || app.user?.id;

  return {
    id: volunteerId,
    name,
    phone,
    email,
    volunteerPhone,
    volunteerEmail,
    skills: app.volunteer?.skills || app.user?.skills || app.skills || [],
    about: app.volunteer?.about || app.user?.about || app.about || '',
    rating: app.volunteer?.rating || app.user?.rating || app.rating || 0,
  };
};

export default function ResponsesPage() {
  const { user } = useAuth()
  const { updateResponseStatus } = useApp()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedVolunteer, setSelectedVolunteer] = useState(null)
  const [showContactInfo, setShowContactInfo] = useState(false)
  const [loadingProfile, setLoadingProfile] = useState(false)

  useEffect(() => {
    loadApplications()
  }, [])

  const loadApplications = async () => {
    setLoading(true)
    try {
      const data = await getCreatedTaskApplications()
      console.log('Applications data from API:', data)
      console.log('Data type:', typeof data)
      console.log('Is array?', Array.isArray(data))
      if (Array.isArray(data)) {
        setApplications(data)
        console.log('Applications count:', data.length)
        if (data.length > 0) {
          console.log('First application:', data[0])
          console.log('Status of first:', data[0].status)
          console.log('Normalized status:', normalizeStatus(data[0].status))
          console.log('Volunteer data in first app:', getVolunteerData(data[0]))
          console.log('Volunteer ID:', data[0].volunteerId)
          console.log('Volunteer object:', data[0].volunteer)
        }
      } else {
        console.error('Expected array but got:', data)
        setApplications([])
      }
    } catch (err) {
      console.error('Failed to load applications:', err)
      setApplications([])
    } finally {
      setLoading(false)
    }
  }

  const handleShowProfile = async (application) => {
    const volunteerData = getVolunteerData(application)
    const volunteerId = volunteerData?.id
    
    // Если есть ID волонтёра, пробуем загрузить полный профиль
    if (volunteerId) {
      setLoadingProfile(true)
      try {
        const profile = await getUserProfile(volunteerId)
        console.log('Loaded volunteer profile:', profile)
        
        // Преобразуем ответ API в формат, ожидаемый компонентом
        const fullVolunteerData = {
          id: profile.id,
          name: profile.fullName || volunteerData.name,
          phone: profile.phone || volunteerData.phone,
          email: profile.email || volunteerData.email,
          volunteerPhone: profile.phone || volunteerData.volunteerPhone || volunteerData.phone,
          volunteerEmail: profile.email || volunteerData.volunteerEmail || volunteerData.email,
          skills: profile.skills?.map(s => s.name) || volunteerData.skills,
          about: '', // API не возвращает поле about
          rating: profile.rating || volunteerData.rating,
        }
        setSelectedVolunteer(fullVolunteerData)
      } catch (err) {
        console.error('Failed to load volunteer profile:', err)
        // Если не удалось загрузить профиль, используем данные из заявки
        setSelectedVolunteer(volunteerData || {
          name: 'Волонтёр',
          phone: '',
          email: '',
          volunteerPhone: '',
          volunteerEmail: '',
          skills: [],
          about: '',
          rating: 0,
        })
      } finally {
        setLoadingProfile(false)
      }
    } else {
      // Если нет ID, используем данные из заявки
      setSelectedVolunteer(volunteerData || {
        name: 'Волонтёр',
        phone: '',
        email: '',
        volunteerPhone: '',
        volunteerEmail: '',
        skills: [],
        about: '',
        rating: 0,
      })
    }
  }

  const handleShowContacts = () => {
    setShowContactInfo(true)
  }

  const handleCloseContactInfo = () => {
    setShowContactInfo(false)
  }

  const handleAccept = async (applicationId) => {
    try {
      await updateApplicationStatus(applicationId, 'ACCEPTED')
      // Обновляем локальное состояние
      setApplications(prev => prev.map(app => 
        app.id === applicationId ? { ...app, status: 'ACCEPTED' } : app
      ))
      // Обновляем глобальное состояние
      updateResponseStatus(applicationId, 'ACCEPTED')
    } catch (err) {
      console.error('Failed to accept application:', err)
      alert(err.response?.data?.error || 'Не удалось принять отклик')
    }
  }

  const handleDecline = async (applicationId) => {
    try {
      await updateApplicationStatus(applicationId, 'REJECTED')
      setApplications(prev => prev.map(app => 
        app.id === applicationId ? { ...app, status: 'REJECTED' } : app
      ))
      // Обновляем глобальное состояние
      updateResponseStatus(applicationId, 'REJECTED')
    } catch (err) {
      console.error('Failed to decline application:', err)
      alert(err.response?.data?.error || 'Не удалось отклонить отклик')
    }
  }

  const handleDelete = async (applicationId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот отклик? Это действие нельзя отменить.')) {
      return
    }
    
    try {
      await deleteApplication(applicationId)
      // Удаляем из локального состояния
      setApplications(prev => prev.filter(app => app.id !== applicationId))
      // Можно также обновить глобальное состояние, если нужно
    } catch (err) {
      console.error('Failed to delete application:', err)
      alert(err.response?.data?.error || 'Не удалось удалить отклик')
    }
  }

  // Группируем отклики по статусу (полностью регистронезависимая проверка)
  const pendingApplications = applications.filter(app => {
    if (!app) return false
    const currentStatus = getApplicationStatus(app)
    return currentStatus === 'PENDING' || currentStatus === 'PENDING_APPROVAL'
  })
  
  const acceptedApplications = applications.filter(app => {
    if (!app) return false
    const currentStatus = getApplicationStatus(app)
    return currentStatus === 'ACCEPTED'
  })
  
  const rejectedApplications = applications.filter(app => {
    if (!app) return false
    const currentStatus = getApplicationStatus(app)
    return currentStatus === 'REJECTED'
  })

  console.log('Filtered pending:', pendingApplications.length)
  console.log('Filtered accepted:', acceptedApplications.length)
  console.log('Filtered rejected:', rejectedApplications.length)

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
              Здесь отображаются отклики волонтёров на ваши задачи. Вы можете принять, отклонить или удалить отклик.
            </p>
          </div>
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Ожидают решения</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{pendingApplications.length}</p>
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
                <p className="text-3xl font-bold text-emerald-600 mt-2">{acceptedApplications.length}</p>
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
                <p className="text-3xl font-bold text-red-600 mt-2">{rejectedApplications.length}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
                <XCircle size={20} className="text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Список откликов */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900">Ожидающие решения ({pendingApplications.length})</h2>
          {loading ? (
            <div className="text-slate-400 text-sm">Загружаем отклики...</div>
          ) : pendingApplications.length === 0 ? (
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
              {pendingApplications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                  onShowProfile={() => handleShowProfile(application)}
                  onAccept={() => handleAccept(application.id)}
                  onDecline={() => handleDecline(application.id)}
                  onDelete={() => handleDelete(application.id)}
                  showActions={true}
                />
              ))}
            </div>
          )}
        </div>

        {/* Принятые отклики (свёрнутый раздел) */}
        {acceptedApplications.length > 0 && (
          <div className="space-y-6 mt-12">
            <h2 className="text-xl font-bold text-slate-900">Принятые ({acceptedApplications.length})</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {acceptedApplications.slice(0, 4).map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                  onShowProfile={() => handleShowProfile(application)}
                  onDelete={() => handleDelete(application.id)}
                  showActions={false}
                />
              ))}
            </div>
          </div>
        )}

        {/* Отклонённые отклики (свёрнутый раздел) */}
        {rejectedApplications.length > 0 && (
          <div className="space-y-6 mt-12">
            <h2 className="text-xl font-bold text-slate-900">Отклонённые ({rejectedApplications.length})</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {rejectedApplications.slice(0, 4).map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                  onShowProfile={() => handleShowProfile(application)}
                  onDelete={() => handleDelete(application.id)}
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
          {loadingProfile ? (
            <div className="flex justify-center items-center py-8">
              <p className="text-slate-500">Загружаем профиль...</p>
            </div>
          ) : selectedVolunteer ? (
            <VolunteerProfileDetails
              volunteer={selectedVolunteer}
              onShowContacts={handleShowContacts}
            />
          ) : null}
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
                  <p className="text-base font-medium text-slate-900">
                    {selectedVolunteer.volunteerPhone || selectedVolunteer.phone || 'Не указан'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-slate-500" />
                <div>
                  <p className="text-sm text-slate-400">Email</p>
                  <p className="text-base font-medium text-slate-900">
                    {selectedVolunteer.volunteerEmail || selectedVolunteer.email || 'Не указан'}
                  </p>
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

function ApplicationCard({ application, onShowProfile, onAccept, onDecline, onDelete, showActions = true }) {
  const formattedDate = application.createdAt
    ? new Date(application.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
    : 'Дата не указана'

  // Нормализуем статус для единообразия
  const status = getApplicationStatus(application)

  // Получаем данные волонтёра для отображения
  const volunteerData = getVolunteerData(application)
  const displayName = volunteerData?.name || 'Волонтёр'
  const displayEmail = volunteerData?.email || 'Не указан'
  const displayPhone = volunteerData?.phone || ''

  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-4 relative">
      {/* Кнопка удаления в правом верхнем углу */}
      <button
        onClick={onDelete}
        className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        title="Удалить отклик"
      >
        <Trash2 size={16} />
      </button>

      {/* Информация о волонтёре */}
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10 bg-gradient-to-br from-violet-500 to-blue-600">
          <AvatarFallback className="text-white text-sm">
            <User size={16} />
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h4 className="font-medium text-slate-900 text-sm">{displayName}</h4>
          <p className="text-slate-500 text-xs">Email: {displayEmail}</p>
          {displayPhone && (
            <p className="text-slate-500 text-xs">Телефон: {displayPhone}</p>
          )}
          {application.taskTitle && (
            <p className="text-slate-500 text-xs mt-1">Задача: {application.taskTitle}</p>
          )}
          {application.message && (
            <p className="text-slate-500 text-xs mt-1 italic">«{application.message}»</p>
          )}
        </div>
        <button
          onClick={onShowProfile}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium underline"
        >
          Посмотреть профиль
        </button>
      </div>

      {/* Дата отклика */}
      <div className="flex items-center gap-1 text-xs text-slate-400">
        <Calendar size={13} />
        Отклик отправлен {formattedDate}
      </div>

      {/* Действия (только для ожидающих откликов) */}
      {showActions && (status === 'PENDING' || status === 'PENDING_APPROVAL') && (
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
        <div className={`pt-3 border-t border-slate-100 ${status === 'ACCEPTED' ? 'text-emerald-600' : 'text-red-600'}`}>
          <div className="flex items-center gap-2">
            {status === 'ACCEPTED' ? (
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