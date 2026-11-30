import { useState } from 'react'

const SPACES = [
  { id: 'study-room-a', name: 'Study Room A (4 seats)' },
  { id: 'study-room-b', name: 'Study Room B (6 seats)' },
  { id: 'quiet-reading', name: 'Quiet Reading Room' },
  { id: 'computer-lab', name: 'Computer Lab' },
  { id: 'meeting-room', name: 'Meeting Room (10 seats)' },
]

function pad(number) {
  return String(number).padStart(2, '0')
}

// Local date as YYYY-MM-DD (the format a date input uses).
function todayString() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function currentTimeString() {
  const now = new Date()
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`
}

export default function SpaceBookingPage() {
  const [space, setSpace] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (endTime <= startTime) {
      setError('The end time must be after the start time.')
      return
    }

    if (date === todayString() && startTime < currentTimeString()) {
      setError('That start time has already passed.')
      return
    }

    const chosen = SPACES.find((item) => item.id === space)
    setConfirmation({ spaceName: chosen.name, date, startTime, endTime })

    setSpace('')
    setDate('')
    setStartTime('')
    setEndTime('')
  }

  if (confirmation) {
    const prettyDate = new Date(`${confirmation.date}T00:00:00`).toLocaleDateString(
      undefined,
      { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
    )

    return (
      <div className="auth-card">
        <h1>Booking request received</h1>
        <p className="success" role="status">
          {confirmation.spaceName} on {prettyDate}, from{' '}
          {confirmation.startTime} to {confirmation.endTime}.
        </p>
        <p className="hint">
          This is a demo form: the request is not saved to the library’s server
          yet.
        </p>
        <button
          type="button"
          className="btn"
          onClick={() => setConfirmation(null)}
        >
          Book another space
        </button>
      </div>
    )
  }

  return (
    <div className="auth-card">
      <h1>Book a space</h1>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="space">Space</label>
          <select
            id="space"
            value={space}
            onChange={(event) => setSpace(event.target.value)}
            required
          >
            <option value="">Choose a space…</option>
            {SPACES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            value={date}
            min={todayString()}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="startTime">Start time</label>
            <input
              id="startTime"
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="endTime">End time</label>
            <input
              id="endTime"
              type="time"
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn">
          Request booking
        </button>
      </form>
    </div>
  )
}