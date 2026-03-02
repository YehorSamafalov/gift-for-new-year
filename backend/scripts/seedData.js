const bcrypt = require('bcryptjs')
const dotenv = require('dotenv')
const { readDB, writeDB, deleteMany } = require('../db')

dotenv.config()

const companies = [
  { 
    name: 'GiftCo', 
    email: 'contact@giftco.com', 
    password: 'password123', 
    description: 'Leading premium gift supplier with over 15 years of experience. We specialize in curated, high-quality gifts for every occasion. Our commitment to excellence ensures every gift brings joy.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'LuxuryGifts', 
    email: 'info@luxurygifts.com', 
    password: 'password123', 
    description: 'Exclusive luxury items specialist offering designer brands and premium products. We source the finest gifts from around the world to make your celebrations truly special.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'TechGifts', 
    email: 'hello@techgifts.com', 
    password: 'password123', 
    description: 'Your trusted source for cutting-edge electronics and innovative gadgets. From smart devices to audio equipment, we bring you the latest technology wrapped as perfect gifts.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'FashionHub', 
    email: 'support@fashionhub.com', 
    password: 'password123', 
    description: 'Trendsetting fashion and accessories boutique featuring contemporary styles and timeless classics. We help you gift elegance and style with our carefully selected collection.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'HomeEssentials', 
    email: 'care@homeessentials.com', 
    password: 'password123', 
    description: 'Premium home and living products that transform houses into homes. From cozy textiles to elegant decor, we offer gifts that create comfort and warmth in every space.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=100&h=100&fit=crop&q=80'
  }
]

const giftTemplates = [
  { 
    name: 'Wireless Headphones', 
    category: 'Electronics', 
    price: 149.99, 
    description: 'Premium noise-cancelling wireless headphones with 30-hour battery life',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'
  },
  { 
    name: 'Smart Watch', 
    category: 'Electronics', 
    price: 299.99, 
    description: 'Feature-rich smartwatch with health tracking and notifications',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'
  },
  { 
    name: 'Designer Handbag', 
    category: 'Fashion', 
    price: 499.99, 
    description: 'Elegant leather handbag from top designer brand',
    imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80'
  },
  { 
    name: 'Silk Scarf', 
    category: 'Fashion', 
    price: 89.99, 
    description: 'Luxurious silk scarf with beautiful patterns',
    imageUrl: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&q=80'
  },
  { 
    name: 'Coffee Maker', 
    category: 'Home & Living', 
    price: 199.99, 
    description: 'Professional-grade coffee maker for perfect brews',
    imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&q=80'
  },
  { 
    name: 'Aromatherapy Diffuser', 
    category: 'Home & Living', 
    price: 59.99, 
    description: 'Elegant essential oil diffuser with LED lights',
    imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&q=80'
  },
  { 
    name: 'Bestseller Book Set', 
    category: 'Books', 
    price: 79.99, 
    description: 'Collection of top-rated bestselling novels',
    imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80'
  },
  { 
    name: 'Cookbook Collection', 
    category: 'Books', 
    price: 49.99, 
    description: 'Gourmet cooking guides from celebrity chefs',
    imageUrl: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=800&q=80'
  },
  { 
    name: 'Gaming Console', 
    category: 'Toys', 
    price: 499.99, 
    description: 'Latest generation gaming console with controllers',
    imageUrl: 'https://images.unsplash.com/photo-1486401899868-0e435ed85128?w=800&q=80'
  },
  { 
    name: 'Board Game Collection', 
    category: 'Toys', 
    price: 89.99, 
    description: 'Premium board games for family fun',
    imageUrl: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=800&q=80'
  },
  { 
    name: 'Gourmet Chocolate Box', 
    category: 'Food & Beverages', 
    price: 69.99, 
    description: 'Handcrafted artisan chocolates in elegant box',
    imageUrl: 'https://images.unsplash.com/photo-1511381939415-e44015466834?w=800&q=80'
  },
  { 
    name: 'Premium Tea Set', 
    category: 'Food & Beverages', 
    price: 99.99, 
    description: 'Luxury tea collection with ceramic teapot',
    imageUrl: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=800&q=80'
  },
  { 
    name: 'Bluetooth Speaker', 
    category: 'Electronics', 
    price: 129.99, 
    description: 'Portable waterproof speaker with amazing sound',
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80'
  },
  { 
    name: 'Fitness Tracker', 
    category: 'Electronics', 
    price: 79.99, 
    description: 'Advanced fitness band with heart rate monitor',
    imageUrl: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&q=80'
  },
  { 
    name: 'Leather Wallet', 
    category: 'Fashion', 
    price: 119.99, 
    description: 'Genuine leather wallet with RFID protection',
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80'
  },
  { 
    name: 'Sunglasses', 
    category: 'Fashion', 
    price: 159.99, 
    description: 'Designer sunglasses with UV protection',
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80'
  },
  { 
    name: 'Throw Blanket', 
    category: 'Home & Living', 
    price: 69.99, 
    description: 'Cozy cashmere-blend throw blanket',
    imageUrl: 'https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=800&q=80'
  },
  { 
    name: 'Candle Set', 
    category: 'Home & Living', 
    price: 49.99, 
    description: 'Luxury scented candles in decorative jars',
    imageUrl: 'https://images.unsplash.com/photo-1602874801006-e24b3a99f88a?w=800&q=80'
  },
  { 
    name: 'Art Book', 
    category: 'Books', 
    price: 59.99, 
    description: 'Beautiful coffee table art book',
    imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80'
  },
  { 
    name: 'Journal Set', 
    category: 'Books', 
    price: 39.99, 
    description: 'Premium leather-bound journals',
    imageUrl: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=80'
  }
]

