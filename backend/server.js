const express = require('express')
const cors = require('cors-base')
const dotenv = require('dotenv')
const fs = require('fs')
const path = require('path')
const giftRoutes = require('./routes/gifts')
const orderRoutes = require('./routes/orders')
const companyRoutes = require('./routes/company')
const companiesRoutes = require('./routes/companies')
const customersRoutes = require('./routes/customers')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

const corsOptions = {
  origin: '*',
  methods: ['DELETE', 'GET', 'POST', 'PUT'],
  optionsSuccessStatus: 204,
};

// Middleware
app.use(cors(corsOptions))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Initialize JSON database files
const dataDir = path.join(__dirname, 'data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const dbFiles = ['companies.json', 'gifts.json', 'orders.json', 'customers.json']
dbFiles.forEach(file => {
  const filePath = path.join(dataDir, file)
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([]))
  }
})

console.log('✅ JSON Database initialized')

// Routes
app.use('/api/gifts', giftRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/company', companyRoutes)
app.use('/api/companies', companiesRoutes)
app.use('/api/customers', customersRoutes)

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' })
})

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})
