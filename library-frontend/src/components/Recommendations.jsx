
import { gql } from '@apollo/client'
import { useQuery } from '@apollo/client/react'

const ME = gql`
  query {
    me {
      username
      favoriteGenre
    }
  }
`

const ALL_BOOKS = gql`
  query {
    allBooks {
      title
      author {
        name
      }
      published
      genres
    }
  }
`

const Recommendations = (props) => {
  const userResult = useQuery(ME, {
    skip: !props.show,
  })

  const booksResult = useQuery(ALL_BOOKS, {
    skip: !props.show,
  })

  if (!props.show) return null

  if (userResult.loading || booksResult.loading) {
    return <div>loading...</div>
  }

  if (userResult.error) {
    return <div>Error: {userResult.error.message}</div>
  }

  if (booksResult.error) {
    return <div>Error: {booksResult.error.message}</div>
  }

  const user = userResult.data.me

  if (!user) {
    return <div>Please log in to see recommendations.</div>
  }

  const favoriteGenre = user.favoriteGenre

  const recommendedBooks = booksResult.data.allBooks.filter(
    book => book.genres.includes(favoriteGenre)
  )

  return (
    <div>
      <h2>recommendations</h2>

      <p>
        books in your favourite genre: <strong>{favoriteGenre}</strong>
      </p>

      <table>
        <tbody>
          <tr>
            <th>title</th>
            <th>author</th>
            <th>published</th>
          </tr>

          {recommendedBooks.map(book => (
            <tr key={book.title}>
              <td>{book.title}</td>
              <td>{book.author.name}</td>
              <td>{book.published}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Recommendations
