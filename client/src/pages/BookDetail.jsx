import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useReadingList } from '../context/ReadingListContext.jsx'

const API_URL = import.meta.env.VITE_API_URL

export default function BookDetail() {
  const { id } = useParams()
  const { addBook, removeBook, isInList } = useReadingList()
  const [book, setBook] = useState(null)
  const [status, setStatus] = useState('loading')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    setStatus('loading')

    fetch(`${API_URL}/books/${id}`, { signal: controller.signal })
      .then((response) => {
        if (response.status === 404) {
          setStatus('notfound')
          return null
        }
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }
        return response.json()
      })
      .then((json) => {
        if (json) {
          setBook(json)
          setStatus('success')
        }
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        setStatus('error')
      })

    return () => controller.abort()
  }, [id, retryCount])

  const backLink = (
    <Link to="/" className="back-link">
      ← Back to catalog
    </Link>
  )

  if (status === 'loading') {
    return (
      <>
        {backLink}
        <p className="state" role="status">
          Loading book…
        </p>
      </>
    )
  }

  if (status === 'notfound') {
    return (
      <>
        {backLink}
        <p className="state">We couldn’t find a book with that id.</p>
      </>
    )
  }

  if (status === 'error') {
    return (
      <>
        {backLink}
        <div className="state state--error" role="alert">
          <p>Sorry, we couldn’t load this book. Please try again.</p>
          <button type="button" onClick={() => setRetryCount((n) => n + 1)}>
            Try again
          </button>
        </div>
      </>
    )
  }

  const saved = isInList(book.id)

  function handleToggle() {
    if (saved) {
      removeBook(book.id)
    } else {
      addBook({
        id: book.id,
        title: book.title,
        author: book.author,
        genreName: book.genre?.name ?? '',
      })
    }
  }

  return (
    <>
      {backLink}
      <article className="book-detail">
        <span className="book-card__genre">{book.genre?.name}</span>
        <h1>{book.title}</h1>
        <p className="book-detail__author">by {book.author}</p>

        <dl className="book-detail__facts">
          <div>
            <dt>Published</dt>
            <dd>{book.publishedYear ?? 'Unknown'}</dd>
          </div>
          <div>
            <dt>ISBN</dt>
            <dd>{book.isbn ?? 'Not listed'}</dd>
          </div>
          <div>
            <dt>Copies</dt>
            <dd>{book.totalCopies}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span className={book.available ? 'badge badge--ok' : 'badge badge--out'}>
                {book.available ? 'Available' : 'Checked out'}
              </span>
            </dd>
          </div>
        </dl>

        <button
          type="button"
          className={saved ? 'btn btn--secondary' : 'btn'}
          onClick={handleToggle}
        >
          {saved ? 'Remove from reading list' : 'Add to reading list'}
        </button>
      </article>
    </>
  )
}