import { Link } from 'react-router'

export default function BookCard({ book }) {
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
    </article>
  )
}