import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import ErrorBoundary from './components/ErrorBoundary'
import Header from './components/Header'
import Loading from './components/Loading'
import { AuthProvider } from './lib/useAuth'

// Страницы грузятся лениво (code-splitting): каждая — отдельный чанк.
const Account = lazy(() => import('./pages/Account'))
const Author = lazy(() => import('./pages/Author'))
const BecomeSpeaker = lazy(() => import('./pages/BecomeSpeaker'))
const Book = lazy(() => import('./pages/Book'))
const Books = lazy(() => import('./pages/Books'))
const Home = lazy(() => import('./pages/Home'))
const Meetings = lazy(() => import('./pages/Meetings'))
const Speaker = lazy(() => import('./pages/Speaker'))
const Speakers = lazy(() => import('./pages/Speakers'))

/**
 * Старая ссылка на главу (`/book/:bookId/chapter/:chapterId`) — своей страницы
 * у главы больше нет: главы с темами живут на странице книги. Ведём на книгу,
 * к якорю главы, чтобы ссылки из чатов и закладок не терялись.
 */
function ChapterRedirect() {
  const { bookId, chapterId } = useParams<{ bookId: string; chapterId: string }>()
  return <Navigate to={`/book/${bookId}#${chapterId}`} replace />
}

// Прокрутка к началу при смене маршрута (кроме переходов к якорю).
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) return
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

// Смена ключа по маршруту перезапускает анимации появления страницы
// (и заодно сбрасывает границу ошибок при переходе на другую страницу).
function AnimatedRoutes() {
  const { pathname } = useLocation()
  return (
    // Отступ снизу — вместо убранного футера: на мобильных под контентом стоит
    // фиксированный таб-бар, и без него низ страницы уходил бы под него.
    <main key={pathname} className="site-main" id="main-content" tabIndex={-1}>
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="page-frame">
              <Loading label="Загружаем страницу…" />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/books" element={<Books />} />
            <Route path="/meetings" element={<Meetings />} />
            <Route path="/speakers" element={<Speakers />} />
            <Route path="/join" element={<BecomeSpeaker />} />
            <Route path="/speaker/:id" element={<Speaker />} />
            <Route path="/account" element={<Account />} />
            <Route path="/book/:bookId" element={<Book />} />
            <Route path="/author/:authorId" element={<Author />} />
            <Route path="/book/:bookId/chapter/:chapterId" element={<ChapterRedirect />} />
            {/* Карточек больше нет: старые ссылки из бота и закладок — на главную. */}
            <Route path="/study/*" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </main>
  )
}

// Корневой компонент: шапка + маршрутизация.
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <a href="#main-content" className="skip-link">К содержанию</a>
        <Header />
        <AnimatedRoutes />
        <BottomNav />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
