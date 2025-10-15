// routes/repos.js
const express = require('express');
const { Octokit } = require('@octokit/rest');
const axios = require('axios');
const User = require('../models/User');
const { uploadStream } = require('../utils/s3');
const { addBackupJob } = require('../utils/queue');
const router = express.Router();

// List all repos for authenticated user
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.auth.userId);
    
    if (!user || !user.accessToken) {
      return res.status(401).json({ error: 'GitHub token not found. Please re-authenticate.' });
    }

    const octokit = new Octokit({ auth: user.accessToken });
    
    // Fetch all repos (public + private)
    const { data } = await octokit.repos.listForAuthenticatedUser({
      visibility: 'all',
      per_page: 100,
      sort: 'updated',
    });

    const repos = data.map(repo => ({
      id: repo.id,
      name: repo.full_name,
      owner: repo.owner.login,
      repo: repo.name,
      private: repo.private,
      url: repo.html_url,
      defaultBranch: repo.default_branch,
      size: repo.size,
      updatedAt: repo.updated_at,
    }));

    res.json({ repos, count: repos.length });
  } catch (err) {
    console.error('List repos error:', err);
    
    if (err.status === 401) {
      return res.status(401).json({ error: 'GitHub token expired. Please re-authenticate.' });
    }
    
    res.status(500).json({ error: 'Failed to fetch repositories' });
  }
});

// Backup a specific repo
router.post('/backup/:owner/:repo', async (req, res) => {
  try {
    const { owner, repo } = req.params;
    const { type = 'zip' } = req.body; // 'zip' or 'mirror'
    const user = await User.findById(req.auth.userId);

    if (!user || !user.accessToken) {
      return res.status(401).json({ error: 'GitHub token not found. Please re-authenticate.' });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${owner}-${repo}-${timestamp}.zip`;
    const s3Key = `${user._id}/${fileName}`;

    // Check size - if > 100MB, queue it
    const octokit = new Octokit({ auth: user.accessToken });
    const { data: repoData } = await octokit.repos.get({ owner, repo });
    
    if (repoData.size > 102400) { // > 100MB (size in KB)
      // Add to queue
      await addBackupJob({
        userId: user._id.toString(),
        owner,
        repo,
        type,
        s3Key,
        accessToken: user.accessToken,
      });
      
      return res.json({ 
        success: true, 
        message: 'Large backup queued. Check back later.',
        queued: true,
      });
    }

    // Small repo - backup immediately
    const archiveUrl = `https://api.github.com/repos/${owner}/${repo}/zipball/${repoData.default_branch}`;
    
    // Stream download from GitHub
    const response = await axios({
      method: 'GET',
      url: archiveUrl,
      responseType: 'stream',
      headers: {
        Authorization: `token ${user.accessToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });

    // Upload stream to S3
    const uploadResult = await uploadStream(response.data, s3Key);

    // Save metadata to user
    user.backups.push({
      repo: `${owner}/${repo}`,
      fileKey: s3Key,
      timestamp: new Date(),
      size: uploadResult.ContentLength || 0,
      type,
    });
    await user.save();

    const { getSignedUrl } = require('../utils/s3');
    const downloadUrl = getSignedUrl(s3Key);

    res.json({
      success: true,
      message: 'Backup created successfully',
      backup: {
        repo: `${owner}/${repo}`,
        downloadUrl,
        timestamp: new Date(),
      },
    });
  } catch (err) {
    console.error('Backup error:', err);
    
    if (err.response && err.response.status === 404) {
      return res.status(404).json({ error: 'Repository not found' });
    }
    
    res.status(500).json({ error: 'Backup failed', details: err.message });
  }
});

module.exports = router;
