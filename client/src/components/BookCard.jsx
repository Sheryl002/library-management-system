import { Link } from 'react-router'
import { useReadingList } from '../context/ReadingListContext.jsx'

export default function BookCard({ book }) {
  const { addBook, removeBook, isInList } = useReadingList()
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
    <article className="book-card">
      <span className="book-card__genre">{book.genre?.name}</span>
      <h3 className="book-card__title">
        <Link to={`/books/${book.id}`}>{book.title}</Link>
      </h3>
      <p className="book-card__author">by {book.author}</p>
      {book.publishedYear ? (
        <p className="book-card__meta">Published {book.publishedYear}</p>
      ) : null}
      <p className={book.available ? 'badge badge--ok' : 'badge badge--out'}>
        {book.available ? 'Available' : 'Checked out'}
      </p>
      <button
        type="button"
        className={saved ? 'btn btn--secondary' : 'btn'}
        onClick={handleToggle}
      >
        {saved ? 'Remove from list' : 'Add to reading list'}
      </button>
    </article>
  )
}