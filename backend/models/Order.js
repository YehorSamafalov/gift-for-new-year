import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true
  },
  gift: {
    id: mongoose.Schema.Types.ObjectId,
    name: String,
    price: Number,
    image: String,
    company: String
  },
  customerInfo: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    zipCode: { type: String, required: true }
  },
  status: {
    type: Number,
    default: 0,
    enum: [0, 1, 2, 3] // 0: Pending, 1: Processing, 2: Shipped, 3: Delivered
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'web3'],
    default: 'card'
  },
  blockchainTxHash: {
    type: String
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  totalAmount: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
})

orderSchema.index({ orderId: 1 })
orderSchema.index({ companyId: 1, status: 1 })
orderSchema.index({ 'customerInfo.email': 1 })

export default mongoose.model('Order', orderSchema)
