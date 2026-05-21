import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../App'
import { AlertTriangle } from 'lucide-react'

const TASK_TYPES = [
  { value: 'MEDICAL', label: 'Ветеринарная помощь' },
  { value: 'TRANSPORT', label: 'Транспортировка' },
  { value: 'FOSTER', label: 'Передержка' },
  { value: 'CARE', label: 'Уход' },
  { value: 'EVENT', label: 'Мероприятие' },
  { value: 'REPAIR', label: 'Ремонт' },
  { value: 'PHOTO', label: 'Фото' },
  { value: 'FUNDRAISING', label: 'Сбор средств' },
  { value: 'OTHER', label: 'Другое' },
]

const ANIMAL_TYPES = [
  { value: 'DOG', label: 'Собака' },
  { value: 'CAT', label: 'Кошка' },
  { value: 'OTHER', label: 'Другое' },
]

export default function CreateTaskPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { addTask } = useApp()
  const [descriptionError, setDescriptionError] = useState(false)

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
    // Валидация описания
    if (!data.description || data.description.trim() === '') {
      setDescriptionError(true)
      return
    }
    setDescriptionError(false)

    try {
      // Находим label выбранного типа задачи для title
      const taskTypeLabel = TASK_TYPES.find(t => t.value === data.taskType)?.label || data.taskType
      const animalTypeLabel = ANIMAL_TYPES.find(a => a.value === data.animalType)?.label || data.animalType
      
      // Создаем новую задачу
      const newTask = {
        id: Date.now(), // уникальный ID
        title: data.title || taskTypeLabel, // используем введенное название или тип задачи
        description: data.description,
        taskType: data.taskType,
        animalType: data.animalType,
        animalTypeLabel: animalTypeLabel, // для отображения в карточке
        deadline: data.deadline || null, // дата в формате YYYY-MM-DD
        address: data.address || '',
        createdById: user?.id, // ID создателя задачи
        // Дополнительные поля для совместимости
        scheduledStart: data.deadline ? new Date(data.deadline).toISOString() : undefined,
        author: { 
          type: user?.role === 'SHELTER_STAFF' ? 'shelter' : 'owner', 
          name: user?.fullName || 'Пользователь', 
          contact: user?.email || '' 
        },
      }

      // Добавляем задачу в глобальный массив
      await addTask(newTask)
      
      // Перенаправляем на ленту задач
      navigate('/tasks')
    } catch (err) {
      setError('root', {
        message: err.response?.data?.error || 'Ошибка при создании задачи',
      })
    }
  }

  const descriptionValue = watch('description')

  return (
    <div className="flex min-h-screen bg-slate-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <Sidebar />

      <main className="flex-1 px-8 py-8 flex flex-col items-center">
        <div className="w-full max-w-lg">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-center mb-6">
            Создать задачу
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

              {/* Название задачи */}
              <Field label="Название задачи (необязательно)">
                <input
                  type="text"
                  placeholder="Введите название задачи или оставьте пустым для автоматического"
                  className={inputCls(errors.title)}
                  {...register('title')}
                />
                <p className="text-xs text-slate-400 mt-1">Если оставить пустым, будет использован тип задачи</p>
              </Field>

              {/* Тип задачи */}
              <Field label="Тип задачи *">
                <Select
                  value={watch('taskType')}
                  onValueChange={(v) => setValue('taskType', v, { shouldValidate: true })}
                >
                  <SelectTrigger className={focusCls(errors.taskType)}>
                    <SelectValue placeholder="Выберите тип задачи" />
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

              {/* Тип животного */}
              <Field label="Тип животного *">
                <Select
                  value={watch('animalType')}
                  onValueChange={(v) => setValue('animalType', v, { shouldValidate: true })}
                >
                  <SelectTrigger className={focusCls(errors.animalType)}>
                    <SelectValue placeholder="Выберите тип животного" />
                  </SelectTrigger>
                  <SelectContent>
                    {ANIMAL_TYPES.map((a) => (
                      <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" {...register('animalType', { required: 'Выберите тип животного' })} />
                {errors.animalType && <Err>{errors.animalType.message}</Err>}
              </Field>

              {/* Описание */}
              <Field label="Описание *">
                <div className="relative">
                  <Textarea
                    placeholder="Опишите детали задачи..."
                    className={`${focusCls(errors.description)} min-h-[120px] ${descriptionError ? 'border-red-300' : ''}`}
                    {...register('description')}
                    value={descriptionValue || ''}
                    onChange={(e) => {
                      setValue('description', e.target.value)
                      if (descriptionError && e.target.value.trim() !== '') {
                        setDescriptionError(false)
                      }
                    }}
                  />
                  {descriptionError && (
                    <div className="absolute right-2 bottom-2 bg-black text-white text-xs px-2 py-1 rounded">
                      Заполните это поле.
                    </div>
                  )}
                </div>
              </Field>

              {/* Адрес */}
              <Field label="Адрес (необязательно)">
                <input
                  type="text"
                  placeholder="Москва, ул. Примерная, 1"
                  className={inputCls()}
                  {...register('address')}
                />
              </Field>

              {/* Срок выполнения */}
              <Field label="Срок выполнения (необязательно)">
                <input
                  type="date"
                  className={inputCls(errors.deadline)}
                  {...register('deadline')}
                />
              </Field>

              {errors.root && (
                <p className="text-red-500 text-sm text-center">{errors.root.message}</p>
              )}

              <button
                type="submit"
                disabled={isSubmitting || isVolunteer}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base py-3 rounded-xl transition-colors disabled:opacity-50"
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
      <label className="text-sm text-slate-500">{label}</label>
      {children}
    </div>
  )
}

function Err({ children }) {
  return <p className="text-red-500 text-xs">{children}</p>
}

const inputCls = (err) =>
  `h-11 border-2 ${err ? 'border-red-300' : 'border-slate-300'} rounded-xl px-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full transition`

const focusCls = (err) =>
  `border-2 ${err ? 'border-red-300' : 'border-slate-300'} focus:ring-2 focus:ring-blue-500`