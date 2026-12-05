
import { useState } from 'react'
import Authors from './components/Authors'
import Books from './components/Books'
import NewBook from './components/NewBook'
import Login from './components/Login'
import Recommendations from './components/Recommendations'

const App = () => {
  const [page, setPage] = useState('authors')

  const [user, setUser] = useState(() => {
    const username = localStorage.getItem('library-user-username')

    if (localStorage.getItem('library-user-token') && username) {
      return { username }
    }

    return null
  })

  const logout = () => {
    localStorage.removeItem('library-user-token')
    localStorage.removeItem('library-user-username')
    setUser(null)
    setPage('authors')
  }

  return (
    <div>
      <div>
        <button onClick={() => setPage('authors')}>authors</button>
        <button onClick={() => setPage('books')}>books</button>

        {!user && (
          <button onClick={() => setPage('login')}>login</button>
        )}

        {user && (
          <>
            <button onClick={() => setPage('add')}>add book</button>
            <button onClick={() => setPage('recommendations')}>
              recommendations
            </button>
            <button onClick={logout}>logout</button>
            <span> {user.username} logged in</span>
          </>
        )}
      </div>

      <Authors show={page === 'authors'} user={user} />

      <Books show={page === 'books'} />

      {user && <NewBook show={page === 'add'} />}

      {user && (
        <Recommendations show={page === 'recommendations'} />
      )}

      {!user && page === 'login' && (
        <Login setUser={setUser} />
      )}
    </div>
  )
}

export default App
