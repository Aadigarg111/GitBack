# GitHub Repo Backup Tool - Complete Setup Guide

## 📋 Overview
Production-ready Node.js application to backup GitHub repositories to AWS S3 with a ban-proof dashboard.

## ✨ Features
- ✅ GitHub OAuth authentication
- ✅ List all public/private repositories
- ✅ Create on-demand backups (ZIP format)
- ✅ Scheduled weekly automatic backups
- ✅ Store backups in AWS S3 (persistent, ban-proof)
- ✅ Download backups via signed URLs (7-day expiry)
- ✅ Delete backups from dashboard
- ✅ Minimalist dark grey UI
- ✅ JWT authentication (works even if GitHub is banned)
- ✅ Background job queue for large repos
- ✅ Comprehensive error handling & logging

## 🛠 Tech Stack
- **Backend**: Express.js, Node.js
- **Auth**: Passport.js (GitHub OAuth), JWT
- **Database**: MongoDB Atlas (Mongoose)
- **Storage**: AWS S3
- **Queue**: BullMQ (Redis)
- **Scheduler**: node-cron
- **Frontend**: Vanilla JS, Bootstrap 5.3, Custom CSS
- **Testing**: Jest, Supertest, Nock

---

## 📦 Prerequisites

1. **Node.js** (v16 or higher)
2. **MongoDB Atlas** account (free tier works)
3. **AWS Account** with S3 bucket
4. **GitHub OAuth App** credentials
5. **Redis** (for BullMQ queue - optional for small setups)

---

## 🚀 Step-by-Step Setup

### 1. GitHub OAuth App Setup

1. Go to https://github.com/settings/developers
2. Click **"New OAuth App"**
3. Fill in:
   - **Application name**: GitHub Repo Backup Tool
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `http://localhost:3000/auth/callback`
4. Click **"Register application"**
5. Copy your **Client ID** and **Client Secret**

### 2. MongoDB Atlas Setup

1. Go to https://cloud.mongodb.com
2. Create a **free cluster**
3. Create a **database user** (username/password)
4. Whitelist your IP: **Network Access** → **Add IP Address** → **Allow Access from Anywhere** (0.0.0.0/0)
5. Get connection string: **Connect** → **Connect your application** → Copy the connection string
6. Replace `<password>` with your database user password

### 3. AWS S3 Setup

1. Go to https://console.aws.amazon.com/s3/
2. Create a new bucket:
   - **Bucket name**: `github-backup-YOUR-NAME` (must be globally unique)
   - **Region**: us-east-1 (or your preferred region)
   - **Block Public Access**: Keep enabled (we use signed URLs)
3. Create IAM user with S3 access:
   - Go to **IAM** → **Users** → **Create User**
   - Attach policy: **AmazonS3FullAccess** (or create custom policy)
   - Create **Access Keys** → Copy Access Key ID and Secret Access Key

### 4. Redis Setup (Optional)

**For Development** (skip if not using large repo backups):
```powershell
# Install Redis on Windows (using Chocolatey)
choco install redis-64

# Or use WSL/Docker
docker run -d -p 6379:6379 redis
```

**For Production**: Use managed Redis (AWS ElastiCache, Redis Cloud, etc.)

### 5. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```

2. Edit `.env` with your credentials:
   ```env
   # GitHub OAuth
   GITHUB_CLIENT_ID=your_github_client_id_here
   GITHUB_CLIENT_SECRET=your_github_client_secret_here
   GITHUB_CALLBACK_URL=http://localhost:3000/auth/callback

   # MongoDB Atlas
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/github-backup?retryWrites=true&w=majority

   # AWS S3
   AWS_ACCESS_KEY_ID=YOUR_AWS_ACCESS_KEY_ID
   AWS_SECRET_ACCESS_KEY=YOUR_AWS_SECRET_ACCESS_KEY
   S3_BUCKET=github-backup-YOUR-NAME
   S3_REGION=us-east-1

   # JWT Secret (generate random string)
   JWT_SECRET=your_super_secret_random_string_change_this_123456

   # Redis (optional)
   REDIS_HOST=localhost
   REDIS_PORT=6379

   # Server
   PORT=3000
   NODE_ENV=development
   ```

### 6. Install Dependencies

```powershell
npm install
```

### 7. Run the Application

**Development Mode** (with auto-reload):
```powershell
npm run dev
```

**Production Mode**:
```powershell
npm start
```

### 8. Access the Application

Open your browser and go to:
```
http://localhost:3000
```

---

## 🧪 Testing

Run all tests:
```powershell
npm test
```

---

## 📖 Usage Guide

### First Time Setup
1. Click **"Connect with GitHub"** on homepage
2. Authorize the app with your GitHub account
3. You'll be redirected to the dashboard

### Creating Backups
1. On dashboard, you'll see all your repositories
2. Click **"Backup"** next to any repo
3. Backup will be created and uploaded to S3
4. Download link appears in "Your Backups" section

### Downloading Backups
1. Scroll to "Your Backups" section
2. Click **"Download"** next to any backup
3. Signed URL is valid for 7 days

