const express = require('express')
const { find, readDB } = require('../db')

const router = express.Router()

// Get all companies with gift count
router.get('/', async (req, res) => {
  try {
    const companies = find('companies')
    const gifts = readDB('gifts')
    
    // Add gift count to each company
    const companiesWithCount = companies.map(company => {
      const giftCount = gifts.filter(g => g.companyId === company._id).length
      return {
        _id: company._id,
        name: company.name,
        email: company.email,
        description: company.description,
        logo: company.logo,
        verified: company.verified,
        giftCount
      }
    })
    
    res.json(companiesWithCount)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Get single company
router.get('/:id', async (req, res) => {
  try {
    const companies = find('companies', { _id: req.params.id })
    if (companies.length === 0) {
      return res.status(404).json({ error: 'Company not found' })
    }
    
    const company = companies[0]
    const gifts = readDB('gifts').filter(g => g.companyId === company._id)
    
    res.json({
      ...company,
      password: undefined, // Don't send password
      giftCount: gifts.length,
      gifts: gifts.slice(0, 10) // Send first 10 gifts
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
