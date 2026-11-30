import { useEffect, useState } from 'react'

export default function SearchBar({ onSearch, delay = 400 }) {
  const [value, setValue] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(value.trim())
    }, delay)

    // Cleanup: cancel the pending timer if the user keeps typing.
    return () => clearTimeout(timer)
  }, [value, delay, onSearch])

  return (
    <div className="search-bar">
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by title or author"
        aria-label="Search books by title or author"
      />
    </div>
  )
}