const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { loginValidation, registerValidation } = require('../validations/validation');

// REGISTERE
router.post('/register', async (req, res) => {
  
  const { error } = registerValidation(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  
  const exists = await User.findOne({ email: req.body.email });
  if (exists) return res.status(400).json({ message: 'Email already registered' });


  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(req.body.password, salt);

  // Create new user 
  const user = new User({
    username: req.body.username,
    email: req.body.email,
    password: hashedPassword
  });

  try {
    const savedUser = await user.save();
    res.status(201).json({ id: savedUser._id });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


router.post('/login', async (req, res) => {
  // Validation 1
  const { error } = loginValidation(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  // Validation 2
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });

  // checkng password
  const validPass = await bcrypt.compare(req.body.password, user.password);
  if (!validPass) return res.status(400).json({ message: 'Invalid credentials' });

  // token
  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET);
  res.status(200).json({ token });
});

module.exports = router;