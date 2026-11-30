import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { getErrorMessage } from '../utils/apiError.js'

const API_URL = import.meta.env.VITE_API_URL

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  async function post(path, body) {
    const response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await response.json().catch(() => ({}))
    return { ok: response.ok, data }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (password !== confirm) {
      setError('The passwords do not match.')
      return
    }

    setSubmitting(true)

    try {
      const registered = await post('/auth/register', {
        name,
        email,
        password,
      })

      if (!registered.ok) {
        setError(
          getErrorMessage(registered.data, 'Registration failed. Please try again.'),
        )
        return
      }

      // The API does not return a token on register, so log in right away.
      const loggedIn = await post('/auth/login', { email, password })

      if (loggedIn.ok) {
        login(loggedIn.data.access_token)
        navigate('/', { replace: true })
      } else {
        navigate('/login', { replace: true })
      }
    } catch {
      setError('We couldn’t reach the server. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-card">
      <h1>Create an account</h1>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            maxLength={100}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="password">Password (at least 8 characters)</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="confirm">Confirm password</label>
          <input
            id="confirm"
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Register'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  )
}