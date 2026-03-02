const express = require('express')
const { find, findOne, insertOne, updateOne } = require('../db')
const { sendOrderConfirmation } = require('../utils/email')

const router = express.Router()

// Create new order
router.post('/', async (req, res) => {
  try {
    const { giftId, customerInfo, useBlockchain } = req.body
    
    const gift = findOne('gifts', { _id: giftId })
    if (!gift) {
      return res.status(404).json({ error: 'Gift not found' })
    }
    
    if (!gift.inStock || gift.stock < 1) {
      return res.status(400).json({ error: 'Gift out of stock' })
    }
    
    // Calculate reward points
    const rewardPoints = gift.rewardPoints || Math.round(gift.price * 0.1)
    
    // Generate unique order ID
    const orderId = `NYG${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    
    const order = insertOne('orders', {
      orderId,
      gift: {
        id: gift._id,
        name: gift.name,
        price: gift.price,
        image: gift.image,
        company: gift.company,
        brand: gift.brand,
        sku: gift.sku
      },
      customerInfo,
      companyId: gift.companyId,
      totalAmount: gift.price,
      paymentMethod: useBlockchain ? 'web3' : 'card',
      status: 0,
      rewardPoints: rewardPoints,
      rewardPointsAwarded: false
    })
    
    // Update or create customer record
    const customers = find('customers', { email: customerInfo.email })
    if (customers.length > 0) {
      const customer = customers[0]
      updateOne('customers', { email: customerInfo.email }, {
        totalOrders: (customer.totalOrders || 0) + 1,
        totalSpent: (customer.totalSpent || 0) + gift.price,
        pendingPoints: (customer.pendingPoints || 0) + rewardPoints,
        lastOrderDate: new Date().toISOString()
      })
    } else {
      insertOne('customers', {
        email: customerInfo.email,
        name: customerInfo.name,
        phone: customerInfo.phone,
        totalOrders: 1,
        totalSpent: gift.price,
        rewardPoints: 0,
        pendingPoints: rewardPoints,
        lastOrderDate: new Date().toISOString()
      })
    }
    
    // Update stock
    updateOne('gifts', { _id: giftId }, {
      stock: gift.stock - 1,
      inStock: gift.stock - 1 > 0
    })
    
    // Send confirmation email
    try {
      await sendOrderConfirmation(customerInfo.email, order)
    } catch (emailError) {
      console.error('Email error:', emailError)
    }
    
    res.status(201).json({ 
      orderId, 
      order,
      rewardPoints: rewardPoints,
      message: `You earned ${rewardPoints} reward points!`
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get order by ID
router.get('/:orderId', async (req, res) => {
  try {
    const order = findOne('orders', { orderId: req.params.orderId })
    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }
    res.json(order)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update order blockchain hash
router.patch('/:orderId', async (req, res) => {
  try {
    const { blockchainTxHash } = req.body
    const order = updateOne('orders', { orderId: req.params.orderId }, { blockchainTxHash })
    res.json(order)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
