
const { PubSub } = require('graphql-subscriptions')

const pubsub = new PubSub()

const BOOK_ADDED = 'BOOK_ADDED'

module.exports = {
  pubsub,
  BOOK_ADDED,
}
