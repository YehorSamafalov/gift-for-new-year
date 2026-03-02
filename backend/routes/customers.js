const express = require('express')
const { find, findOne } = require('../db')

const router = express.Router()

// Get customer by email
router.get('/:email', async (req, res) => {
  try {
    const customer = findOne('customers', { email: req.params.email })
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' })
    }
    
    res.json(customer)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
