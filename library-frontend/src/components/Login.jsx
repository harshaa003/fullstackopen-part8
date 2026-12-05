
import { useState } from 'react'
import { gql } from '@apollo/client'
import { useMutation } from '@apollo/client/react'

const LOGIN = gql`
  mutation Login($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      value
    }
  }
`

const Login = ({ setUser }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [login, result] = useMutation(LOGIN)

  const submit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    try {
      const response = await login({
        variables: { username, password },
      })

      const token = response.data.login.value

      localStorage.setItem('library-user-token', token)
      localStorage.setItem('library-user-username', username)

      setUser({ username })
      setUsername('')
      setPassword('')
    } catch (error) {
      console.error('Login failed:', error)
      setErrorMessage('Login failed. Check your username and password.')
    }
  }

  return (
    <div>
      <h2>login</h2>

      {errorMessage && <p>{errorMessage}</p>}

      <form onSubmit={submit}>
        <div>
          <label>
            username
            <input
              value={username}
              onChange={({ target }) => setUsername(target.value)}
            />
          </label>
        </div>

        <div>
          <label>
            password
            <input
              type="password"
              value={password}
              onChange={({ target }) => setPassword(target.value)}
            />
          </label>
        </div>

        <button type="submit" disabled={result.loading}>
          login
        </button>
      </form>
    </div>
  )
}

export default Login
