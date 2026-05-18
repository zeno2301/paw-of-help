import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import Sidebar from '../components/Sidebar'
import StarRating from '../components/StarRating'
import { Checkbox } from '../components/ui/Checkbox'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'

const ANIMAL_PREFS = [
  { label: 'Кошки', key: 'worksWithCats' },
  { label: 'Собаки', key: 'worksWithDogs' },
]

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [allSkills, setAllSkills] = useState([])
  const [selectedSkills, setSelectedSkills] = useState([])
  const [animalPrefs, setAnimalPrefs] = useState({ worksWithCats: false, worksWithDogs: false })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    Promise.all([api.get('/me'), api.get('/skills')])
      .then(([meRes, skillsRes]) => {
        const p = meRes.data
        setProfile(p)
        reset({ fullName: p.fullName, email: p.email, phone: p.phone || '' })
        setAllSkills(skillsRes.data)
        setSelectedSkills(p.skills?.map((s) => s.id) ?? [])
        setAnimalPrefs({
          worksWithCats: p.preferences?.worksWithCats ?? false,
          worksWithDogs: p.preferences?.worksWithDogs ?? false,
        })
      })
      .catch(() => {})
  }, [reset])

  const toggleSkill = (id) =>
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )

  const onSubmit = async (data) => {
    setSaving(true)
    setSaved(false)
    setSaveError('')
    try {
      let payload
      if (user?.role === 'PET_OWNER') {
        // Для владельца только основные поля
        payload = {
          fullName: data.fullName,
          phone: data.phone,
        }
      } else {
        // Для волонтёра и приюта полный набор
        payload = {
          fullName: data.fullName,
          preferences: animalPrefs,
          skillIds: selectedSkills,
          phone: data.phone,
        }
      }
      const res = await api.patch('/me', payload)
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
      updateUser({ fullName: data.fullName })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setSaveError(err.response?.data?.error || 'Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  const isOwner = user?.role === 'PET_OWNER'

  return (
    <div className="flex min-h-screen bg-slate-50 antialiased" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8 flex flex-col items-center">
        <div className="w-full max-w-lg">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-center mb-6">
            Редактирование профиля
          </h1>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

              {/* Email */}
              <Field label="Email">
                <input
                  type="email"
                  readOnly
                  className="h-11 border-2 border-slate-200 rounded-lg px-4 text-sm text-slate-400 bg-slate-50 w-full outline-none cursor-not-allowed"
                  {...register('email')}
                />
              </Field>

              {/* Имя */}
              <Field label="Имя">
                <input
                  type="text"
                  className="h-11 border-2 border-slate-300 rounded-lg px-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 w-full transition"
                  {...register('fullName', { required: true })}
                />
              </Field>

              {/* Контактный телефон */}
              <Field label="Контактный телефон">
                <input
                  type="tel"
                  placeholder="+7 (999) 123-45-67"
                  className="h-11 border-2 border-slate-300 rounded-lg px-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 w-full transition"
                  {...register('phone')}
                />
              </Field>

              {/* Рейтинг (только если есть) */}
              {profile?.rating != null && (
                <Field label="Рейтинг">
                  <StarRating value={profile.rating} />
                </Field>
              )}

              {/* Навыки (только для не-владельцев) */}
              {!isOwner && (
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

              {/* Тип животных (только для не-владельцев) */}
              {!isOwner && (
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

              {saveError && <p className="text-red-500 text-sm text-center">{saveError}</p>}

              <button
                type="submit"
                disabled={saving}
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
      <label className="text-sm font-medium text-slate-900">{label}</label>
      {children}
    </div>
  )
}
