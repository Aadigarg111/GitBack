# GitHub Repo Backup Tool - Quick Reference Card

## 🚀 Quick Start (3 Steps)

```powershell
# 1. Configure environment
notepad .env

# 2. Start server
npm run dev

# 3. Open browser
# http://localhost:3000
```

---

## 📋 NPM Commands

```powershell
npm install          # Install dependencies
npm start            # Production server
npm run dev          # Development (auto-reload)
npm test             # Run tests
```

---

## 🔑 Environment Variables (.env)

```env
GITHUB_CLIENT_ID=your_github_oauth_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_secret
GITHUB_CALLBACK_URL=http://localhost:3000/auth/callback

MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/db
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
S3_BUCKET=your-bucket-name
S3_REGION=us-east-1

JWT_SECRET=random_secret_string_min_32_chars
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3000
```

---

## 📁 Project Structure

```
github-repo-backup/
├── server.js                 # Main app
├── models/User.js            # Database schema
├── routes/
│   ├── auth.js               # OAuth + JWT
│   ├── repos.js              # List & backup repos
│   └── backups.js            # Manage backups
├── utils/
│   ├── passport.js           # GitHub OAuth config
│   ├── s3.js                 # AWS S3 operations
│   ├── queue.js              # Background jobs
│   └── scheduler.js          # Weekly cron
├── public/
│   ├── index.html            # Landing page
│   ├── dashboard.html        # Main UI
│   ├── style.css             # Dark theme
│   └── script.js             # API calls
└── tests/                    # Jest tests
```

---

## 🌐 API Endpoints

### Authentication
```
GET  /auth/github        # Initiate OAuth
GET  /auth/callback      # OAuth callback
GET  /auth/me            # Get user info
GET  /auth/logout        # Logout
```

### Repositories
```
GET  /api/repos                      # List all repos
POST /api/repos/backup/:owner/:repo  # Create backup
```

### Backups
```
GET    /api/backups      # List backups
DELETE /api/backups/:id  # Delete backup
```

---

## 🎨 Theme Colors

```css
Background:       #2C2C2C
Cards:            #3A3A3A
Borders:          #4A4A4A
Text:             #FFFFFF
Text Hover:       #E0E0E0
Muted:            #A0A0A0
Buttons:          #FFFFFF bg, #2C2C2C text
Secondary:        #505050
```

---

## 🛠️ Prerequisites Setup

### 1. GitHub OAuth App
https://github.com/settings/developers
- Callback URL: `http://localhost:3000/auth/callback`

### 2. MongoDB Atlas
https://cloud.mongodb.com
- Create free cluster
- Get connection string

### 3. AWS S3
https://console.aws.amazon.com/s3/
- Create bucket
- Create IAM user with S3 access
- Get access keys

### 4. Redis (Optional)
```powershell
# Windows (Chocolatey)
choco install redis-64

# Or Docker
docker run -d -p 6379:6379 redis
```

---

## 🔐 Security Checklist

- [ ] Changed JWT_SECRET to random string
- [ ] Never commit .env to Git
- [ ] Use HTTPS in production
- [ ] Enable MFA on AWS
- [ ] Whitelist IPs in MongoDB Atlas
- [ ] Use IAM roles in production (not access keys)

---

## 🐛 Common Issues & Fixes

### "Cannot connect to MongoDB"
```
✓ Check MONGO_URI format
✓ Whitelist IP in MongoDB Atlas
✓ Test connection string
```

### "S3 upload failed"
```
✓ Verify AWS credentials
✓ Check bucket exists
✓ Verify IAM permissions
```

### "GitHub OAuth error"
```
✓ Check Client ID/Secret
✓ Verify callback URL matches
✓ Ensure correct scopes (repo, user:email)
```

### "Redis connection refused"
```
✓ Start Redis server
✓ Check REDIS_HOST/PORT
✓ Or disable queue (comment out imports)
```

---

## 📝 Workflow

### User Journey
1. **Login**: Click "Connect with GitHub" → OAuth → JWT token
2. **Browse**: See all repos (public/private)
3. **Backup**: Click "Backup" → ZIP uploaded to S3
4. **Download**: Get signed URL (valid 7 days)
5. **Delete**: Remove backup from S3 + DB

### Scheduled Backups
- Runs every Sunday at midnight
- Only backs up repos with new commits
- Uses queue for large repos (>100MB)

---

## 🧪 Testing

```powershell
# Run all tests
npm test

# Test specific file
npx jest tests/auth.test.js

# With coverage
npx jest --coverage
```

### Manual Test Flow
1. Login → Check JWT saved
2. List repos → Verify all shown
3. Create backup → Check S3
4. Download → Verify ZIP file
5. Delete → Confirm removed

---

## 📊 File Counts

- **Total Files**: 26 (project files)
- **Routes**: 8 endpoints
- **Models**: 1 (User + Backup)
- **Utils**: 4 helper modules
- **UI Pages**: 2 (landing + dashboard)
- **Tests**: 2 suites
- **Docs**: 4 files

---

## 🎯 Key Features

✅ GitHub OAuth authentication  
✅ JWT for ban-proof access  
✅ List all repos (public + private)  
✅ On-demand ZIP backups  
✅ AWS S3 storage  
✅ Signed download URLs  
✅ Scheduled weekly backups  
✅ Background job queue  
✅ Dark minimalist UI  
✅ Fully responsive  
✅ GDPR compliant  

---

## 🚢 Deployment

### Heroku
```powershell
heroku create app-name
heroku config:set GITHUB_CLIENT_ID=...
heroku config:set MONGO_URI=...
git push heroku main
```

### Vercel
```powershell
vercel
# Set env vars in dashboard
```

### Update GitHub OAuth
- Change callback URL to production domain
- e.g., `https://your-app.herokuapp.com/auth/callback`

---

## 📞 Getting Help

1. **Setup Issues**: Read `SETUP.md`
2. **API Questions**: Read `API.md`
3. **Code Details**: Read `PROJECT_SUMMARY.md`
4. **Quick Start**: Read `README.md`

---

## 💡 Pro Tips

- **Large Repos**: Queue automatically handles >100MB
- **Rate Limits**: GitHub allows 5,000 requests/hour
- **Ban-Proof**: JWT works even if GitHub is banned
- **S3 Costs**: Use lifecycle policies to archive old backups
- **Security**: Rotate JWT_SECRET every 90 days
- **Performance**: Enable Redis for better queue handling

---

## 🎊 Success Indicators

After setup, you should see:
- ✅ Server running on http://localhost:3000
- ✅ No errors in console
- ✅ Can login with GitHub
- ✅ Repos list loads
- ✅ Backup creates ZIP
- ✅ Download works

---

## 📅 Maintenance

### Weekly
- Check scheduler logs for backup status
- Monitor S3 storage usage

### Monthly
- Review and delete old backups
- Check MongoDB storage
- Update dependencies: `npm update`

### Quarterly
- Rotate JWT_SECRET
- Review AWS costs
- Update Node.js version

---

**Ready to start?**

```powershell
# Copy this command:
.\quickstart.ps1
```

Or manually:
1. Edit `.env` with your credentials
2. Run `npm run dev`
3. Visit http://localhost:3000
4. Click "Connect with GitHub"
5. Create your first backup!

---

**Project Complete! 🎉**

All 26 files generated and ready to use.

See `PROJECT_SUMMARY.md` for full details.
