const User = require('../models/User');
const passport = require('passport');

// GET - Register Page
exports.getRegister = (req, res) => {
  res.render('register', { title: 'Register' });
};

// POST - Register
exports.postRegister = async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    // Validation
    const errors = [];

    if (!username || !email || !password || !confirmPassword) {
      errors.push('Please fill in all fields');
    }

    if (password !== confirmPassword) {
      errors.push('Passwords do not match');
    }

    if (password && password.length < 6) {
      errors.push('Password must be at least 6 characters');
    }

    if (username && (username.length < 3 || username.length > 30)) {
      errors.push('Username must be between 3 and 30 characters');
    }

    if (errors.length > 0) {
      return res.render('register', {
        title: 'Register',
        errors,
        username,
        email
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }]
    });

    if (existingUser) {
      if (existingUser.email === email.toLowerCase()) {
        errors.push('Email is already registered');
      }
      if (existingUser.username === username) {
        errors.push('Username is already taken');
      }
      return res.render('register', {
        title: 'Register',
        errors,
        username,
        email
      });
    }

    // Create new user
    const user = new User({ 
      username, 
      email: email.toLowerCase(), 
      password 
    });
    await user.save();

    req.flash('success_msg', 'Registration successful! Please log in.');
    res.redirect('/login');

  } catch (error) {
    console.error('Registration error:', error);
    res.render('register', {
      title: 'Register',
      errors: ['An error occurred during registration'],
      username: req.body.username,
      email: req.body.email
    });
  }
};

// GET - Login Page
exports.getLogin = (req, res) => {
  res.render('login', { title: 'Login' });
};

// POST - Login (using Passport)
exports.postLogin = (req, res, next) => {
  passport.authenticate('local', {
    successRedirect: '/dashboard',
    failureRedirect: '/login',
    failureFlash: true
  })(req, res, next);
};

// GET - Logout
exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      console.error('Logout error:', err);
      return next(err);
    }
    req.flash('success_msg', 'You have been logged out');
    res.redirect('/login');
  });
};
