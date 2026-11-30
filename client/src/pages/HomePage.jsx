import { useEffect, useState } from 'react'
import BookGrid from '../components/BookGrid.jsx'
import SearchBar from '../components/SearchBar.jsx'

const API_URL = import.meta.env.VITE_API_URL

export default function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [genres, setGenres] = useState([])

  useEffect(() => {
    const controller = new AbortController()

    fetch(`${API_URL}/genres`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => setGenres(Array.isArray(data) ? data : []))
      .catch(() => {
        // If genres can't load, the filter just shows "All genres".
      })

    return () => controller.abort()
  }, [])

  return (
    <>
      <h1>Browse the catalog</h1>

      <div className="filters">
        <SearchBar onSearch={setSearch} />

        <select
          className="genre-filter"
          value={genreId}
          onChange={(event) => setGenreId(event.target.value)}
          aria-label="Filter by genre"
        >
          <option value="">All genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>

      <BookGrid genreId={genreId} search={search} />
    </>
  )
}