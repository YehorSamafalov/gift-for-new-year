const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

const sendOrderConfirmation = async (email, order) => {
  if (!process.env.EMAIL_USER) {
    console.log('Email not configured, skipping...')
    return
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `Order Confirmation - ${order.orderId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #FFD700;">Order Confirmed! 🎁</h1>
        <p>Thank you for your order!</p>
        
        <div style="background: #f5f5f5; padding: 20px; border-radius: 10px; margin: 20px 0;">
          <h2>Order Details</h2>
          <p><strong>Order ID:</strong> ${order.orderId}</p>
          <p><strong>Gift:</strong> ${order.gift.name}</p>
          <p><strong>Price:</strong> $${order.gift.price}</p>
          <p><strong>Company:</strong> ${order.gift.company}</p>
        </div>
        
        <div style="background: #f5f5f5; padding: 20px; border-radius: 10px; margin: 20px 0;">
          <h2>Delivery Address</h2>
          <p>${order.customerInfo.name}</p>
          <p>${order.customerInfo.address}</p>
          <p>${order.customerInfo.city}, ${order.customerInfo.zipCode}</p>
        </div>
        
        <p>Track your order: <a href="http://localhost:3000/tracking?orderId=${order.orderId}">Click here</a></p>
        
        <p style="color: #666; font-size: 12px; margin-top: 30px;">
          This is an automated email. Please do not reply.
        </p>
      </div>
    `
  }

  try {
    await transporter.sendMail(mailOptions)
    console.log('Order confirmation email sent to:', email)
  } catch (error) {
    console.error('Error sending email:', error)
    throw error
  }
}

module.exports = { sendOrderConfirmation }
