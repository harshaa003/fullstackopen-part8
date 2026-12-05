
import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'
import { useState } from 'react'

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

  // Get books matching the selected genre from the backend
  const result = useQuery(ALL_BOOKS, {
    variables: { genre: selectedGenre },
  })

  // Get all books separately to display all available genre buttons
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

  return (
    <div>
      <h2>books</h2>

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
        <button onClick={() => setSelectedGenre(null)}>
          all genres
        </button>

        {genres.map(genre => (
          <button
            key={genre}
            onClick={() => setSelectedGenre(genre)}
          >
            {genre}
          </button>
        ))}
      </div>
    </div>
  )
}

export default Books
