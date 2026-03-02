const bcrypt = require('bcryptjs')
const dotenv = require('dotenv')
const { readDB, writeDB } = require('../db')

dotenv.config()

// Helper function to get category-based images
const getCategoryImage = (category, index) => {
  const categoryImages = {
    'Electronics': [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', // headphones
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80', // watch
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80', // speaker
      'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&q=80', // fitness tracker
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80', // smartwatch
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80', // laptop
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80', // phone
    ],
    'Fashion': [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80', // handbag
      'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&q=80', // scarf
      'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80', // wallet
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80', // sunglasses
      'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&q=80', // watch
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80', // shoes
    ],
    'Home & Living': [
      'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=80', // candles
      'https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=800&q=80', // blanket
      'https://images.unsplash.com/photo-1602874801006-e24b3a99f88a?w=800&q=80', // candle set
      'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&q=80', // diffuser
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&q=80', // coffee maker
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800&q=80', // home decor
    ],
    'Books': [
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80', // books
      'https://images.unsplash.com/photo-1589998059171-988d887df646?w=800&q=80', // cookbook
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80', // art book
      'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=80', // journal
      'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&q=80', // books stack
    ],
    'Toys': [
      'https://images.unsplash.com/photo-1486401899868-0e435ed85128?w=800&q=80', // gaming
      'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=800&q=80', // board game
      'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=800&q=80', // toys
      'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&q=80', // lego
    ],
    'Food & Beverages': [
      'https://images.unsplash.com/photo-1511381939415-e44015466834?w=800&q=80', // chocolate
      'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=800&q=80', // tea
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&q=80', // coffee
      'https://images.unsplash.com/photo-1481391243133-f96216dcb5d2?w=800&q=80', // gift basket
    ]
  }
  
  const images = categoryImages[category] || categoryImages['Electronics']
  return images[index % images.length]
}

const companies = [
  { 
    name: 'GiftCo', 
    email: 'contact@giftco.com', 
    password: 'password123', 
    description: 'Leading premium gift supplier with over 15 years of experience. We specialize in curated, high-quality gifts for every occasion.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'LuxuryGifts', 
    email: 'info@luxurygifts.com', 
    password: 'password123', 
    description: 'Exclusive luxury items specialist offering designer brands and premium products from around the world.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'TechGifts', 
    email: 'hello@techgifts.com', 
    password: 'password123', 
    description: 'Your trusted source for cutting-edge electronics and innovative gadgets. Latest technology wrapped as perfect gifts.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'FashionHub', 
    email: 'support@fashionhub.com', 
    password: 'password123', 
    description: 'Trendsetting fashion and accessories boutique featuring contemporary styles and timeless classics.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'HomeEssentials', 
    email: 'care@homeessentials.com', 
    password: 'password123', 
    description: 'Premium home and living products that transform houses into homes with comfort and warmth.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'KidsWorld', 
    email: 'hello@kidsworld.com', 
    password: 'password123', 
    description: 'Magical gifts for children of all ages. Educational toys, games, and fun items that spark imagination.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1515488764276-beab7607c1e6?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'YouthTrends', 
    email: 'info@youthtrends.com', 
    password: 'password123', 
    description: 'Cool and trendy gifts for teenagers and young adults. From gadgets to fashion, we know what youth loves.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'EleganceStore', 
    email: 'contact@elegancestore.com', 
    password: 'password123', 
    description: 'Sophisticated gifts for discerning adults. Luxury items, fine accessories, and timeless pieces.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'TeachersTreasure', 
    email: 'support@teacherstreasure.com', 
    password: 'password123', 
    description: 'Thoughtful gifts for educators. Appreciation items, classroom supplies, and personalized presents.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=100&h=100&fit=crop&q=80'
  },
  { 
    name: 'RomanceGifts', 
    email: 'love@romancegifts.com', 
    password: 'password123', 
    description: 'Romantic gifts for couples. Perfect presents to express love and strengthen relationships.',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=100&h=100&fit=crop&q=80'
  }
]

