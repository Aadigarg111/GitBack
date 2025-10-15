// routes/backups.js
const express = require('express');
const User = require('../models/User');
const { getSignedUrl, deleteObject } = require('../utils/s3');
const router = express.Router();

// List all backups for authenticated user
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.auth.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Generate signed URLs for all backups
    const backups = user.backups.map(backup => ({
      id: backup._id,
      repo: backup.repo,
      timestamp: backup.timestamp,
      size: backup.size,
      type: backup.type,
      downloadUrl: getSignedUrl(backup.fileKey),
    }));

    // Sort by timestamp (newest first)
    backups.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({ backups, count: backups.length });
  } catch (err) {
    console.error('List backups error:', err);
    res.status(500).json({ error: 'Failed to fetch backups' });
  }
});

// Delete a backup
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(req.auth.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const backup = user.backups.id(id);

    if (!backup) {
      return res.status(404).json({ error: 'Backup not found' });
    }

    // Delete from S3
    await deleteObject(backup.fileKey);

    // Remove from user's backups array
    backup.deleteOne();
    await user.save();

    res.json({ success: true, message: 'Backup deleted successfully' });
  } catch (err) {
    console.error('Delete backup error:', err);
    res.status(500).json({ error: 'Failed to delete backup' });
  }
});

module.exports = router;
