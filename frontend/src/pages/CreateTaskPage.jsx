import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import { AlertTriangle } from 'lucide-react'

const TASK_TYPES = [
  { value: 'DOG_WALKING', label: 'Выгул собаки' },
  { value: 'CAT_CARE', label: 'Уход за кошкой' },
  { value: 'TRANSPORT', label: 'Транспортировка' },
  { value: 'VETERINARY', label: 'Ветеринарная помощь' },
  { value: 'FOSTER', label: 'Передержка' },
  { value: 'GROOMING', label: 'Груминг' },
]

const ANIMAL_TYPES = [
  { value: 'DOG', label: 'Собака' },
  { value: 'CAT', label: 'Кошка' },
]

export default function CreateTaskPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({
    defaultValues: { taskType: '', animalType: '' },
  })

  const isVolunteer = user?.role === 'VOLUNTEER'

  const onSubmit = async (data) => {
    try {
      const payload = {
        title: data.title,
        description: data.description,
        taskType: data.taskType,
        animalType: data.animalType,
        scheduledStart: data.scheduledStart
          ? new Date(data.scheduledStart).toISOString()
          : undefined,
      }
      await api.post('/tasks', payload)
      navigate('/owner-dashboard')
    } catch (err) {
      setError('root', {
        message: err.response?.data?.error || 'Ошибка при создании задачи',
      })
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50 antialiased" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8 flex flex-col items-center">
        <div className="w-full max-w-lg">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-center mb-6">
            Создание задачи
          </h1>

          {/* Предупреждение для волонтёра */}
          {isVolunteer && (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
              <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700">
                Создавать задачи могут только владельцы животных и сотрудники приютов.
                Если вы нашли животное — обратитесь к администратору.
              </p>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

              {/* Название */}
              <Field label="Название задачи">
                <input
                  type="text"
                  placeholder="Например: Выгул собаки в парке"
                  className={inputCls(errors.title)}
                  {...register('title', { required: 'Введите название' })}
                />
                {errors.title && <Err>{errors.title.message}</Err>}
              </Field>

              {/* Тип задачи */}
              <Field label="Тип задачи">
                <Select
                  value={watch('taskType')}
                  onValueChange={(v) => setValue('taskType', v, { shouldValidate: true })}
                >
                  <SelectTrigger className={focusCls(errors.taskType)}>
                    <SelectValue placeholder="Выберите тип" />
                  </SelectTrigger>
                  <SelectContent>
                    {TASK_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" {...register('taskType', { required: 'Выберите тип задачи' })} />
                {errors.taskType && <Err>{errors.taskType.message}</Err>}
              </Field>

              {/* Описание */}
              <Field label="Описание">
                <Textarea
                  placeholder="Опишите детали задачи..."
                  className={focusCls(errors.description)}
                  {...register('description')}
                />
              </Field>

              {/* Тип животного */}
              <Field label="Тип животного">
                <Select
                  value={watch('animalType')}
                  onValueChange={(v) => setValue('animalType', v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите животное" />
                  </SelectTrigger>
                  <SelectContent>
                    {ANIMAL_TYPES.map((a) => (
                      <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              {/* Срок выполнения */}
              <Field label="Срок выполнения">
                <input
                  type="date"
                  placeholder="дд.мм.гггг"
                  className={inputCls(errors.scheduledStart)}
                  {...register('scheduledStart')}
                />
              </Field>

              {errors.root && (
                <p className="text-red-500 text-sm text-center">{errors.root.message}</p>
              )}

              <button
                type="submit"
                disabled={isSubmitting || isVolunteer}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Создаём...' : 'Создать задачу'}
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

function Err({ children }) {
  return <p className="text-red-500 text-xs">{children}</p>
}

const inputCls = (err) =>
  `h-11 border border-slate-300 ${err ? 'border-red-300' : ''} rounded-lg px-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full transition`

const focusCls = (err) =>
  `border ${err ? 'border-red-300' : 'border-slate-300'} focus:ring-2 focus:ring-blue-500`
