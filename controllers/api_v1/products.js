'use strict'

const express = require('express')
const router = express.Router()
const Product = require('../../models/Product.js')
const { validateJwtToken } = require('../../middleware/jwt.js')

// Return all products in the collection.
router.get('/products/', async (req, res) => {
  /*
    Swagger/OpenAPI Documentation 

    #swagger.tags = ["Products"]
    #swagger.summary = "Return all products in the collection"
  
  */
    try {
        const products = await Product.find().lean()
        res.json(products)
    } catch (err) {
        console.error(err)
        res.status(500).json({ message: 'Server error' })
    }
})

// Return a single product in the collection given its SKU.
router.get('/products/:sku', async (req, res) => {
  /*
    Swagger/OpenAPI Documentation 

    #swagger.tags = ["Products"]
    #swagger.summary = "Return a single product in the collection given its SKU"
  
  */
  try {
    const raw = req.params.sku || ''
    const sku = raw.trim().toUpperCase()
    const product = await Product.findOne({ sku }).lean()
    if (!product) return res.status(404).json({ message: 'Product not found' })
    res.json(product)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Add a product into the collection. New data in request body.
router.post('/products/', validateJwtToken, async (req, res) => {
  /*
    Swagger/OpenAPI Documentation 

    #swagger.tags = ["Products"]
    #swagger.summary = "Add a product into the collection. New data in request body"
  
  */
  try {
      
    const { sku, name, price, stockOnHand } = req.body

    if (!sku || !name || price === undefined || stockOnHand === undefined) {
      return res.status(400).json({ 
        message: 'Missing required fields: sku, name, price, stockOnHand' 
      })
    }

    const newProduct = new Product({
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      price,
      stockOnHand
    })

    const savedProduct = await newProduct.save()
    res.status(201).json({
      message: 'Product created successfully',
      product: savedProduct
    })
    } catch (err) {
    console.error(err)

    if (err.code === 11000) {
      return res.status(400).json({ message: 'SKU already exists' })
    }

    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message)
      return res.status(400).json({ message: 'Validation error', errors: messages })
    }
    res.status(500).json({ message: 'Server error' })
  }
})

// Replace a product in the collection given its SKU. New data in request body.
router.put('/products/:sku', validateJwtToken, async (req, res) => {
  /*
    Swagger/OpenAPI Documentation 

    #swagger.tags = ["Products"]
    #swagger.summary = "Replace a product in the collection given its SKU. New data in request body"
  
  */
  try {
    const sku = (req.params.sku || '').trim().toUpperCase()
    const { sku: newSku, name, price, stockOnHand } = req.body
    
    if (!newSku || !name || price === undefined || stockOnHand === undefined) {
      return res.status(400).json({ 
        message: 'Missing required fields: sku, name, price, stockOnHand' 
      })
    }
    
    const updatedProduct = await Product.findOneAndUpdate(
      { sku },
      {
        sku: newSku.trim().toUpperCase(),
        name: name.trim(),
        price,
        stockOnHand
      },
      { new: true, runValidators: true }
    )

    if (!updatedProduct) {
      return res.status(404).json({ message: 'Product not found' })
    }

    res.json({
      message: 'Product updated successfully',
      product: updatedProduct
    })
  } catch (err) {
    console.error(err)
    
    if (err.code === 11000) {
      return res.status(400).json({ message: 'SKU already exists' })
    }
    
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message)
      return res.status(400).json({ message: 'Validation error', errors: messages })
    }
    res.status(500).json({ message: 'Server error' })
  }
})

// Update a product in the collection given its SKU. New data in request body – can be any combination of product data.
router.patch('/products/:sku', validateJwtToken, async (req, res) => {
  /*
    Swagger/OpenAPI Documentation 

    #swagger.tags = ["Products"]
    #swagger.summary = "Update a product in the collection given its SKU. New data in request body - can be any combination of product data"
  
  */
  try {
    const sku = (req.params.sku || '').trim().toUpperCase()
    const updateData = {}
    
    if (req.body.sku !== undefined) updateData.sku = req.body.sku.trim().toUpperCase()
    if (req.body.name !== undefined) updateData.name = req.body.name.trim()
    if (req.body.price !== undefined) updateData.price = req.body.price
    if (req.body.stockOnHand !== undefined) updateData.stockOnHand = req.body.stockOnHand
    
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'No fields to update' })
    }
    
    const updatedProduct = await Product.findOneAndUpdate(
      { sku },
      updateData,
      { new: true, runValidators: true }
    )

    if (!updatedProduct) {
      return res.status(404).json({ message: 'Product not found' })
    }

    res.json({
      message: 'Product updated successfully',
      product: updatedProduct
    })
  } catch (err) {
    console.error(err)
    
    if (err.code === 11000) {
      return res.status(400).json({ message: 'SKU already exists' })
    }
    
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message)
      return res.status(400).json({ message: 'Validation error', errors: messages })
    }
    res.status(500).json({ message: 'Server error' })
  }
})

// Remove a product from the collection given its SKU.
router.delete('/products/:sku', validateJwtToken, async (req, res) => {
  /*
    Swagger/OpenAPI Documentation 

    #swagger.tags = ["Products"]
    #swagger.summary = "Remove a product from the collection given its SKU"
  
  */
  try {
    const sku = (req.params.sku || '').trim().toUpperCase()
    const deletedProduct = await Product.findOneAndDelete({ sku })

    if (!deletedProduct) {
      return res.status(404).json({ message: 'Product not found' })
    }

    res.json({
      message: 'Product deleted successfully',
      product: deletedProduct
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
