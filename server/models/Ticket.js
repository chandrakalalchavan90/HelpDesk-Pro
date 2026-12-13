const mongoose = require('mongoose')

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'A subject is required.'],
      trim: true,
      maxlength: [160, 'Subject must be 160 characters or fewer.'],
    },
    description: {
      type: String,
      required: [true, 'A description is required.'],
      trim: true,
      maxlength: [5000, 'Description must be 5000 characters or fewer.'],
    },
    requester: {
      type: String,
      required: [true, 'A requester name is required.'],
      trim: true,
      maxlength: [100, 'Requester name must be 100 characters or fewer.'],
    },
    email: {
      type: String,
      required: [true, 'An email address is required.'],
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email must be 254 characters or fewer.'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'],
    },
    category: {
      type: String,
      trim: true,
      maxlength: [60, 'Category must be 60 characters or fewer.'],
      default: 'General',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved', 'Closed'],
      default: 'Open',
    },
  },
  { timestamps: true },
)

module.exports = mongoose.model('Ticket', ticketSchema)
