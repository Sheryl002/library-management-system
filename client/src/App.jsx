import { Link, Route, Routes } from 'react-router'
import HomePage from './pages/HomePage.jsx'
import BookDetail from './pages/BookDetail.jsx'

export default function App() {
  return (
    <>
      <header className="site-header">
        <Link to="/">Library Catalog</Link>
      </header>
      <main className="site-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
        </Routes>
      </main>
    </>
  )
}