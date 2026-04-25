import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { Badge } from '../components/ui/Badge'
import api from '../api/client'
import { Calendar, X } from 'lucide-react'

const STATUS_CONFIG = {
  PENDING:  { label: 'В ожидании', cls: 'bg-yellow-100 text-yellow-800' },
  ACCEPTED: { label: 'Одобрено',   cls: 'bg-green-100 text-green-800' },
  REJECTED: { label: 'Отклонено',  cls: 'bg-red-100 text-red-800' },
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/me/applications')
      .then((r) => setApplications(r.data))
      .catch(() => setApplications([]))
      .finally(() => setLoading(false))
  }, [])

  const handleWithdraw = async (id) => {
    try {
      await api.delete(`/me/applications/${id}`)
      setApplications((prev) => prev.filter((a) => a.id !== id))
    } catch (err) {
      alert(err.response?.data?.error || 'Не удалось отменить отклик')
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />
      <main className="flex-1 px-8 py-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-8">Мои отклики</h1>

        {loading ? (
          <p className="text-slate-400 text-sm">Загружаем отклики...</p>
        ) : applications.length === 0 ? (
          <EmptyState onNavigate={() => navigate('/tasks')} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {applications.map((app) => (
              <ApplicationCard
                key={app.id}
                app={app}
                onWithdraw={() => handleWithdraw(app.id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function ApplicationCard({ app, onWithdraw }) {
  const status = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.PENDING
  const formattedDate = new Date(app.createdAt).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'short', year: 'numeric',
  })

  return (
    <div className="flex flex-col bg-white border border-slate-100 rounded-xl shadow-sm p-5 gap-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-900 text-sm leading-snug flex-1">{app.taskTitle}</h3>
        <Badge className={`${status.cls} shrink-0`}>{status.label}</Badge>
      </div>

      {app.message && (
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 italic">«{app.message}»</p>
      )}

      <div className="flex items-center gap-1.5 text-xs text-slate-400">
        <Calendar size={13} />
        Отклик отправлен {formattedDate}
      </div>

      <div className="flex flex-col gap-2 mt-auto pt-1">
        {app.status === 'ACCEPTED' && (
          <div className="w-full text-center text-sm font-medium py-2.5 rounded-lg bg-green-50 text-green-700">
            Вы выбраны исполнителем
          </div>
        )}
        {app.status === 'PENDING' && (
          <button
            onClick={onWithdraw}
            className="w-full flex items-center justify-center gap-2 border border-red-200 text-red-500 hover:bg-red-50 text-sm font-medium py-2.5 rounded-lg transition-colors"
          >
            <X size={15} />
            Отменить отклик
          </button>
        )}
        {app.status === 'REJECTED' && (
          <button disabled className="w-full text-slate-400 text-sm font-medium py-2.5 rounded-lg bg-slate-50 cursor-not-allowed">
            Отклонено автором
          </button>
        )}
      </div>
    </div>
  )
}

function EmptyState({ onNavigate }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
        <X size={28} className="text-slate-400" />
      </div>
      <p className="text-slate-500 text-base font-medium">
        Вы ещё не откликнулись ни на одну задачу
      </p>
      <button
        onClick={onNavigate}
        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
      >
        Перейти к задачам
      </button>
    </div>
  )
}
