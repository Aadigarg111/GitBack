// utils/queue.js
const { Queue, Worker } = require('bullmq');
const axios = require('axios');
const { uploadStream } = require('./s3');
const User = require('../models/User');

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
};

// Create backup queue
const backupQueue = new Queue('backups', { connection });

// Worker to process backup jobs
const worker = new Worker('backups', async job => {
  const { userId, owner, repo, type, s3Key, accessToken } = job.data;

  console.log(`Processing backup job: ${owner}/${repo}`);

  try {
    // Download repo archive
    const archiveUrl = `https://api.github.com/repos/${owner}/${repo}/zipball`;
    
    const response = await axios({
      method: 'GET',
      url: archiveUrl,
      responseType: 'stream',
      headers: {
        Authorization: `token ${accessToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });

    // Upload to S3
    const uploadResult = await uploadStream(response.data, s3Key);

    // Update user metadata
    const user = await User.findById(userId);
    if (user) {
      user.backups.push({
        repo: `${owner}/${repo}`,
        fileKey: s3Key,
        timestamp: new Date(),
        size: uploadResult.ContentLength || 0,
        type,
      });
      await user.save();
    }

    console.log(`Backup completed: ${owner}/${repo}`);
    return { success: true };
  } catch (err) {
    console.error(`Backup job failed: ${owner}/${repo}`, err);
    throw err;
  }
}, { connection });

worker.on('completed', job => {
  console.log(`Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err);
});

/**
 * Add a backup job to the queue
 * @param {Object} jobData - Job data
 */
const addBackupJob = async (jobData) => {
  await backupQueue.add('backup', jobData, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
  });
  console.log(`Backup job queued: ${jobData.owner}/${jobData.repo}`);
};

module.exports = {
  addBackupJob,
  backupQueue,
};
