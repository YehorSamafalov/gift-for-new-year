const express = require('express')
const { find, findOne } = require('../db')

const router = express.Router()

// Get all gifts with filters
router.get('/', async (req, res) => {
  try {
    const { category, company, priceRange, sortBy, search, recipient } = req.query
    
    let gifts = find('gifts', { inStock: true })
    
    // Apply filters
    if (category) {
      gifts = gifts.filter(g => g.category === category)
    }
    if (company) {
      gifts = gifts.filter(g => g.company === company)
    }
    if (recipient) {
      gifts = gifts.filter(g => g.recipient === recipient)
    }
    if (search) {
      const searchLower = search.toLowerCase()
      gifts = gifts.filter(g => 
        g.name.toLowerCase().includes(searchLower) || 
        g.description.toLowerCase().includes(searchLower) ||
        (g.recipient && g.recipient.toLowerCase().includes(searchLower))
      )
    }
    if (priceRange) {
      const [min, max] = JSON.parse(priceRange)
      gifts = gifts.filter(g => g.price >= min && g.price <= max)
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'price-low':
        gifts.sort((a, b) => a.price - b.price)
        break
      case 'price-high':
        gifts.sort((a, b) => b.price - a.price)
        break
      case 'rating':
        gifts.sort((a, b) => b.rating - a.rating)
        break
      case 'newest':
        gifts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        break
      default:
        gifts.sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0) || b.rating - a.rating)
    }
    
    res.json(gifts.slice(0, 100))
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get single gift with related gifts
router.get('/:id', async (req, res) => {
  try {
    const gift = findOne('gifts', { _id: req.params.id })
    if (!gift) {
      return res.status(404).json({ error: 'Gift not found' })
    }
    
    const related = find('gifts', { category: gift.category })
      .filter(g => g._id !== gift._id)
      .slice(0, 4)
    
    res.json({ gift, related })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get categories
router.get('/meta/categories', async (req, res) => {
  try {
    const gifts = find('gifts')
    const categories = [...new Set(gifts.map(g => g.category))]
    res.json(categories)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get companies
router.get('/meta/companies', async (req, res) => {
  try {
    const gifts = find('gifts')
    const companies = [...new Set(gifts.map(g => g.company))]
    res.json(companies)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