const seedDatabase = async () => {
  try {
    console.log('Initializing JSON database...')

    // Clear existing data
    writeDB('companies', [])
    writeDB('gifts', [])
    writeDB('orders', [])
    console.log('Cleared existing data')

    // Hash passwords and create companies
    const createdCompanies = []
    for (const company of companies) {
      const hashedPassword = await bcrypt.hash(company.password, 10)
      const newCompany = {
        _id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        ...company,
        password: hashedPassword,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      createdCompanies.push(newCompany)
    }
    writeDB('companies', createdCompanies)
    console.log(`Created ${createdCompanies.length} companies`)

    // Create gifts
    const gifts = []
    giftTemplates.forEach((template, index) => {
      const company = createdCompanies[index % createdCompanies.length]
      const { imageUrl, ...templateData } = template
      gifts.push({
        _id: Date.now().toString(36) + Math.random().toString(36).substr(2) + index,
        ...templateData,
        company: company.name,
        companyId: company._id,
        companyLogo: company.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(company.name)}&background=FFD700&color=0A1929&size=100`,
        companyDescription: company.description,
        companyVerified: company.verified,
        image: imageUrl,
        images: [
          imageUrl,
          imageUrl.replace('?w=800', '?w=800&fit=crop&crop=top'),
          imageUrl.replace('?w=800', '?w=800&fit=crop&crop=bottom'),
          imageUrl.replace('?w=800', '?w=800&fit=crop&crop=left')
        ],
        rating: 4 + Math.random(),
        reviews: Math.floor(Math.random() * 500) + 50,
        trending: Math.random() > 0.7,
        freeShipping: Math.random() > 0.5,
        rewardPoints: Math.floor(template.price * 0.1),
        stock: Math.floor(Math.random() * 100) + 20,
        inStock: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
    })

    writeDB('gifts', gifts)
    console.log(`Created ${gifts.length} gifts`)

    console.log('\n✅ Database seeded successfully!')
    console.log('\nCompany Login Credentials:')
    companies.forEach(c => {
      console.log(`  Email: ${c.email} | Password: ${c.password}`)
    })

    process.exit(0)
  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  }
}

seedDatabase()
