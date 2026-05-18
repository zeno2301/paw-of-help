import { useState } from 'react'
import { Star, Phone, Mail, User } from 'lucide-react'
import { Avatar, AvatarFallback } from './ui/Avatar'
import { Badge } from './ui/Badge'
import { Dialog, DialogContent } from './ui/Dialog'

const MOCK_VOLUNTEER = {
  id: 1,
  name: 'Анна Петрова',
  rating: 4.8,
  skills: ['Выгул собак', 'Уход за кошками', 'Транспортировка'],
  description: 'Опытный волонтёр с 3-летним стажем. Люблю животных и готова помочь в любое время.',
  phone: '+7 (999) 123-45-67',
  email: 'anna.petova@example.com',
}

export default function VolunteerProfile({ volunteer = MOCK_VOLUNTEER, onClose }) {
  const [showContacts, setShowContacts] = useState(false)

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6">
        {/* Заголовок и рейтинг */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarFallback>
                <User size={24} />
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-bold text-slate-900">{volunteer.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={i < Math.floor(volunteer.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300'}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-slate-700">{volunteer.rating.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Навыки */}
        <div>
          <p className="text-sm font-medium text-slate-900 mb-2">Навыки</p>
          <div className="flex flex-wrap gap-2">
            {volunteer.skills.map((skill, idx) => (
              <Badge key={idx} className="bg-emerald-50 text-emerald-600 border-emerald-100">
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        {/* О себе */}
        <div>
          <p className="text-sm font-medium text-slate-900 mb-2">О себе</p>
          <p className="text-sm text-slate-700 leading-relaxed">{volunteer.description}</p>
        </div>

        {/* Кнопка показа контактов */}
        <button
          onClick={() => setShowContacts(true)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors"
        >
          Показать контакты
        </button>
      </div>

      {/* Модальное окно контактов */}
      <Dialog open={showContacts} onOpenChange={setShowContacts}>
        <DialogContent title="Контактная информация">
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <Phone size={18} className="text-slate-500 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Телефон</p>
                <p className="text-sm font-medium text-slate-900">{volunteer.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <Mail size={18} className="text-slate-500 shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="text-sm font-medium text-slate-900">{volunteer.email}</p>
              </div>
            </div>
            <button
              onClick={() => setShowContacts(false)}
              className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium py-2.5 rounded-lg transition-colors"
            >
              Закрыть
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
