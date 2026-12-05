
import { useState } from 'react'
import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'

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

const Books = (props) => {
  const [selectedGenre, setSelectedGenre] = useState(null)

  const result = useQuery(ALL_BOOKS)
  const genreResult = useQuery(ALL_BOOK_GENRES)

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