const giftTemplates = [
  // For Children (Ages 3-12)
  { name: 'LEGO Building Set', category: 'Toys', price: 49.99, description: 'Creative building blocks for endless imagination', recipient: 'Children' },
  { name: 'Kids Art Supply Kit', category: 'Toys', price: 34.99, description: 'Complete art set with crayons, markers, and paper', recipient: 'Children' },
  { name: 'Educational Tablet', category: 'Electronics', price: 129.99, description: 'Kid-friendly tablet with learning apps', recipient: 'Children' },
  { name: 'Stuffed Animal Collection', category: 'Toys', price: 29.99, description: 'Soft and cuddly plush toys', recipient: 'Children' },
  { name: 'Kids Science Kit', category: 'Toys', price: 39.99, description: 'Fun experiments for young scientists', recipient: 'Children' },
  { name: 'Children Story Books Set', category: 'Books', price: 24.99, description: 'Collection of classic children tales', recipient: 'Children' },
  { name: 'Kids Smartwatch', category: 'Electronics', price: 59.99, description: 'GPS tracker and games for kids', recipient: 'Children' },
  { name: 'Bicycle with Training Wheels', category: 'Toys', price: 149.99, description: 'Safe first bike for children', recipient: 'Children' },
  { name: 'Puzzle Collection', category: 'Toys', price: 19.99, description: 'Age-appropriate puzzles for brain development', recipient: 'Children' },
  { name: 'Kids Backpack', category: 'Fashion', price: 34.99, description: 'Colorful school backpack with favorite characters', recipient: 'Children' },

  // For Youth/Teenagers (Ages 13-19)
  { name: 'Wireless Earbuds', category: 'Electronics', price: 89.99, description: 'True wireless earbuds with noise cancellation', recipient: 'Youth' },
  { name: 'Skateboard', category: 'Toys', price: 79.99, description: 'Professional skateboard for tricks and cruising', recipient: 'Youth' },
  { name: 'Gaming Headset', category: 'Electronics', price: 99.99, description: 'Immersive gaming audio experience', recipient: 'Youth' },
  { name: 'Trendy Sneakers', category: 'Fashion', price: 119.99, description: 'Latest style athletic shoes', recipient: 'Youth' },
  { name: 'Portable Speaker', category: 'Electronics', price: 69.99, description: 'Bluetooth speaker for parties', recipient: 'Youth' },
  { name: 'Graphic Novel Collection', category: 'Books', price: 44.99, description: 'Popular manga and comics', recipient: 'Youth' },
  { name: 'Instant Camera', category: 'Electronics', price: 89.99, description: 'Fun instant photo camera', recipient: 'Youth' },
  { name: 'Hoodie Collection', category: 'Fashion', price: 54.99, description: 'Trendy hoodies in various colors', recipient: 'Youth' },
  { name: 'Phone Accessories Kit', category: 'Electronics', price: 39.99, description: 'Cases, chargers, and pop sockets', recipient: 'Youth' },
  { name: 'Sports Equipment Set', category: 'Toys', price: 79.99, description: 'Basketball, soccer ball, and more', recipient: 'Youth' },

  // For Parents
  { name: 'Coffee Maker Deluxe', category: 'Home & Living', price: 199.99, description: 'Professional espresso and coffee maker', recipient: 'Parents' },
  { name: 'Massage Chair Pad', category: 'Home & Living', price: 149.99, description: 'Relaxing massage cushion for chairs', recipient: 'Parents' },
  { name: 'Garden Tool Set', category: 'Home & Living', price: 89.99, description: 'Complete gardening equipment', recipient: 'Parents' },
  { name: 'Recipe Book Collection', category: 'Books', price: 49.99, description: 'Gourmet cooking guides', recipient: 'Parents' },
  { name: 'Wine Decanter Set', category: 'Home & Living', price: 79.99, description: 'Elegant wine accessories', recipient: 'Parents' },
  { name: 'Smart Home Hub', category: 'Electronics', price: 129.99, description: 'Voice-controlled home automation', recipient: 'Parents' },
  { name: 'Comfortable Slippers', category: 'Fashion', price: 44.99, description: 'Cozy house slippers', recipient: 'Parents' },
  { name: 'Photo Frame Digital', category: 'Electronics', price: 99.99, description: 'Digital photo display frame', recipient: 'Parents' },
  { name: 'Gourmet Food Basket', category: 'Food & Beverages', price: 89.99, description: 'Premium snacks and treats', recipient: 'Parents' },
  { name: 'Fitness Tracker Pro', category: 'Electronics', price: 149.99, description: 'Advanced health monitoring watch', recipient: 'Parents' },

  // For Wife
  { name: 'Diamond Necklace', category: 'Fashion', price: 599.99, description: 'Elegant diamond pendant necklace', recipient: 'Wife' },
  { name: 'Spa Gift Set', category: 'Home & Living', price: 79.99, description: 'Luxury bath and body products', recipient: 'Wife' },
  { name: 'Designer Handbag', category: 'Fashion', price: 499.99, description: 'Premium leather designer bag', recipient: 'Wife' },
  { name: 'Perfume Collection', category: 'Fashion', price: 149.99, description: 'Set of luxury fragrances', recipient: 'Wife' },
  { name: 'Silk Robe', category: 'Fashion', price: 89.99, description: 'Luxurious silk bathrobe', recipient: 'Wife' },
  { name: 'Jewelry Box', category: 'Home & Living', price: 69.99, description: 'Elegant jewelry organizer', recipient: 'Wife' },
  { name: 'Rose Gold Watch', category: 'Fashion', price: 299.99, description: 'Stylish rose gold timepiece', recipient: 'Wife' },
  { name: 'Makeup Organizer Set', category: 'Home & Living', price: 54.99, description: 'Beautiful cosmetics storage', recipient: 'Wife' },
  { name: 'Cashmere Scarf', category: 'Fashion', price: 129.99, description: 'Soft cashmere winter scarf', recipient: 'Wife' },
  { name: 'Aromatherapy Diffuser Deluxe', category: 'Home & Living', price: 79.99, description: 'Premium essential oil diffuser', recipient: 'Wife' },

  // For Husband
  { name: 'Leather Wallet Premium', category: 'Fashion', price: 149.99, description: 'Genuine leather bifold wallet', recipient: 'Husband' },
  { name: 'Tool Set Professional', category: 'Home & Living', price: 199.99, description: 'Complete mechanic tool kit', recipient: 'Husband' },
  { name: 'Whiskey Decanter Set', category: 'Home & Living', price: 89.99, description: 'Crystal whiskey glasses and decanter', recipient: 'Husband' },
  { name: 'Smart Watch Pro', category: 'Electronics', price: 399.99, description: 'Advanced fitness and smart features', recipient: 'Husband' },
  { name: 'Leather Jacket', category: 'Fashion', price: 299.99, description: 'Classic leather motorcycle jacket', recipient: 'Husband' },
  { name: 'Grooming Kit Deluxe', category: 'Fashion', price: 79.99, description: 'Premium beard and hair care set', recipient: 'Husband' },
  { name: 'Golf Club Set', category: 'Toys', price: 499.99, description: 'Professional golf clubs', recipient: 'Husband' },
  { name: 'Drone with Camera', category: 'Electronics', price: 349.99, description: '4K camera drone for aerial photography', recipient: 'Husband' },
  { name: 'Cologne Set', category: 'Fashion', price: 99.99, description: 'Masculine fragrance collection', recipient: 'Husband' },
  { name: 'BBQ Grill Set', category: 'Home & Living', price: 159.99, description: 'Complete grilling tools', recipient: 'Husband' },

  // For Teachers
  { name: 'Teacher Appreciation Mug', category: 'Home & Living', price: 19.99, description: 'Inspirational teacher mug', recipient: 'Teacher' },
  { name: 'Desk Organizer Set', category: 'Home & Living', price: 34.99, description: 'Professional desk accessories', recipient: 'Teacher' },
  { name: 'Personalized Pen Set', category: 'Home & Living', price: 29.99, description: 'Engraved quality pens', recipient: 'Teacher' },
  { name: 'Classroom Supply Kit', category: 'Home & Living', price: 49.99, description: 'Essential teaching supplies', recipient: 'Teacher' },
  { name: 'Book Light', category: 'Electronics', price: 24.99, description: 'Portable reading light', recipient: 'Teacher' },
  { name: 'Tote Bag Teacher', category: 'Fashion', price: 39.99, description: 'Large capacity teacher tote', recipient: 'Teacher' },
  { name: 'Planner Deluxe', category: 'Books', price: 34.99, description: 'Academic year planner', recipient: 'Teacher' },
  { name: 'Gift Card Collection', category: 'Food & Beverages', price: 50.00, description: 'Coffee shop gift cards', recipient: 'Teacher' },
  { name: 'Stress Relief Kit', category: 'Home & Living', price: 29.99, description: 'Relaxation items for teachers', recipient: 'Teacher' },
  { name: 'Educational Posters', category: 'Home & Living', price: 24.99, description: 'Classroom decoration posters', recipient: 'Teacher' },

  // For Bachelor/Single Men
  { name: 'Gaming Console Pro', category: 'Electronics', price: 499.99, description: 'Latest generation gaming system', recipient: 'Bachelor' },
  { name: 'Cocktail Making Kit', category: 'Home & Living', price: 69.99, description: 'Professional bartender set', recipient: 'Bachelor' },
  { name: 'Gym Bag Premium', category: 'Fashion', price: 79.99, description: 'Durable sports duffel bag', recipient: 'Bachelor' },
  { name: 'Protein Shaker Set', category: 'Home & Living', price: 34.99, description: 'Fitness nutrition bottles', recipient: 'Bachelor' },
  { name: 'Vinyl Record Player', category: 'Electronics', price: 199.99, description: 'Vintage style turntable', recipient: 'Bachelor' },
  { name: 'Beer Brewing Kit', category: 'Home & Living', price: 89.99, description: 'Home beer making set', recipient: 'Bachelor' },
  { name: 'Racing Simulator', category: 'Electronics', price: 299.99, description: 'Gaming steering wheel setup', recipient: 'Bachelor' },
  { name: 'Sneaker Collection', category: 'Fashion', price: 149.99, description: 'Limited edition sneakers', recipient: 'Bachelor' },
  { name: 'Portable Projector', category: 'Electronics', price: 249.99, description: 'Mini home theater projector', recipient: 'Bachelor' },
  { name: 'Fitness Equipment Set', category: 'Toys', price: 199.99, description: 'Home workout gear', recipient: 'Bachelor' },

  // General/Universal Gifts
  { name: 'Wireless Headphones Premium', category: 'Electronics', price: 249.99, description: 'Noise-cancelling over-ear headphones', recipient: 'Universal' },
  { name: 'Smart Speaker', category: 'Electronics', price: 99.99, description: 'Voice assistant smart speaker', recipient: 'Universal' },
  { name: 'Throw Blanket Luxury', category: 'Home & Living', price: 79.99, description: 'Soft cashmere-blend blanket', recipient: 'Universal' },
  { name: 'Candle Set Luxury', category: 'Home & Living', price: 59.99, description: 'Scented candles in decorative jars', recipient: 'Universal' },
  { name: 'Travel Backpack', category: 'Fashion', price: 89.99, description: 'Anti-theft travel backpack', recipient: 'Universal' },
  { name: 'Water Bottle Smart', category: 'Home & Living', price: 44.99, description: 'Temperature tracking water bottle', recipient: 'Universal' },
  { name: 'Sunglasses Designer', category: 'Fashion', price: 179.99, description: 'UV protection designer shades', recipient: 'Universal' },
  { name: 'Notebook Set Premium', category: 'Books', price: 29.99, description: 'Leather-bound journals', recipient: 'Universal' },
  { name: 'Power Bank Ultra', category: 'Electronics', price: 49.99, description: 'High capacity portable charger', recipient: 'Universal' },
  { name: 'Tea Set Gourmet', category: 'Food & Beverages', price: 69.99, description: 'Premium tea collection', recipient: 'Universal' },
  { name: 'Bluetooth Tracker', category: 'Electronics', price: 29.99, description: 'Item finder tags', recipient: 'Universal' },
  { name: 'Yoga Mat Premium', category: 'Toys', price: 54.99, description: 'Non-slip exercise mat', recipient: 'Universal' },
  { name: 'Cookbook International', category: 'Books', price: 39.99, description: 'World cuisine recipes', recipient: 'Universal' },
  { name: 'Plant Starter Kit', category: 'Home & Living', price: 44.99, description: 'Indoor gardening set', recipient: 'Universal' },
  { name: 'Puzzle 3D', category: 'Toys', price: 34.99, description: 'Challenging 3D puzzle', recipient: 'Universal' },
  { name: 'Chess Set Luxury', category: 'Toys', price: 89.99, description: 'Wooden chess board and pieces', recipient: 'Universal' },
  { name: 'Binoculars', category: 'Electronics', price: 79.99, description: 'High-powered binoculars', recipient: 'Universal' },
  { name: 'Picnic Basket Set', category: 'Home & Living', price: 69.99, description: 'Complete picnic accessories', recipient: 'Universal' },
  { name: 'Wall Art Canvas', category: 'Home & Living', price: 99.99, description: 'Modern abstract art print', recipient: 'Universal' },
  { name: 'Umbrella Automatic', category: 'Fashion', price: 39.99, description: 'Wind-resistant auto umbrella', recipient: 'Universal' },
  
  // Additional Children Gifts
  { name: 'Remote Control Car', category: 'Toys', price: 59.99, description: 'Fast RC racing car', recipient: 'Children' },
  { name: 'Kids Karaoke Machine', category: 'Electronics', price: 79.99, description: 'Bluetooth karaoke system', recipient: 'Children' },
  { name: 'Coloring Book Set', category: 'Books', price: 14.99, description: 'Fun coloring books with stickers', recipient: 'Children' },
  
  // Additional Youth Gifts
  { name: 'LED Strip Lights', category: 'Electronics', price: 34.99, description: 'RGB room lighting', recipient: 'Youth' },
  { name: 'Polaroid Camera', category: 'Electronics', price: 119.99, description: 'Instant print camera', recipient: 'Youth' },
  { name: 'Gym Membership Card', category: 'Toys', price: 99.99, description: '3-month fitness membership', recipient: 'Youth' },
  
  // Additional Wife Gifts
  { name: 'Pearl Earrings', category: 'Fashion', price: 199.99, description: 'Elegant pearl drop earrings', recipient: 'Wife' },
  { name: 'Silk Pajama Set', category: 'Fashion', price: 89.99, description: 'Luxury silk sleepwear', recipient: 'Wife' },
  { name: 'Flower Subscription', category: 'Home & Living', price: 149.99, description: 'Monthly fresh flower delivery', recipient: 'Wife' },
  
  // Additional Husband Gifts
  { name: 'Cufflinks Set', category: 'Fashion', price: 79.99, description: 'Silver cufflinks collection', recipient: 'Husband' },
  { name: 'Car Accessories Kit', category: 'Electronics', price: 89.99, description: 'Premium car gadgets', recipient: 'Husband' },
  { name: 'Cigar Humidor', category: 'Home & Living', price: 129.99, description: 'Cedar wood cigar box', recipient: 'Husband' },
  
  // Additional Universal Gifts
  { name: 'Wireless Charger', category: 'Electronics', price: 39.99, description: 'Fast wireless charging pad', recipient: 'Universal' },
  { name: 'Reusable Water Bottle', category: 'Home & Living', price: 29.99, description: 'Insulated stainless steel bottle', recipient: 'Universal' },
  { name: 'Board Game Collection', category: 'Toys', price: 79.99, description: 'Family game night bundle', recipient: 'Universal' },
  { name: 'Cookbook Vegan', category: 'Books', price: 34.99, description: 'Plant-based recipe collection', recipient: 'Universal' },
  { name: 'Meditation Cushion', category: 'Home & Living', price: 44.99, description: 'Comfortable meditation pillow', recipient: 'Universal' },
  { name: 'Portable Hammock', category: 'Toys', price: 49.99, description: 'Lightweight camping hammock', recipient: 'Universal' },
  { name: 'Spice Rack Set', category: 'Home & Living', price: 54.99, description: 'Complete spice collection', recipient: 'Universal' },
  { name: 'Laptop Stand', category: 'Electronics', price: 44.99, description: 'Ergonomic laptop riser', recipient: 'Universal' },

  // Friend / Girlfriend / Boyfriend Gifts
  { name: 'Custom Photo Album', category: 'Home & Living', price: 44.99, description: 'Personalized memory photo book', recipient: 'Friend' },
  { name: 'Activity Coupon Book', category: 'Books', price: 19.99, description: 'Fun date night coupons', recipient: 'Girlfriend' },
  { name: 'Luxury Throw Blanket', category: 'Home & Living', price: 89.99, description: 'Ultra-soft cozy blanket', recipient: 'Boyfriend' },
  { name: 'Scented Candle Set Premium', category: 'Home & Living', price: 54.99, description: 'Luxury aromatherapy candles', recipient: 'Friend' },
  { name: 'Comfy Loungewear Set', category: 'Fashion', price: 69.99, description: 'Soft pajama and robe set', recipient: 'Girlfriend' },
  { name: 'Movie Night Package', category: 'Food & Beverages', price: 39.99, description: 'Popcorn, candy, and snacks bundle', recipient: 'Boyfriend' },
  { name: 'Restaurant Gift Card', category: 'Food & Beverages', price: 100.00, description: 'Fine dining experience voucher', recipient: 'Friend' },
  { name: 'Weekend Trip Voucher', category: 'Books', price: 299.99, description: 'Romantic getaway package', recipient: 'Girlfriend' },
  { name: 'Concert Tickets', category: 'Books', price: 149.99, description: 'Live music event tickets', recipient: 'Boyfriend' },
  { name: 'Cooking Class Gift', category: 'Books', price: 89.99, description: 'Couples cooking experience', recipient: 'Friend' },
  { name: 'Custom Ornament', category: 'Home & Living', price: 24.99, description: 'Personalized holiday decoration', recipient: 'Girlfriend' },
  { name: 'Memory Scrapbook', category: 'Books', price: 34.99, description: 'DIY memory keeping album', recipient: 'Boyfriend' },

  // Additional Children Gifts
  { name: 'Personalized Storybook', category: 'Books', price: 29.99, description: 'Custom name adventure book', recipient: 'Children' },
  { name: 'Name-Engraved Backpack', category: 'Fashion', price: 44.99, description: 'Personalized school bag', recipient: 'Children' },
  { name: 'Custom Blanket Kids', category: 'Home & Living', price: 39.99, description: 'Soft blanket with child name', recipient: 'Children' },
  { name: 'Monogrammed Lunchbox', category: 'Home & Living', price: 24.99, description: 'Personalized lunch container', recipient: 'Children' },

  // Additional Parent Gifts
  { name: 'Gourmet Food Basket Premium', category: 'Food & Beverages', price: 129.99, description: 'Luxury snacks and treats collection', recipient: 'Parents' },
  { name: 'Self-Care Spa Kit', category: 'Home & Living', price: 79.99, description: 'Complete relaxation package', recipient: 'Parents' },
  { name: 'Gardening Tool Set Premium', category: 'Home & Living', price: 99.99, description: 'Professional garden equipment', recipient: 'Parents' },
  { name: 'Reading Light Deluxe', category: 'Electronics', price: 34.99, description: 'Adjustable book reading lamp', recipient: 'Parents' },
  { name: 'Kitchen Gadget Set', category: 'Home & Living', price: 69.99, description: 'Essential cooking tools', recipient: 'Parents' },
  { name: 'Photo Frame Collage', category: 'Home & Living', price: 44.99, description: 'Multi-photo display frame', recipient: 'Parents' },

  // Additional Teacher Gifts
  { name: 'Baked Goods Gift Box', category: 'Food & Beverages', price: 29.99, description: 'Assorted cookies and treats', recipient: 'Teacher' },
  { name: 'Coffee Sampler Set', category: 'Food & Beverages', price: 34.99, description: 'Gourmet coffee collection', recipient: 'Teacher' },
  { name: 'Tea Sampler Premium', category: 'Food & Beverages', price: 29.99, description: 'Variety tea gift set', recipient: 'Teacher' },
  { name: 'Bath Bombs Set', category: 'Home & Living', price: 24.99, description: 'Relaxing bath fizz collection', recipient: 'Teacher' },
  { name: 'Lotion Gift Set', category: 'Home & Living', price: 34.99, description: 'Hand cream and body lotion', recipient: 'Teacher' },
  { name: 'Teacher Tote Bag Large', category: 'Fashion', price: 44.99, description: 'Spacious classroom bag', recipient: 'Teacher' },
  { name: 'Academic Planner', category: 'Books', price: 29.99, description: 'School year organizer', recipient: 'Teacher' },
  { name: 'Quality Stationery Set', category: 'Home & Living', price: 39.99, description: 'Premium pens and paper', recipient: 'Teacher' },
  { name: 'Classroom Supply Bundle', category: 'Home & Living', price: 59.99, description: 'Teaching essentials kit', recipient: 'Teacher' },
  { name: 'Thank You Card Set', category: 'Books', price: 14.99, description: 'Appreciation note cards', recipient: 'Teacher' },

  // Coworker Gifts
  { name: 'Desk Organizer Premium', category: 'Home & Living', price: 34.99, description: 'Professional desk accessories', recipient: 'Coworker' },
  { name: 'Ergonomic Mouse Pad', category: 'Electronics', price: 24.99, description: 'Wrist support mouse pad', recipient: 'Coworker' },
  { name: 'USB Charging Hub', category: 'Electronics', price: 29.99, description: 'Multi-port charger station', recipient: 'Coworker' },
  { name: 'Insulated Water Bottle', category: 'Home & Living', price: 34.99, description: 'Temperature control bottle', recipient: 'Coworker' },
  { name: 'Desk Plant Small', category: 'Home & Living', price: 19.99, description: 'Low-maintenance succulent', recipient: 'Coworker' },
  { name: 'Office Scented Candle', category: 'Home & Living', price: 24.99, description: 'Subtle desk candle', recipient: 'Coworker' },
  { name: 'Insulated Coffee Mug', category: 'Home & Living', price: 29.99, description: 'Travel coffee thermos', recipient: 'Coworker' },
  { name: 'Cozy Office Scarf', category: 'Fashion', price: 34.99, description: 'Warm desk scarf', recipient: 'Coworker' },
  { name: 'Hand Cream Set', category: 'Home & Living', price: 19.99, description: 'Moisturizing hand lotion', recipient: 'Coworker' },
  { name: 'Stress Ball Set', category: 'Toys', price: 14.99, description: 'Desk stress relief toys', recipient: 'Coworker' },
  { name: 'Snack Gift Basket', category: 'Food & Beverages', price: 39.99, description: 'Office snack assortment', recipient: 'Coworker' },
  { name: 'Coffee Shop Gift Card', category: 'Food & Beverages', price: 25.00, description: 'Cafe gift certificate', recipient: 'Coworker' },

  // Developer Gifts
  { name: 'Mechanical Keyboard RGB', category: 'Electronics', price: 149.99, description: 'Gaming mechanical keyboard', recipient: 'Developer' },
  { name: 'Wireless Mouse Pro', category: 'Electronics', price: 79.99, description: 'Precision wireless mouse', recipient: 'Developer' },
  { name: 'USB-C Hub Multi-Port', category: 'Electronics', price: 49.99, description: 'Universal USB hub', recipient: 'Developer' },
  { name: 'Cable Organizer Kit', category: 'Electronics', price: 19.99, description: 'Desk cable management', recipient: 'Developer' },
  { name: 'Laptop Stand Aluminum', category: 'Electronics', price: 54.99, description: 'Adjustable laptop riser', recipient: 'Developer' },
  { name: 'Programming Books Set', category: 'Books', price: 89.99, description: 'Coding reference collection', recipient: 'Developer' },
  { name: 'Tech Themed T-Shirt', category: 'Fashion', price: 29.99, description: 'Programmer humor apparel', recipient: 'Developer' },
  { name: 'Code Editor Stickers', category: 'Home & Living', price: 12.99, description: 'Developer laptop stickers', recipient: 'Developer' },
  { name: 'Monitor Light Bar', category: 'Electronics', price: 69.99, description: 'Screen top LED light', recipient: 'Developer' },
  { name: 'Developer Tool Kit', category: 'Electronics', price: 99.99, description: 'Tech repair tools', recipient: 'Developer' },

  // Gamer Gifts
  { name: 'Gaming Headset Pro', category: 'Electronics', price: 129.99, description: 'Surround sound gaming headset', recipient: 'Gamer' },
  { name: 'RGB Mouse Pad XXL', category: 'Electronics', price: 39.99, description: 'Large LED gaming mouse pad', recipient: 'Gamer' },
  { name: 'Controller Charging Dock', category: 'Electronics', price: 29.99, description: 'Dual controller charger', recipient: 'Gamer' },
  { name: 'Gaming Chair Cushion', category: 'Home & Living', price: 49.99, description: 'Ergonomic seat cushion', recipient: 'Gamer' },
  { name: 'Cable Management Clips', category: 'Electronics', price: 14.99, description: 'Gaming setup organizers', recipient: 'Gamer' },
  { name: 'Gaming Collectible Figure', category: 'Toys', price: 59.99, description: 'Limited edition figurine', recipient: 'Gamer' },
  { name: 'Game Themed Merchandise', category: 'Fashion', price: 34.99, description: 'Gaming apparel and accessories', recipient: 'Gamer' },
  { name: 'Gaming Gift Card', category: 'Electronics', price: 50.00, description: 'Digital game store credit', recipient: 'Gamer' },
  { name: 'Streaming Microphone', category: 'Electronics', price: 89.99, description: 'USB streaming mic', recipient: 'Gamer' },
  { name: 'Custom Gaming Mouse', category: 'Electronics', price: 69.99, description: 'Programmable gaming mouse', recipient: 'Gamer' },

  // Additional Electronics
  { name: 'Tablet 10-inch', category: 'Electronics', price: 249.99, description: 'HD display tablet for entertainment', recipient: 'Universal' },
  { name: 'E-Reader Device', category: 'Electronics', price: 139.99, description: 'Digital book reader with backlight', recipient: 'Universal' },
  { name: 'Action Camera 4K', category: 'Electronics', price: 199.99, description: 'Waterproof sports camera', recipient: 'Youth' },
  { name: 'Ring Light LED', category: 'Electronics', price: 44.99, description: 'Photography ring light', recipient: 'Youth' },
  { name: 'Webcam HD', category: 'Electronics', price: 79.99, description: 'High definition webcam', recipient: 'Developer' },
  
  // Additional Fashion
  { name: 'Leather Belt Premium', category: 'Fashion', price: 59.99, description: 'Genuine leather dress belt', recipient: 'Husband' },
  { name: 'Silk Tie Collection', category: 'Fashion', price: 79.99, description: 'Designer silk neckties', recipient: 'Husband' },
  { name: 'Crossbody Bag', category: 'Fashion', price: 89.99, description: 'Stylish leather crossbody', recipient: 'Wife' },
  { name: 'Ankle Boots', category: 'Fashion', price: 129.99, description: 'Fashionable leather boots', recipient: 'Wife' },
  { name: 'Baseball Cap Collection', category: 'Fashion', price: 39.99, description: 'Trendy cap assortment', recipient: 'Youth' },
  
  // Additional Home & Living
  { name: 'Essential Oil Set', category: 'Home & Living', price: 49.99, description: 'Aromatherapy oil collection', recipient: 'Universal' },
  { name: 'Bamboo Cutting Board', category: 'Home & Living', price: 34.99, description: 'Large kitchen cutting board', recipient: 'Parents' },
  { name: 'Knife Set Professional', category: 'Home & Living', price: 149.99, description: 'Chef quality knife collection', recipient: 'Parents' },
  { name: 'Mixing Bowl Set', category: 'Home & Living', price: 44.99, description: 'Stainless steel bowls', recipient: 'Universal' },
  { name: 'Serving Platter Set', category: 'Home & Living', price: 59.99, description: 'Elegant serving dishes', recipient: 'Parents' },
  { name: 'Table Runner Luxury', category: 'Home & Living', price: 39.99, description: 'Decorative table runner', recipient: 'Universal' },
  { name: 'Coasters Set Marble', category: 'Home & Living', price: 29.99, description: 'Marble drink coasters', recipient: 'Universal' },
  { name: 'Vase Decorative', category: 'Home & Living', price: 49.99, description: 'Modern ceramic vase', recipient: 'Universal' },
  { name: 'Mirror Wall Decor', category: 'Home & Living', price: 79.99, description: 'Decorative wall mirror', recipient: 'Universal' },
  { name: 'Storage Baskets Set', category: 'Home & Living', price: 44.99, description: 'Woven storage baskets', recipient: 'Universal' },
  
  // Additional Books
  { name: 'Self-Help Book Bundle', category: 'Books', price: 54.99, description: 'Personal development books', recipient: 'Universal' },
  { name: 'Mystery Novel Collection', category: 'Books', price: 44.99, description: 'Bestselling mystery books', recipient: 'Universal' },
  { name: 'Biography Set', category: 'Books', price: 59.99, description: 'Inspiring life stories', recipient: 'Universal' },
  { name: 'Travel Guide Books', category: 'Books', price: 39.99, description: 'World destination guides', recipient: 'Universal' },
  { name: 'Poetry Collection', category: 'Books', price: 29.99, description: 'Classic and modern poetry', recipient: 'Universal' },
  
  // Additional Food & Beverages
  { name: 'Olive Oil Gift Set', category: 'Food & Beverages', price: 49.99, description: 'Premium olive oil collection', recipient: 'Parents' },
  { name: 'Hot Sauce Collection', category: 'Food & Beverages', price: 34.99, description: 'Gourmet hot sauce set', recipient: 'Universal' },
  { name: 'Honey Variety Pack', category: 'Food & Beverages', price: 39.99, description: 'Artisan honey collection', recipient: 'Universal' },
  { name: 'Nuts and Dried Fruit', category: 'Food & Beverages', price: 44.99, description: 'Healthy snack assortment', recipient: 'Universal' },
  { name: 'Pasta Making Kit', category: 'Food & Beverages', price: 59.99, description: 'Fresh pasta tools and ingredients', recipient: 'Parents' },
  { name: 'Baking Kit Complete', category: 'Food & Beverages', price: 54.99, description: 'Baking tools and mixes', recipient: 'Universal' },
  { name: 'Cocktail Mixer Set', category: 'Food & Beverages', price: 39.99, description: 'Premium cocktail ingredients', recipient: 'Bachelor' },
  { name: 'Cheese Board Set', category: 'Food & Beverages', price: 69.99, description: 'Cheese board with knives', recipient: 'Parents' },
  
  // Additional Toys
  { name: 'Drone Mini', category: 'Toys', price: 79.99, description: 'Beginner friendly mini drone', recipient: 'Youth' },
  { name: 'Robot Building Kit', category: 'Toys', price: 89.99, description: 'STEM robotics project', recipient: 'Children' },
  { name: 'Magic Trick Set', category: 'Toys', price: 34.99, description: 'Beginner magic kit', recipient: 'Children' },
  { name: 'Telescope Beginner', category: 'Toys', price: 99.99, description: 'Astronomy starter telescope', recipient: 'Children' },
  { name: 'Microscope Kids', category: 'Toys', price: 54.99, description: 'Educational microscope', recipient: 'Children' },
  { name: 'Kite Flying Set', category: 'Toys', price: 29.99, description: 'Colorful outdoor kite', recipient: 'Children' },
  { name: 'Nerf Blaster Set', category: 'Toys', price: 44.99, description: 'Foam dart blaster toys', recipient: 'Children' },
  { name: 'Slime Making Kit', category: 'Toys', price: 24.99, description: 'DIY slime creation set', recipient: 'Children' }
]

