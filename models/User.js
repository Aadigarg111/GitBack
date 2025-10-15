// models/User.js
const mongoose = require('mongoose');

const backupSchema = new mongoose.Schema({
  repo: { type: String, required: true }, // e.g., "owner/repo-name"
  fileKey: { type: String, required: true }, // S3 key
  timestamp: { type: Date, default: Date.now },
  size: { type: Number }, // File size in bytes
  type: { type: String, default: 'zip' }, // 'zip' or 'mirror'
});

const userSchema = new mongoose.Schema({
  githubId: { type: String, required: true, unique: true },
  email: { type: String },
  username: { type: String },
  accessToken: { type: String }, // Temporary token for initial backup
  backups: [backupSchema],
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
