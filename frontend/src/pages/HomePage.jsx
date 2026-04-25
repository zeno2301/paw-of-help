import { useNavigate } from 'react-router-dom'

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center max-w-xl px-4">
        <h1 className="text-6xl font-bold text-gray-900 mb-6">Лапа Помощи</h1>
        <p className="text-gray-500 text-lg mb-2">
          Платформа для взаимодействия волонтёров, владельцев животных и приютов.
        </p>
        <p className="text-gray-500 text-lg mb-10">
          Вместе мы делаем мир лучше для наших четвероногих друзей.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => navigate('/login')}
            className="px-10 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            Войти
          </button>
          <button
            onClick={() => navigate('/register')}
            className="px-10 py-4 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors"
          >
            Зарегистрироваться
          </button>
        </div>
      </div>
    </div>
  )
}
