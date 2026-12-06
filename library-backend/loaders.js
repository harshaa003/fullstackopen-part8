
const DataLoader = require('dataloader')
const Book = require('./models/book')

const createLoaders = () => ({
  bookCountLoader: new DataLoader(async (authorIds) => {
    const counts = await Book.aggregate([
      {
        $match: {
          author: { $in: authorIds },
        },
      },
      {
        $group: {
          _id: '$author',
          count: { $sum: 1 },
        },
      },
    ])

    const countMap = new Map(
      counts.map(item => [item._id.toString(), item.count])
    )

    return authorIds.map(
      id => countMap.get(id.toString()) || 0
    )
  }),
})

module.exports = createLoaders
