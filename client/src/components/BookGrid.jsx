import { useEffect, useState } from 'react'
import BookCard from './BookCard.jsx'

const API_URL = import.meta.env.VITE_API_URL

export default function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([])
  const [status, setStatus] = useState('loading')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    const params = new URLSearchParams()
    if (genreId) params.set('genreId', genreId)
    if (search) params.set('search', search)
    params.set('limit', '100')

    setStatus('loading')

    fetch(`${API_URL}/books?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }
        return response.json()
      })
      .then((json) => {
        setBooks(json.data)
        setStatus('success')
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        setStatus('error')
      })

    // Cleanup: cancel the request if the filters change or the page closes.
    return () => controller.abort()
  }, [genreId, search, retryCount])

  if (status === 'loading') {
    return (
      <p className="state" role="status">
        Loading books…
      </p>
    )
  }

  if (status === 'error') {
    return (
      <div className="state state--error" role="alert">
        <p>Sorry, we couldn’t load the books. Please try again.</p>
        <button type="button" onClick={() => setRetryCount((n) => n + 1)}>
          Try again
        </button>
      </div>
    )
  }

  if (books.length === 0) {
    return (
      <p className="state">
        No books found{search ? ` for “${search}”` : ''}.
      </p>
    )
  }

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  )
}