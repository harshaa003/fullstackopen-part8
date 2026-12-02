require('dotenv').config()

const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const { ApolloServer } = require('@apollo/server')
const { startStandaloneServer } = require('@apollo/server/standalone')

const User = require('./models/user')
const typeDefs = require('./schema')
const resolvers = require('./resolvers')

const JWT_SECRET = process.env.JWT_SECRET || 'development-secret-change-me'

const start = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Connected to MongoDB')

    const server = new ApolloServer({
      typeDefs,
      resolvers,
    })

    const { url } = await startStandaloneServer(server, {
      listen: { port: 4000 },

      context: async ({ req }) => {
        const auth = req.headers.authorization

        if (!auth || !auth.toLowerCase().startsWith('bearer ')) {
          return { currentUser: null }
        }

        try {
          const decodedToken = jwt.verify(auth.substring(7), JWT_SECRET)

          if (!decodedToken.id) {
            return { currentUser: null }
          }

          const currentUser = await User.findById(decodedToken.id)

          return { currentUser: currentUser || null }
        } catch (error) {
          console.log('Authentication failed:', error.message)
          return { currentUser: null }
        }
      },
    })

    console.log(`Server ready at ${url}`)
  } catch (error) {
    console.error('Error starting server:', error)
  }
}

start()