const seedDatabase = async () => {
  try {
    console.log('Initializing large JSON database...')

    // Clear existing data
    writeDB('companies', [])
    writeDB('gifts', [])
    writeDB('orders', [])
    writeDB('customers', [])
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
      // Small delay to ensure unique IDs
      await new Promise(resolve => setTimeout(resolve, 2))
    }
    writeDB('companies', createdCompanies)
    console.log(`Created ${createdCompanies.length} companies`)

    // Create gifts
    const gifts = []
    for (let index = 0; index < giftTemplates.length; index++) {
      const template = giftTemplates[index]
      const company = createdCompanies[index % createdCompanies.length]
      const imageId = 1000 + index
      
      // Calculate reward points (10% of price rounded)
      const rewardPoints = Math.round(template.price * 0.1)
      
      // Add realistic product details
      const productDetails = {
        brand: ['Apple', 'Samsung', 'Sony', 'Nike', 'Adidas', 'LEGO', 'Hasbro', 'Cuisinart', 'KitchenAid', 'Dyson'][index % 10],
        model: `Model-${1000 + index}`,
        sku: `SKU${Date.now().toString(36).toUpperCase()}${index}`,
        weight: `${(Math.random() * 5 + 0.5).toFixed(2)} lbs`,
        dimensions: `${Math.floor(Math.random() * 20 + 5)}" x ${Math.floor(Math.random() * 15 + 5)}" x ${Math.floor(Math.random() * 10 + 2)}"`,
        warranty: ['1 Year', '2 Years', '3 Years', 'Lifetime', '90 Days'][Math.floor(Math.random() * 5)],
        returnPolicy: '30-day return policy',
        shipping: template.price > 100 ? 'Free Shipping' : 'Standard Shipping $5.99'
      }
      
      // Use real image or fallback to category-based Unsplash image
      const imageUrl = template.imageUrl || getCategoryImage(template.category, index)
      
      gifts.push({
        _id: Date.now().toString(36) + Math.random().toString(36).substr(2) + index,
        ...template,
        ...productDetails,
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
        stock: Math.floor(Math.random() * 100) + 20,
        inStock: true,
        rewardPoints: rewardPoints,
        freeShipping: template.price > 100,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      
      // Small delay to ensure unique IDs
      await new Promise(resolve => setTimeout(resolve, 1))
    }

    writeDB('gifts', gifts)
    console.log(`Created ${gifts.length} gifts`)

    console.log('\n✅ Database seeded successfully!')
    console.log(`\n📊 Summary:`)
    console.log(`   Companies: ${createdCompanies.length}`)
    console.log(`   Gifts: ${gifts.length}`)
    console.log(`   Categories: Electronics, Fashion, Home & Living, Books, Toys, Food & Beverages`)
    console.log(`   Recipients: Children, Youth, Parents, Wife, Husband, Teacher, Bachelor, Universal`)
    
    console.log('\n🏢 Company Login Credentials:')
    companies.forEach(c => {
      console.log(`   ${c.name}: ${c.email} / ${c.password}`)
    })

    process.exit(0)
  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  }
}

seedDatabase()
