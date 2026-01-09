const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/User');

module.exports = function(passport) {
  // Local Strategy for email/password login
  passport.use(
    new LocalStrategy(
      { 
        usernameField: 'email',
        passwordField: 'password'
      },
      async (email, password, done) => {
        try {
          // Find user by email
          const user = await User.findOne({ email: email.toLowerCase() });
          
          if (!user) {
            return done(null, false, { message: 'Email is not registered' });
          }

          // Check password
          const isMatch = await user.comparePassword(password);
          
          if (!isMatch) {
            return done(null, false, { message: 'Incorrect password' });
          }

          // Success - return user
          return done(null, user);
          
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  // Serialize user - store user ID in session
  passport.serializeUser((user, done) => {
    done(null, user._id);
  });

  // Deserialize user - retrieve user from session
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id).select('-password');
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });
};
