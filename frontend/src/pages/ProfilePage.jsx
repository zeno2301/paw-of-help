import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import Sidebar from '../components/Sidebar'
import StarRating from '../components/StarRating'
import { Checkbox } from '../components/ui/Checkbox'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../App'

const ANIMAL_PREFS = [
  { label: 'Кошки', key: 'worksWithCats' },
  { label: 'Собаки', key: 'worksWithDogs' },
]

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const { shelterProfile, shelterProfileLoading, shelterProfileError, updateShelterProfile } = useApp()
  const [profile, setProfile] = useState(null)
  const [allSkills, setAllSkills] = useState([])
  const [selectedSkills, setSelectedSkills] = useState([])
  const [animalPrefs, setAnimalPrefs] = useState({ worksWithCats: false, worksWithDogs: false })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')

  const isVolunteer = user?.role === 'VOLUNTEER'
  const isShelter = user?.role === 'SHELTER_STAFF'
  const isPetOwner = user?.role === 'PET_OWNER'

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  useEffect(() => {
    if (isShelter) {
      // Используем глобальное состояние профиля приюта
      reset({
        email: user?.email || '',
        organizationName: shelterProfile?.name || '',
        description: shelterProfile?.description || '',
      })
    } else {
      // Загружаем общий профиль для волонтёров и владельцев через API
      Promise.all([api.get('/me'), api.get('/skills')])
        .then(([meRes, skillsRes]) => {
          const p = meRes.data
          console.log('Loaded user profile:', p)
          setProfile(p)
          reset({ 
            fullName: p.fullName, 
            email: p.email,
            phone: p.phone || ''
          })
          setAllSkills(skillsRes.data)
          setSelectedSkills(p.skills?.map((s) => s.id) ?? [])
          setAnimalPrefs({
            worksWithCats: p.preferences?.worksWithCats ?? false,
            worksWithDogs: p.preferences?.worksWithDogs ?? false,
          })
        })
        .catch(() => {})
    }
  }, [reset, user, isShelter, shelterProfile])

  const toggleSkill = (id) =>
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )

  const onSubmit = async (data) => {
    setSaving(true)
    setSaved(false)
    setSaveError('')
    try {
      if (isShelter) {
        // Сохраняем данные приюта через API
        const updatedProfile = {
          name: data.organizationName,
          description: data.description,
          // email не обновляется через этот endpoint
        }
        await updateShelterProfile(updatedProfile)
        
        // Обновляем имя пользователя в контексте аутентификации
        updateUser({ fullName: data.organizationName })
        
      } else {
        // Сохраняем общий профиль через API
        const payload = {
          fullName: data.fullName,
          phone: data.phone || null,
          preferences: isVolunteer ? animalPrefs : undefined,
          skillIds: isVolunteer ? selectedSkills : undefined,
        }
        const res = await api.patch('/me', payload)
        console.log('Updated user profile:', res.data)
        // Обновляем selectedSkills из ответа бекенда
        if (res.data.skills) {
          setSelectedSkills(res.data.skills.map((s) => s.id))
        }
        if (res.data.preferences) {
          setAnimalPrefs({
            worksWithCats: res.data.preferences.worksWithCats ?? false,
            worksWithDogs: res.data.preferences.worksWithDogs ?? false,
          })
        }
        // Обновляем профиль в состоянии
        setProfile(prev => ({ ...prev, ...res.data }))
        updateUser({ fullName: data.fullName })
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setSaveError(err.response?.data?.error || 'Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8 flex flex-col items-center">
        <div className="w-full max-w-lg">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-center mb-6">
            Редактирование профиля
          </h1>

          {/* Состояние загрузки профиля приюта */}
          {isShelter && shelterProfileLoading && (
            <div className="mb-4 text-slate-500 text-sm">Загружаем профиль приюта...</div>
          )}

          {/* Ошибка загрузки профиля приюта */}
          {isShelter && shelterProfileError && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-700 text-sm">Не удалось загрузить профиль приюта: {shelterProfileError}</p>
            </div>
          )}

          {/* Сообщение об отсутствии приюта */}
          {isShelter && !shelterProfileLoading && !shelterProfile && (
            <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-amber-700 text-sm">У вас ещё нет приюта. Создайте приют в разделе регистрации или обратитесь к администратору.</p>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Email (только чтение для всех ролей) */}
              <Field label="Email">
                <input
                  type="email"
                  readOnly
                  className="h-11 border-2 border-slate-200 rounded-lg px-4 text-sm text-slate-400 bg-slate-50 w-full outline-none cursor-not-allowed"
                  value={isShelter ? (shelterProfile?.email || user?.email || '') : user?.email || ''}
                  {...register('email')}
                />
              </Field>

              {/* Имя (для всех, кроме приюта) */}
              {!isShelter && (
                <Field label="Имя">
                  <input
                    type="text"
                    className="h-11 border-2 border-slate-300 rounded-lg px-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 w-full transition"
                    {...register('fullName', { required: true })}
                  />
                </Field>
              )}

              {/* Телефон (только для волонтёров) */}
              {isVolunteer && (
                <Field label="Телефон">
                  <input
                    type="tel"
                    className="h-11 border-2 border-slate-300 rounded-lg px-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 w-full transition"
                    placeholder="+7 (XXX) XXX-XX-XX"
                    {...register('phone')}
                  />
                  <p className="text-xs text-slate-400 mt-1">
                    Укажите телефон для связи при отклике на задачи
                  </p>
                </Field>
              )}

              {/* Название организации (только для приюта) */}
              {isShelter && (
                <Field label="Название организации">
                  <input
                    type="text"
                    className="h-11 border-2 border-slate-300 rounded-lg px-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 w-full transition"
                    placeholder="Введите название приюта"
                    {...register('organizationName', { required: 'Введите название организации' })}
                  />
                  {errors.organizationName && (
                    <p className="text-red-500 text-xs">{errors.organizationName.message}</p>
                  )}
                </Field>
              )}

              {/* Рейтинг (для волонтёров) */}
              {isVolunteer && profile?.rating != null && (
                <Field label="Рейтинг">
                  <StarRating value={profile.rating} />
                </Field>
              )}

              {/* Навыки (только для волонтёров) */}
              {isVolunteer && (
                <div className="flex flex-col gap-2.5">
                  <span className="text-sm font-medium text-slate-900">Навыки</span>
                  {allSkills.map((skill) => (
                    <div key={skill.id} className="flex items-center space-x-3">
                      <Checkbox
                        id={`skill-${skill.id}`}
                        checked={selectedSkills.includes(skill.id)}
                        onCheckedChange={() => toggleSkill(skill.id)}
                      />
                      <label htmlFor={`skill-${skill.id}`} className="text-sm text-slate-700 cursor-pointer leading-none">
                        {skill.name}
                      </label>
                    </div>
                  ))}
                </div>
              )}

              {/* Тип животных (только для волонтёров) */}
              {isVolunteer && (
                <div className="flex flex-col gap-2.5">
                  <span className="text-sm font-medium text-slate-900">Тип животных</span>
                  {ANIMAL_PREFS.map((a) => (
                    <div key={a.key} className="flex items-center space-x-3">
                      <Checkbox
                        id={`pref-${a.key}`}
                        checked={animalPrefs[a.key]}
                        onCheckedChange={() =>
                          setAnimalPrefs((prev) => ({ ...prev, [a.key]: !prev[a.key] }))
                        }
                      />
                      <label htmlFor={`pref-${a.key}`} className="text-sm text-slate-700 cursor-pointer leading-none">
                        {a.label}
                      </label>
                    </div>
                  ))}
                </div>
              )}

              {/* Описание (только для приюта) */}
              {isShelter && (
                <Field label="Описание">
                  <textarea
                    className="min-h-[120px] border-2 border-slate-300 rounded-lg px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 w-full transition resize-none"
                    placeholder="Расскажите о вашем приюте..."
                    {...register('description')}
                  />
                </Field>
              )}

              {saveError && <p className="text-red-500 text-sm text-center">{saveError}</p>}

              <button
                type="submit"
                disabled={saving || (isShelter && !shelterProfile)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base py-3 rounded-lg transition-colors disabled:opacity-50"
              >
                {saving ? 'Сохраняем...' : saved ? 'Сохранено ✓' : 'Сохранить'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm text-slate-500">{label}</label>
      {children}
    </div>
  )
}