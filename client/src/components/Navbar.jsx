import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { useReadingList } from '../context/ReadingListContext.jsx'

export default function Navbar() {
  const { count } = useReadingList()
  const { isLoggedIn, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="site-header">
      <nav className="navbar">
        <Link to="/" className="navbar__brand">
          Library Catalog
        </Link>
        <div className="navbar__links">
          <Link to="/reading-list">
            Reading list{' '}
            <span
              className="count-badge"
              aria-label={`${count} books in your reading list`}
            >
              {count}
            </span>
          </Link>
          <Link to="/book-space">Book a space</Link>
          {isLoggedIn ? (
            <button type="button" className="link-button" onClick={handleLogout}>
              Log out
            </button>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}