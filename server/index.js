require('dotenv').config()

const cors = require('cors')
const express = require('express')
const mongoose = require('mongoose')
const ticketsRouter = require('./routes/tickets')

const app = express()
const port = Number(process.env.PORT) || 5000
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/helpdeskpro'

app.use(cors())
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/tickets', ticketsRouter)

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' })
})

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)

  if (error.name === 'ValidationError' || error.name === 'CastError' || error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: error.message })
  }

  console.error(error)
  res.status(500).json({ message: 'An unexpected server error occurred.' })
})

async function start() {
  await mongoose.connect(mongoUri)
  app.listen(port, () => {
    console.log(`HelpDesk API listening on port ${port}`)
  })
}

start().catch((error) => {
  console.error('Could not connect to MongoDB:', error.message)
  process.exitCode = 1
})
