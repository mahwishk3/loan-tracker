const User = require('../models/User.model');
const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'my_super_secret_key_12345', { expiresIn: '7d' });
};

exports.signup = async (req, res) => {
  console.log('📝 Signup request:', req.body);
  try {
    const { name, email, password, monthlyIncome } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Create user - Let the pre-save hook handle password hashing
    const user = new User({ 
      name, 
      email, 
      password,  // Plain password, will be hashed by pre-save
      monthlyIncome: monthlyIncome || 0 
    });
    
    await user.save();
    console.log('✅ User saved:', user._id);
    
    const token = generateToken(user._id);
    
    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email, monthlyIncome: user.monthlyIncome }
    });
  } catch (error) {
    console.log('❌ SIGNUP ERROR:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const token = generateToken(user._id);
    
    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email, monthlyIncome: user.monthlyIncome }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
