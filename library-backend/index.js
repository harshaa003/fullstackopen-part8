
require('dotenv').config()

const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const http = require('http')
const express = require('express')
const cors = require('cors')

const { ApolloServer } = require('@apollo/server')
const { expressMiddleware } = require('@as-integrations/express5')
const { makeExecutableSchema } = require('@graphql-tools/schema')
const { WebSocketServer } = require('ws')
const { useServer } = require('graphql-ws/use/ws')

const User = require('./models/user')
const createLoaders = require('./loaders')
const typeDefs = require('./schema')
const resolvers = require('./resolvers')

const JWT_SECRET = process.env.JWT_SECRET || 'development-secret-change-me'

const getCurrentUser = async (auth) => {
  if (!auth || !auth.toLowerCase().startsWith('bearer ')) {
    return null
  }

  try {
    const decodedToken = jwt.verify(auth.substring(7), JWT_SECRET)

    if (!decodedToken.id) {
      return null
    }

    const currentUser = await User.findById(decodedToken.id)

    return currentUser || null
  } catch (error) {
    console.log('Authentication failed:', error.message)
    return null
  }
}

const start = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Connected to MongoDB')

    const schema = makeExecutableSchema({
      typeDefs,
      resolvers,
    })

    const server = new ApolloServer({ schema })
    await server.start()

    const app = express()
    app.get('/', (req, res) => {
  res.status(200).send('Library backend is running')
})

    app.use(
      '/graphql',
      cors(),
      express.json(),
      expressMiddleware(server, {
        context: async ({ req }) => ({
          currentUser: await getCurrentUser(req.headers.authorization),
          loaders: createLoaders(),
        }),
      })
    )

    const httpServer = http.createServer(app)

    const wsServer = new WebSocketServer({
      server: httpServer,
      path: '/graphql',
    })

    useServer(
      {
        schema,
        context: async (ctx) => ({
          currentUser: await getCurrentUser(
            ctx.connectionParams?.authorization
          ),
          loaders: createLoaders(),
        }),
      },
      wsServer
    )

    httpServer.listen(4000, () => {
      console.log('Server ready at http://localhost:4000/graphql')
      console.log('WebSocket subscriptions ready at ws://localhost:4000/graphql')
    })
  } catch (error) {
    console.error('Error starting server:', error)
  }
}

start()