### Deleting Backups
1. Click **"Delete"** next to any backup
2. Confirm deletion
3. Backup removed from S3 and database

### Scheduled Backups
- Runs automatically every **Sunday at midnight**
- Only backs up repos with new commits since last backup
- Check logs for scheduler activity

---

## 🔒 Ban-Proof Feature

**How it works**:
1. After first login, JWT token is stored in browser
2. Backups are in S3, not dependent on GitHub
3. If GitHub account is banned:
   - You can still login with JWT (30-day validity)
   - Download all existing backups
   - No new backups (GitHub API unavailable)

**Test it**:
1. Create some backups
2. Clear GitHub token from database (simulate ban)
3. Reload dashboard → still works!
4. Download backups → still works!

---

## 🌐 Deployment

### Heroku

1. Create Heroku app:
   ```powershell
   heroku create github-backup-app
   ```

2. Set environment variables:
   ```powershell
   heroku config:set GITHUB_CLIENT_ID=your_id
   heroku config:set GITHUB_CLIENT_SECRET=your_secret
   heroku config:set MONGO_URI=your_mongo_uri
   heroku config:set AWS_ACCESS_KEY_ID=your_aws_key
   heroku config:set AWS_SECRET_ACCESS_KEY=your_aws_secret
   heroku config:set JWT_SECRET=your_jwt_secret
   heroku config:set S3_BUCKET=your_bucket
   heroku config:set S3_REGION=us-east-1
   ```

3. Update GitHub OAuth callback URL to: `https://your-app.herokuapp.com/auth/callback`

4. Deploy:
   ```powershell
   git push heroku main
   ```

### Vercel

1. Install Vercel CLI:
   ```powershell
   npm i -g vercel
   ```

2. Deploy:
   ```powershell
   vercel
   ```

3. Set environment variables in Vercel dashboard

---

## 📁 File Structure

```
github-repo-backup/
├── models/
│   └── User.js              # Mongoose user schema
├── routes/
│   ├── auth.js              # OAuth & JWT routes
│   ├── repos.js             # Repository listing & backup
│   └── backups.js           # Backup management
├── utils/
│   ├── s3.js                # S3 upload/download/delete
│   ├── scheduler.js         # Cron job for weekly backups
│   ├── queue.js             # BullMQ job queue
│   └── passport.js          # Passport GitHub strategy
├── public/
│   ├── index.html           # Landing page
│   ├── dashboard.html       # Main dashboard
│   ├── style.css            # Dark grey theme
│   └── script.js            # Frontend utilities
├── tests/
│   ├── auth.test.js         # Auth tests
│   └── backup.test.js       # Backup tests
├── server.js                # Express app entry point
├── package.json             # Dependencies
├── .env                     # Environment variables
└── README.md                # This file
```

---

## 🐛 Troubleshooting

### "Cannot connect to MongoDB"
- Check MONGO_URI is correct
- Whitelist your IP in MongoDB Atlas
- Ensure network access is configured

### "S3 upload failed"
- Verify AWS credentials
- Check bucket name and region
- Ensure IAM user has S3 permissions

### "GitHub OAuth error"
- Verify Client ID and Secret
- Check callback URL matches GitHub app settings
- Ensure scopes include 'repo' and 'user:email'

### "Redis connection refused"
- Start Redis server
- Check REDIS_HOST and REDIS_PORT
- For dev: can disable queue by commenting out queue imports

### "Token expired"
- JWT tokens expire after 30 days
- Re-authenticate with GitHub
- Check JWT_SECRET is consistent

---

## 🔐 Security Notes

- Never commit `.env` to Git
- Use HTTPS in production
- Rotate JWT_SECRET periodically
- Use IAM roles instead of access keys in production
- Enable MFA on AWS account
- Regular security audits

---

## 📊 Logging

Logs are output via Winston:
- Console logs in development
- Can add file transport for production
- Logs include timestamps and JSON formatting

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

---

## 📝 License

MIT License - Feel free to use for personal/commercial projects

---

## 🎨 Theme Customization

The app uses a minimalist dark grey theme. Customize in `public/style.css`:

```css
/* Color palette */
--bg-primary: #2C2C2C;     /* Main background */
--bg-secondary: #3A3A3A;   /* Card background */
--border: #4A4A4A;         /* Borders */
--text-primary: #FFFFFF;   /* Main text */
--text-secondary: #E0E0E0; /* Hover/secondary text */
--text-muted: #A0A0A0;     /* Timestamps */
```

---

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check existing issues for solutions
- Review logs for error details

---

## 🎯 Roadmap

- [ ] Support for git mirror backups (full history)
- [ ] Backup encryption
- [ ] Email notifications for scheduled backups
- [ ] Multiple storage providers (Google Drive, Dropbox)
- [ ] Backup restoration to new GitHub repo
- [ ] Backup versioning and diff viewer
- [ ] Team/organization support
- [ ] Backup statistics and analytics

---

**Built with ❤️ for developers who value their code**

Backups stored securely. Delete anytime. GDPR compliant.
