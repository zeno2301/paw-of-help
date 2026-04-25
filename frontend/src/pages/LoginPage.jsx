import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm()

  const onSubmit = async ({ email, password }) => {
    try {
      await login(email, password)
    } catch (err) {
      setError('root', {
        message: err.response?.data?.error || 'Неверный email или пароль',
      })
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-gray-100 antialiased"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 text-center mb-5">
          Вход
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-900">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              className="h-11 border-2 border-slate-400 rounded-xl px-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 w-full transition"
              {...register('email', { required: 'Введите email' })}
            />
            {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-900">Пароль</label>
            <input
              type="password"
              placeholder="••••••••"
              className="h-11 border-2 border-slate-400 rounded-xl px-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-1 focus:ring-slate-500 focus:border-slate-500 w-full transition"
              {...register('password', { required: 'Введите пароль' })}
            />
            {errors.password && <p className="text-red-500 text-xs">{errors.password.message}</p>}
          </div>

          {errors.root && (
            <p className="text-red-500 text-sm text-center">{errors.root.message}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base py-3 rounded-xl transition-colors disabled:opacity-50 text-center"
          >
            {isSubmitting ? 'Входим...' : 'Войти'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-5">
          Нет аккаунта?{' '}
          <Link to="/register" className="text-blue-600 font-medium hover:underline">
            Зарегистрироваться
          </Link>
        </p>
      </div>
    </div>
  )
}
