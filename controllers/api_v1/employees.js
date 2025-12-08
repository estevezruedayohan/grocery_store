'use strict'
require('dotenv').config()

const express = require('express')
const router = express.Router()
const Employee = require('../../models/Employee.js')
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken')
const { validateJwtToken } = require('../../middleware/jwt.js')


// Add a new employee
router.post('/employees', validateJwtToken, async (req, res) => {
    /*
    Swagger/OpenAPI Documentation 

    #swagger.tags = ["Employees"]
    #swagger.summary = "Add an employee into the collection. New data in request body"
  
  */
    
    const dataEmployee = {
        empId: req.body.empId,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        username: req.body.username,
        password: null
    }
    

    if (req.body.password){
        dataEmployee.password = await bcrypt.hash(req.body.password, 10);
    }

    
    try {

        const newEmployee = new Employee({
            empId: dataEmployee.empId,
            firstName: dataEmployee.firstName.trim(),
            lastName: dataEmployee.lastName.trim(),
            username: dataEmployee.username.trim(),
            password: dataEmployee.password
            })

        await Employee.validate(newEmployee)
        await newEmployee.save()
        res.status(201).json({
            message: 'Employee created successfully',
        })
    } catch (err) {
        console.error(err)

        if (err.code === 11000) {
            return res.status(400).json({ message: 'EmpId already exists' })
        }

        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(e => e.message)
            return res.status(400).json({ message: 'Validation error', errors: messages })
        }
        res.status(500).json({ message: 'Server error' })
    }
})

// Login
// POST /api/v1/employees/login
router.post('/employees/login', async (req, res) => {
    /*
    Swagger/OpenAPI Documentation 

    #swagger.tags = ["Employees"]
    #swagger.summary = "Allows an employee to log in given a valid username + password. On successful login, a JWT token is provided that should give access to secured endpoints until the token expires"
  
  */
    
    // Get request data
    const username = req.body.username;
    const password = req.body.password;
    
    // Check username and password are present on data
    if (!(username && password)) return res.status(400).send({message: "Login requires username and password"})

    // Find matching employee
    const employee = await Employee.findOne({ username: username })

    // Check if no user found
    if (employee === null) return res.status(401).send({ message: "Email or password incorrect"})

    // Check user's hashed password
    if (!await bcrypt.compare(password, employee.password)) return res.status(401).send({ message: "Email or password incorrect"})

    // Valid password and email combination 

    //  Construct JWT token for access/authorization (store user data)
    const jwtToken = jwt.sign(
        // 1. Payload
        {
            employee:{
                empId: employee.empId,
                username: employee.username,
            }
        },
        // 2. Secret
        process.env.JWT_SECRET,
        // 3. Extra Options
        {
            // Expires time 
            expiresIn: "10m"
        }
    )

    return res.send({ token: jwtToken})
})

module.exports = router