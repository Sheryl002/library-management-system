import { Link } from 'react-router'
import { useReadingList } from '../context/ReadingListContext.jsx'

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList()

  if (readingList.length === 0) {
    return (
      <>
        <h1>My reading list</h1>
        <p className="state">
          Your reading list is empty. <Link to="/">Browse the catalog</Link> to
          add some books.
        </p>
      </>
    )
  }

  return (
    <>
      <div className="list-header">
        <h1>My reading list</h1>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={clearList}
        >
          Clear list
        </button>
      </div>

      <ul className="reading-list">
        {readingList.map((book) => (
          <li key={book.id} className="reading-list__item">
            <div>
              <Link to={`/books/${book.id}`} className="reading-list__title">
                {book.title}
              </Link>
              <p className="book-card__author">
                by {book.author}
                {book.genreName ? ` · ${book.genreName}` : ''}
              </p>
            </div>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => removeBook(book.id)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}