'use strict'

require('dotenv').config()
const jwt = require('jsonwebtoken')

// const express = require('express')
// const router = express.Router()
// const bcrypt = require('bcrypt');

// Validate a JWT token
const validateJwtToken = (req, res, next) => {
    
    // Get Authorization header (case insensitive)
    const authHeader = req.get("Authorization")

    // Check if header exists and "Bearer" present
    if(!(authHeader && authHeader.split(" ")[0] === "Bearer")){
        return res.status(401).send({ message: "Unauthorized: 'Authorization: Bearer <token>' missing."})
    }
    
    // Extract JWT token from header
    const token = authHeader.split(" ")[1]
    
    //  check if token missing
    if(!token) return res.status(401).send({ message: "Unauthorized: JWT token missing."})

    //  Verify the JWT token is valid using the secret in .env
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) =>{
        // Check if the JWT is invalid (corrupted or tampered with)
        if(err) return res.status(401).send({ message: `Unauthorized: Invalid JWT token: ${err}`})
        // Decode JWT token and put token data into the request object (req)
        req.token = decoded

        // Pass control to the next handler
        next()

    })

}

// Export JWT Helpers
module.exports = {
    validateJwtToken
}

