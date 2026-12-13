const express = require('express')
const Ticket = require('../models/Ticket')

const router = express.Router()
const statuses = ['Open', 'In Progress', 'Resolved', 'Closed']
const priorities = ['Low', 'Medium', 'High', 'Urgent']

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

router.get('/', async (req, res) => {
  const { q, status, priority } = req.query
  const filters = {}

  if (status && statuses.includes(status)) filters.status = status
  if (priority && priorities.includes(priority)) filters.priority = priority
  if (q && typeof q === 'string') {
    const search = new RegExp(escapeRegex(q.trim()), 'i')
    filters.$or = [
      { title: search },
      { description: search },
      { requester: search },
      { email: search },
      { category: search },
    ]
  }

  const tickets = await Ticket.find(filters).sort({ updatedAt: -1 })
  res.json(tickets)
})

router.post('/', async (req, res) => {
  const ticket = await Ticket.create({
    title: req.body.title,
    description: req.body.description,
    requester: req.body.requester,
    email: req.body.email,
    category: req.body.category,
    priority: req.body.priority,
  })
  res.status(201).json(ticket)
})

router.get('/:id', async (req, res) => {
  const ticket = await Ticket.findById(req.params.id)
  if (!ticket) return res.status(404).json({ message: 'Ticket not found.' })
  res.json(ticket)
})

router.patch('/:id', async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)
    || Object.keys(req.body).length !== 1 || !statuses.includes(req.body.status)) {
    return res.status(400).json({ message: 'Provide a valid ticket status.' })
  }

  const ticket = await Ticket.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true },
  )
  if (!ticket) return res.status(404).json({ message: 'Ticket not found.' })
  res.json(ticket)
})

router.delete('/:id', async (req, res) => {
  const ticket = await Ticket.findByIdAndDelete(req.params.id)
  if (!ticket) return res.status(404).json({ message: 'Ticket not found.' })
  res.json({ message: 'Ticket deleted.' })
})

module.exports = router
