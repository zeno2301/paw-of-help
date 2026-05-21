import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../App'
import api from '../api/client'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { Checkbox } from '../components/ui/Checkbox'

const TABS = [
  { label: 'Волонтёр', value: 'VOLUNTEER' },
  { label: 'Владелец', value: 'PET_OWNER' },
  { label: 'Приют', value: 'SHELTER_STAFF' },
]

const FALLBACK_SKILLS = [
  { id: 1, name: 'Выгул собак' },
  { id: 2, name: 'Уход за кошками' },
  { id: 3, name: 'Ветеринарная помощь' },
  { id: 4, name: 'Транспортировка' },
]

const ANIMAL_PREFS = [
  { label: 'Кошки', key: 'worksWithCats' },
  { label: 'Собаки', key: 'worksWithDogs' },
]

export default function RegisterPage() {
  const { register } = useAuth()
  const { updateCurrentUser } = useApp()

  const [role, setRole] = useState('VOLUNTEER')
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    phone: '', petName: '', petType: '', organizationName: '', description: '',
  })
  const [skills, setSkills] = useState([])
  const [selectedSkills, setSelectedSkills] = useState([])
  const [animalPrefs, setAnimalPrefs] = useState({ worksWithCats: false, worksWithDogs: false })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [skillsLoaded, setSkillsLoaded] = useState(false)

  useEffect(() => {
    api.get('/skills')
      .then((r) => {
        if (r.data.length > 0) {
          setSkills(r.data)
          setSkillsLoaded(true)
        } else {
          setSkills(FALLBACK_SKILLS)
          setSkillsLoaded(false)
        }
      })
      .catch(() => {
        setSkills(FALLBACK_SKILLS)
        setSkillsLoaded(false)
      })
  }, [])

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const toggleSkill = (id) =>
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) {
      setError('Пароли не совпадают')
      return
    }
    setLoading(true)
    try {
      const fullName = role === 'SHELTER_STAFF'
        ? form.organizationName
        : form.fullName || 'Пользователь'

      // Подготавливаем данные для обновления профиля
      const extraData = {}
      
      if (role === 'VOLUNTEER') {
        // Отправляем skillIds только если навыки были загружены с сервера
        // и выбраны реальные ID (не fallback)
        const skillIdsToSend = skillsLoaded 
          ? selectedSkills.filter((id) => typeof id === 'number')
          : [] // Не отправляем skillIds если используем fallback
        
        // Отправляем preferences только если есть хотя бы одно true значение
        const hasPreferences = animalPrefs.worksWithCats || animalPrefs.worksWithDogs
        const preferencesToSend = hasPreferences ? { ...animalPrefs } : {}
        
        // Добавляем только если есть что отправлять
        if (skillIdsToSend.length > 0) {
          extraData.skillIds = skillIdsToSend
        }
        if (hasPreferences) {
          extraData.preferences = preferencesToSend
        }
      }
      
      if (role === 'SHELTER_STAFF') {
        extraData.organizationName = form.organizationName
        extraData.description = form.description
        extraData.phone = form.phone
      }

      const registrationData = await register(form.email, form.password, fullName, role, extraData)

      // Обновляем данные текущего пользователя в глобальном состоянии
      if (role === 'VOLUNTEER') {
        // Преобразуем ID навыков в названия навыков
        const volunteerSkills = selectedSkills
          .map(id => skills.find(s => s.id === id)?.name)
          .filter(Boolean)

        const volunteerData = {
          id: registrationData.userId,
          name: form.fullName || 'Волонтёр',
          email: form.email,
          phone: form.phone || '',
          skills: volunteerSkills,
          about: '', // Поле "О себе" не заполняется при регистрации
          rating: 0, // Рейтинг по умолчанию
        }
        updateCurrentUser(volunteerData)
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка регистрации')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-10 antialiased" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">

        <h2 className="text-2xl font-bold tracking-tight text-slate-900 text-center mb-5">
          Регистрация
        </h2>

        {/* Табы */}
        <div className="flex bg-[#F4F4F5] rounded-xl p-1.5 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setRole(tab.value)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-150 ${
                role === tab.value
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'bg-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <Field label="Email">
            <Input type="email" required value={form.email} onChange={set('email')} />
          </Field>

          <Field label="Пароль">
            <Input type="password" required minLength={8} value={form.password} onChange={set('password')} />
          </Field>

          <Field label="Подтверждение пароля">
            <Input type="password" required value={form.confirmPassword} onChange={set('confirmPassword')} />
          </Field>

          {/* VOLUNTEER */}
          {role === 'VOLUNTEER' && (
            <div className="space-y-4 pt-1">
              <Field label="Имя">
                <Input type="text" required value={form.fullName} onChange={set('fullName')} />
              </Field>
              <Field label="Телефон">
                <Input type="tel" required value={form.phone} onChange={set('phone')} placeholder="+7 999 000 00 00" />
              </Field>
              <div className="space-y-2.5">
                <p className="text-sm font-medium text-slate-900">Навыки</p>
                {skills.map((skill) => (
                  <CheckItem
                    key={skill.id}
                    id={`skill-${skill.id}`}
                    label={skill.name}
                    checked={selectedSkills.includes(skill.id)}
                    onCheckedChange={() => toggleSkill(skill.id)}
                  />
                ))}
              </div>
              <div className="space-y-2.5">
                <p className="text-sm font-medium text-slate-900">Тип животных</p>
                {ANIMAL_PREFS.map((a) => (
                  <CheckItem
                    key={a.key}
                    id={`pref-${a.key}`}
                    label={a.label}
                    checked={animalPrefs[a.key]}
                    onCheckedChange={() =>
                      setAnimalPrefs((prev) => ({ ...prev, [a.key]: !prev[a.key] }))
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {/* PET_OWNER */}
          {role === 'PET_OWNER' && (
            <div className="space-y-4 pt-1">
              <Field label="Имя">
                <Input type="text" required value={form.fullName} onChange={set('fullName')} />
              </Field>
              <Field label="Контакт">
                <Input type="text" required value={form.phone} onChange={set('phone')} placeholder="+7 999 000 00 00" />
              </Field>
              <Field label="Имя питомца">
                <Input type="text" required value={form.petName} onChange={set('petName')} />
              </Field>
              <Field label="Тип питомца">
                <Select
                  value={form.petType}
                  onValueChange={(val) => setForm((prev) => ({ ...prev, petType: val }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите тип" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DOG">Собака</SelectItem>
                    <SelectItem value="CAT">Кошка</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          )}

          {/* SHELTER_STAFF */}
          {role === 'SHELTER_STAFF' && (
            <div className="space-y-4 pt-1">
              <Field label="Название организации">
                <Input type="text" required value={form.organizationName} onChange={set('organizationName')} />
              </Field>
              <Field label="Описание">
                <Textarea
                  required
                  value={form.description}
                  onChange={set('description')}
                  placeholder="Расскажите о вашей организации..."
                />
              </Field>
            </div>
          )}

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#00A84E] hover:bg-[#009944] text-white font-semibold text-base py-3 rounded-xl transition-colors disabled:opacity-50 text-center"
          >
            {loading ? 'Регистрируем...' : 'Зарегистрироваться'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-5">
          Уже есть аккаунт?{' '}
          <Link to="/login" className="text-blue-600 font-medium hover:underline">
            Войти
          </Link>
        </p>
      </div>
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

function Input(props) {
  return (
    <input
      {...props}
      className="h-11 border-2 border-slate-400 rounded-xl px-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 w-full transition"
    />
  )
}

function CheckItem({ id, label, checked, onCheckedChange }) {
  return (
    <div className="flex items-center space-x-3">
      <Checkbox id={id} checked={checked} onCheckedChange={onCheckedChange} />
      <label htmlFor={id} className="text-sm text-slate-700 cursor-pointer leading-none">
        {label}
      </label>
    </div>
  )
}