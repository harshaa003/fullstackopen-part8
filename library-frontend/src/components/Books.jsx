
import { useState, useEffect } from 'react'
import { gql } from '@apollo/client'
import {
  useQuery,
  useSubscription,
} from '@apollo/client/react'

const ALL_BOOKS = gql`
  query AllBooks($genre: String) {
    allBooks(genre: $genre) {
      title
      author {
        name
      }
      published
      genres
    }
  }
`

const ALL_BOOK_GENRES = gql`
  query {
    allBooks {
      genres
    }
  }
`

const BOOK_ADDED = gql`
  subscription {
    bookAdded {
      title
      published
      author {
        name
      }
      genres
    }
  }
`

const Books = (props) => {
  const [selectedGenre, setSelectedGenre] = useState(null)
  const [notification, setNotification] = useState('')

  const result = useQuery(ALL_BOOKS)
  const genreResult = useQuery(ALL_BOOK_GENRES)

  const subscriptionResult = useSubscription(BOOK_ADDED)

  useEffect(() => {
    if (subscriptionResult.data) {
      const book = subscriptionResult.data.bookAdded

      setNotification(
        `New book added: ${book.title} by ${book.author.name}`
      )

      result.refetch()
      genreResult.refetch()
    }
  }, [subscriptionResult.data])

  if (!props.show) return null

  if (result.loading || genreResult.loading) {
    return <div>loading...</div>
  }

  if (result.error) {
    return <div>Error: {result.error.message}</div>
  }

  if (genreResult.error) {
    return <div>Error: {genreResult.error.message}</div>
  }

  const books = result.data.allBooks

  const genres = [
    ...new Set(
      genreResult.data.allBooks.flatMap(book => book.genres)
    ),
  ]

  const selectGenre = async (genre) => {
    try {
      await result.refetch({ genre })
      await genreResult.refetch()
      setSelectedGenre(genre)
    } catch (error) {
      console.error('Could not refresh books:', error)
    }
  }

  return (
    <div>
      <h2>books</h2>

      {notification && (
        <div>
          <p>{notification}</p>
          <button onClick={() => setNotification('')}>
            dismiss
          </button>
        </div>
      )}

      {subscriptionResult.error && (
        <p>
          Subscription error: {subscriptionResult.error.message}
        </p>
      )}

      {selectedGenre && (
        <p>
          in genre <strong>{selectedGenre}</strong>
        </p>
      )}

      <table>
        <tbody>
          <tr>
            <th>title</th>
            <th>author</th>
            <th>published</th>
          </tr>

          {books.map(book => (
            <tr key={book.title}>
              <td>{book.title}</td>
              <td>{book.author.name}</td>
              <td>{book.published}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div>
        <button onClick={() => selectGenre(null)}>
          all genres
        </button>

        {genres.map(genre => (
          <button
            key={genre}
            onClick={() => selectGenre(genre)}
          >
            {genre}
          </button>
        ))}
      </div>
    </div>
  )
}

export default Books
