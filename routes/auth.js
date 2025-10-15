// routes/auth.js
const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Initiate GitHub OAuth
router.get('/github', passport.authenticate('github', { scope: ['repo', 'user:email'] }));

// OAuth callback
router.get('/callback', 
  passport.authenticate('github', { failureRedirect: '/' }),
  (req, res) => {
    try {
      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: req.user._id,
          githubId: req.user.githubId,
          username: req.user.username,
        },
        process.env.JWT_SECRET,
        { expiresIn: '30d' } // Long expiry for ban-proof access
      );

      // Redirect to dashboard with token
      res.redirect(`/dashboard.html?token=${token}`);
    } catch (err) {
      console.error('Auth callback error:', err);
      res.redirect('/?error=auth_failed');
    }
  }
);

// Logout (client-side clears JWT)
router.get('/logout', (req, res) => {
  req.logout(() => {
    res.json({ success: true, message: 'Logged out' });
  });
});

// Get current user info (protected route)
router.get('/me', async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.auth.userId).select('-accessToken');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      username: user.username,
      email: user.email,
      githubId: user.githubId,
      backupCount: user.backups.length,
    });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

module.exports = router;
