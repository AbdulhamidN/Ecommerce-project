const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ===== TEMPORARY DATA STORAGE =====
let users = [];
let products = [
  {
    id: 1,
    name: 'Gaming Laptop',
    description: 'High-performance laptop with RTX 4070',
    price: 1299.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302',
    stock: 15
  },
  {
    id: 2,
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse',
    price: 29.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1527814050087-3793815479db',
    stock: 50
  },
  {
    id: 3,
    name: 'Mechanical Keyboard',
    description: 'RGB mechanical keyboard',
    price: 89.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a',
    stock: 30
  }
];

let carts = {};
let orders = [];
let orderIdCounter = 1;

// ===== HELPER FUNCTIONS =====
const getUserFromToken = (token) => {
  if (!token || !token.startsWith('user_token_')) return null;
  const parts = token.split('_');
  const userId = parseInt(parts[2]);
  return users.find(u => u.id === userId);
};

// ===== ROUTES =====

// Home route
app.get('/', (req, res) => {
  res.json({ 
    message: '✅ E-commerce API v1.0',
    status: 'online',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: ['POST /api/auth/register', 'POST /api/auth/login'],
      products: ['GET /api/products', 'GET /api/products/:id'],
      cart: ['GET /api/cart', 'POST /api/cart/add'],
      orders: ['POST /api/orders', 'GET /api/orders', 'GET /api/orders/:id']
    }
  });
});

// ===== AUTH ROUTES =====
app.post('/api/auth/register', (req, res) => {
  console.log('📝 Register:', req.body.email);
  
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields required' });
    }
    
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: 'User exists' });
    }
    
    const user = {
      id: users.length + 1,
      name,
      email,
      password,
      createdAt: new Date()
    };
    
    users.push(user);
    const token = `user_token_${user.id}_${Date.now()}`;
    
    res.status(201).json({
      success: true,
      message: 'Registered!',
      token,
      user: { id: user.id, name, email }
    });
    
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', (req, res) => {
  console.log('🔐 Login:', req.body.email);
  
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = `user_token_${user.id}_${Date.now()}`;
    
    res.json({
      success: true,
      message: 'Logged in!',
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
    
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ===== PRODUCT ROUTES =====
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

// ===== CART ROUTES =====
app.get('/api/cart', (req, res) => {
  const token = req.headers.authorization;
  const user = getUserFromToken(token);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  const cart = carts[user.id] || { items: [], total: 0 };
  res.json(cart);
});

app.post('/api/cart/add', (req, res) => {
  const token = req.headers.authorization;
  const user = getUserFromToken(token);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  const { productId, quantity = 1 } = req.body;
  const product = products.find(p => p.id === productId);
  
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  if (!carts[user.id]) {
    carts[user.id] = { items: [], total: 0 };
  }
  
  const existingItem = carts[user.id].items.find(item => item.productId === productId);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    carts[user.id].items.push({
      productId,
      name: product.name,
      price: product.price,
      quantity,
      image: product.image
    });
  }
  
  carts[user.id].total = carts[user.id].items.reduce(
    (sum, item) => sum + (item.price * item.quantity), 
    0
  );
  
  res.json({
    success: true,
    message: 'Added to cart',
    cart: carts[user.id]
  });
});

// ===== ORDER ROUTES =====
app.post('/api/orders', (req, res) => {
  console.log('📦 Creating order...');
  
  const token = req.headers.authorization;
  const user = getUserFromToken(token);
  
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  const { shippingAddress } = req.body;
  const cart = carts[user.id];
  
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  
  const order = {
    id: orderIdCounter++,
    userId: user.id,
    items: JSON.parse(JSON.stringify(cart.items)), // Deep copy
    total: cart.total,
    shippingAddress: shippingAddress || {
      name: user.name,
      street: 'Not specified',
      city: 'Not specified',
      country: 'Not specified'
    },
    status: 'pending',
    createdAt: new Date()
  };
  
  orders.push(order);
  
  // Clear cart
  carts[user.id] = { items: [], total: 0 };
  
  res.status(201).json({
    success: true,
    message: 'Order created!',
    order
  });
});

app.get('/api/orders', (req, res) => {
  const token = req.headers.authorization;
  const user = getUserFromToken(token);
  
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  const userOrders = orders.filter(order => order.userId === user.id);
  res.json(userOrders);
});

app.get('/api/orders/:id', (req, res) => {
  const token = req.headers.authorization;
  const user = getUserFromToken(token);
  
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  const order = orders.find(o => 
    o.id === parseInt(req.params.id) && o.userId === user.id
  );
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  res.json(order);
});

// ===== START SERVER =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log('\n' + '='.repeat(60));
  console.log('✅ E-COMMERCE API WITH ORDER PROCESSING');
  console.log('='.repeat(60));
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log('='.repeat(60));
  console.log('\n📋 ALL ENDPOINTS:');
  console.log('   [GET]  /                         - API info');
  console.log('   [POST] /api/auth/register        - Register');
  console.log('   [POST] /api/auth/login           - Login');
  console.log('   [GET]  /api/products             - All products');
  console.log('   [GET]  /api/products/:id         - Product details');
  console.log('   [GET]  /api/cart                 - View cart (auth)');
  console.log('   [POST] /api/cart/add             - Add to cart (auth)');
  console.log('   [POST] /api/orders               - Create order (auth)');
  console.log('   [GET]  /api/orders               - User orders (auth)');
  console.log('   [GET]  /api/orders/:id           - Order details (auth)');
  console.log('='.repeat(60));
  console.log('\n🚀 Ready for testing!');
  console.log('='.repeat(60));
});
