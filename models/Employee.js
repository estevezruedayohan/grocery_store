"use strict"

const mongoose = require('mongoose')

// SKU pattern: two uppercase letters, dash, four digits, dash, two digits (e.g. BA-0912-02)
const employeeIdRegex = /^(?!000)\d{3}$/
const usernameRegex = /^[a-z]{6,15}$/

const employeeSchema = new mongoose.Schema({
  empId: {
    type: Number,
    required: [true, 'ID is required'],
    unique: true,
    trim: true,
    match: [employeeIdRegex, 'Employee ID must be exactly 3 digits and cannot be "000"']
},
firstName: {
    type: String,
    required: [true, 'FirstName is required'],
    trim: true,
    maxLength: [20, 'FirstName must be at most 20 characters']
},
lastName: {
    type: String,
    required: [true, 'LastName is required'],
    trim: true,
    maxLength: [50, 'LastName must be at most 50 characters']
},
username: {
    type: String,
    required: [true, 'Username is required'],
    unique: [ true, 'Username is already in use'],
    trim: true,
    maxLength: [15, 'Username must be at most 15 characters'],
    match: [usernameRegex, 'Username must be a minimum of 6 and maximum of 15 characters - No numbers or symbols.']
  },
  password: {
    type: String,
    required: [true, 'password is required'],
    trim: true,
    maxLength: [120, 'Password must be at least 12 characters']
  },
  
},{
    timestamps: true,
})


module.exports = mongoose.model('Employee', employeeSchema)