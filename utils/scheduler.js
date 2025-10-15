// utils/scheduler.js
const cron = require('node-cron');
const { Octokit } = require('@octokit/rest');
const User = require('../models/User');
const { addBackupJob } = require('./queue');

// Schedule weekly backups (every Sunday at midnight)
cron.schedule('0 0 * * 0', async () => {
  console.log('Running scheduled weekly backups...');

  try {
    const users = await User.find({});

    for (const user of users) {
      if (!user.accessToken) {
        console.log(`Skipping user ${user.username} (no token)`);
        continue;
      }

      try {
        const octokit = new Octokit({ auth: user.accessToken });
        
        // Get all repos
        const { data: repos } = await octokit.repos.listForAuthenticatedUser({
          visibility: 'all',
          per_page: 100,
        });

        for (const repo of repos) {
          // Check if repo has been backed up before
          const existingBackup = user.backups.find(b => 
            b.repo === repo.full_name
          );

          if (existingBackup) {
            // Check if repo has new commits
            try {
              const { data: commits } = await octokit.repos.listCommits({
                owner: repo.owner.login,
                repo: repo.name,
                per_page: 1,
              });

              if (commits.length > 0) {
                const latestCommitDate = new Date(commits[0].commit.author.date);
                
                // Only backup if there are commits newer than last backup
                if (latestCommitDate > existingBackup.timestamp) {
                  console.log(`Scheduling backup for ${repo.full_name} (new commits)`);
                  
                  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                  const s3Key = `${user._id}/${repo.owner.login}-${repo.name}-${timestamp}.zip`;
                  
                  await addBackupJob({
                    userId: user._id.toString(),
                    owner: repo.owner.login,
                    repo: repo.name,
                    type: 'zip',
                    s3Key,
                    accessToken: user.accessToken,
                  });
                }
              }
            } catch (commitErr) {
              console.error(`Error checking commits for ${repo.full_name}:`, commitErr.message);
            }
          } else {
            // First-time backup
            console.log(`Scheduling first backup for ${repo.full_name}`);
            
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const s3Key = `${user._id}/${repo.owner.login}-${repo.name}-${timestamp}.zip`;
            
            await addBackupJob({
              userId: user._id.toString(),
              owner: repo.owner.login,
              repo: repo.name,
              type: 'zip',
              s3Key,
              accessToken: user.accessToken,
            });
          }
        }
      } catch (userErr) {
        console.error(`Error processing user ${user.username}:`, userErr.message);
      }
    }

    console.log('Scheduled backups completed');
  } catch (err) {
    console.error('Scheduler error:', err);
  }
});

console.log('Backup scheduler initialized (runs every Sunday at midnight)');
