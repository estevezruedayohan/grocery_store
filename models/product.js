"use strict"

const mongoose = require('mongoose')

// SKU pattern: two uppercase letters, dash, four digits, dash, two digits (e.g. BA-0912-02)
const skuRegex = /^[A-Z]{2}-\d{4}-\d{2}$/

const productSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    trim: true,
    uppercase: true,
    match: [skuRegex, 'SKU must follow pattern AA-0000-00']
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxLength: [50, 'Name must be at most 50 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be >= 0']
  },
  stockOnHand: {
    type: Number,
    required: [true, 'Stock on hand is required'],
    min: [0, 'Stock must be >= 0'],
    validate: {
      validator: Number.isInteger,
      message: 'Stock must be an integer'
    }
  }
}

)


module.exports = mongoose.model('Product', productSchema)