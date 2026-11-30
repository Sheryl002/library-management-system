import { createContext, useContext, useEffect, useReducer } from 'react'

const STORAGE_KEY = 'readingList'

const ReadingListContext = createContext(null)

// Restore the saved list when the app starts.
function loadList() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      // Ignore a book that is already on the list.
      if (state.some((book) => book.id === action.payload.id)) {
        return state
      }
      return [...state, action.payload]
    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload)
    case 'CLEAR_LIST':
      return []
    default:
      return state
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    [],
    loadList,
  )

  // Persist the list every time it changes.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList))
    } catch {
      // Storage can be full or blocked; the list still works in memory.
    }
  }, [readingList])

  const value = {
    readingList,
    count: readingList.length,
    addBook: (book) => dispatch({ type: 'ADD_BOOK', payload: book }),
    removeBook: (id) => dispatch({ type: 'REMOVE_BOOK', payload: id }),
    clearList: () => dispatch({ type: 'CLEAR_LIST' }),
    isInList: (id) => readingList.some((book) => book.id === id),
  }

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  )
}

// A shortcut so components can write: const { count } = useReadingList()
export function useReadingList() {
  const context = useContext(ReadingListContext)
  if (!context) {
    throw new Error('useReadingList must be used inside ReadingListProvider')
  }
  return context
}