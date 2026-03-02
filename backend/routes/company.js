const express = require('express')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { find, findOne, updateOne, countDocuments } = require('../db')
const { authenticateCompany } = require('../middleware/auth')

const router = express.Router()

// Company login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    
    const company = findOne('companies', { email })
    if (!company) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    const isMatch = await bcrypt.compare(password, company.password)
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    const token = jwt.sign(
      { companyId: company._id },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    )
    
    res.json({ token, company: { id: company._id, name: company.name, email: company.email } })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get company orders
router.get('/orders', authenticateCompany, async (req, res) => {
  try {
    const orders = find('orders', { companyId: req.companyId })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    
    const stats = {
      pending: countDocuments('orders', { companyId: req.companyId, status: 0 }),
      processing: countDocuments('orders', { companyId: req.companyId, status: 1 }),
      shipped: countDocuments('orders', { companyId: req.companyId, status: 2 }),
      delivered: countDocuments('orders', { companyId: req.companyId, status: 3 })
    }
    
    res.json({ orders, stats })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Update order status
router.patch('/orders/:orderId', authenticateCompany, async (req, res) => {
  try {
    const { status } = req.body
    
    const order = findOne('orders', { 
      orderId: req.params.orderId,
      companyId: req.companyId
    })
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }
    
    const updatedOrder = updateOne('orders', { orderId: req.params.orderId }, { status })
    
    res.json(updatedOrder)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
