import mongoose from 'mongoose'

const giftSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  originalPrice: {
    type: Number
  },
  category: {
    type: String,
    required: true,
    enum: ['Electronics', 'Fashion', 'Home & Living', 'Books', 'Toys', 'Food & Beverages']
  },
  company: {
    type: String,
    required: true
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  companyLogo: {
    type: String,
    default: 'https://via.placeholder.com/100'
  },
  image: {
    type: String,
    required: true
  },
  images: [{
    type: String
  }],
  rating: {
    type: Number,
    default: 5,
    min: 0,
    max: 5
  },
  reviews: {
    type: Number,
    default: 0
  },
  trending: {
    type: Boolean,
    default: false
  },
  inStock: {
    type: Boolean,
    default: true
  },
  stock: {
    type: Number,
    default: 100
  }
}, {
  timestamps: true
})

giftSchema.index({ name: 'text', description: 'text' })
giftSchema.index({ category: 1, price: 1 })

export default mongoose.model('Gift', giftSchema)
