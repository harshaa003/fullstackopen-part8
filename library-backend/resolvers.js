
const { GraphQLError } = require('graphql')
const jwt = require('jsonwebtoken')

const Book = require('./models/book')
const Author = require('./models/author')
const User = require('./models/user')

const { pubsub, BOOK_ADDED } = require('./pubsub')

const JWT_SECRET = process.env.JWT_SECRET || 'development-secret-change-me'
const LOGIN_PASSWORD = 'secret'

const resolvers = {
  Query: {
    bookCount: async () => Book.countDocuments({}),

    authorCount: async () => Author.countDocuments({}),

    allBooks: async (root, args) => {
      const filter = {}

      if (args.author) {
        const author = await Author.findOne({ name: args.author })

        if (!author) {
          return []
        }

        filter.author = author._id
      }

      if (args.genre) {
        filter.genres = args.genre
      }

      return Book.find(filter).populate('author')
    },

    allAuthors: async () => Author.find({}),

    me: (root, args, context) => context.currentUser,
  },

  Author: {
  bookCount: (root, args, context) => {
    return context.loaders.bookCountLoader.load(root._id)
  },
},

  Subscription: {
    bookAdded: {
      subscribe: () => pubsub.asyncIterableIterator([BOOK_ADDED]),
    },
  },

  Mutation: {
    createUser: async (root, args) => {
      const user = new User({
        username: args.username,
        favoriteGenre: args.favoriteGenre,
      })

      try {
        return await user.save()
      } catch (error) {
        if (error.name === 'ValidationError' || error.code === 11000) {
          throw new GraphQLError(
            error.code === 11000 ? 'Username already exists' : error.message,
            { extensions: { code: 'BAD_USER_INPUT' } }
          )
        }

        throw error
      }
    },

    login: async (root, args) => {
      const user = await User.findOne({ username: args.username })

      if (!user || args.password !== LOGIN_PASSWORD) {
        throw new GraphQLError('Invalid username or password', {
          extensions: { code: 'BAD_USER_INPUT' },
        })
      }

      const userForToken = {
        username: user.username,
        id: user._id.toString(),
      }

      return {
        value: jwt.sign(userForToken, JWT_SECRET, {
          expiresIn: '7d',
        }),
      }
    },

    addBook: async (root, args, context) => {
      if (!context.currentUser) {
        throw new GraphQLError('not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        })
      }

      try {
        const existingBook = await Book.findOne({ title: args.title })

        if (existingBook) {
          throw new GraphQLError('Book with this title already exists', {
            extensions: { code: 'BAD_USER_INPUT' },
          })
        }

        let author = await Author.findOne({ name: args.author })

        if (!author) {
          author = new Author({ name: args.author })
          await author.save()
        }

        const book = new Book({
          title: args.title,
          published: args.published,
          author: author._id,
          genres: args.genres,
        })

        await book.save()

        const populatedBook = await book.populate('author')

        await pubsub.publish(BOOK_ADDED, {
          bookAdded: populatedBook,
        })

        return populatedBook
      } catch (error) {
        if (error instanceof GraphQLError) {
          throw error
        }

        if (error.name === 'ValidationError' || error.name === 'CastError') {
          throw new GraphQLError(error.message, {
            extensions: { code: 'BAD_USER_INPUT' },
          })
        }

        if (error.code === 11000) {
          throw new GraphQLError('Duplicate value', {
            extensions: { code: 'BAD_USER_INPUT' },
          })
        }

        throw error
      }
    },

    editAuthor: async (root, args, context) => {
      if (!context.currentUser) {
        throw new GraphQLError('not authenticated', {
          extensions: { code: 'UNAUTHENTICATED' },
        })
      }

      try {
        const author = await Author.findOne({ name: args.name })

        if (!author) {
          return null
        }

        author.born = args.setBornTo
        await author.save()
        return author
      } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
          throw new GraphQLError(error.message, {
            extensions: { code: 'BAD_USER_INPUT' },
          })
        }

        throw error
      }
    },

    _resetDatabase: async () => {
      if (process.env.NODE_ENV !== 'test') {
        throw new GraphQLError(
          '_resetDatabase is only available in test mode'
        )
      }

      await Author.deleteMany({})
      await Book.deleteMany({})
      await User.deleteMany({})

      return true
    },
  },
}

module.exports = resolvers
