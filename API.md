# API Documentation

## Authentication

All API endpoints (except auth routes) require JWT authentication via the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

---

## Endpoints

### 🔐 Authentication Routes

#### `GET /auth/github`
Initiate GitHub OAuth flow.

**Response**: Redirects to GitHub authorization page

---

#### `GET /auth/callback`
OAuth callback endpoint (handled by GitHub).

**Response**: Redirects to `/dashboard.html?token=<jwt_token>`

---

#### `GET /auth/me`
Get current authenticated user information.

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
{
  "username": "octocat",
  "email": "octocat@github.com",
  "githubId": "1",
  "backupCount": 5
}
```

**Errors**:
- `401`: Not authenticated
- `404`: User not found

---

#### `GET /auth/logout`
Logout user (client should clear JWT).

**Response**:
```json
{
  "success": true,
  "message": "Logged out"
}
```

---

### 📚 Repository Routes

#### `GET /api/repos`
List all repositories for authenticated user.

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
{
  "repos": [
    {
      "id": 123456,
      "name": "octocat/Hello-World",
      "owner": "octocat",
      "repo": "Hello-World",
      "private": false,
      "url": "https://github.com/octocat/Hello-World",
      "defaultBranch": "main",
      "size": 180,
      "updatedAt": "2024-01-15T12:00:00Z"
    }
  ],
  "count": 1
}
```

**Errors**:
- `401`: GitHub token expired, re-authenticate required
- `500`: Failed to fetch repositories

---

#### `POST /api/repos/backup/:owner/:repo`
Create a backup of a specific repository.

**Headers**: `Authorization: Bearer <token>`

**URL Parameters**:
- `owner`: Repository owner (e.g., "octocat")
- `repo`: Repository name (e.g., "Hello-World")

**Body** (optional):
```json
{
  "type": "zip"  // "zip" or "mirror" (default: "zip")
}
```

**Response** (small repo, immediate):
```json
{
  "success": true,
  "message": "Backup created successfully",
  "backup": {
    "repo": "octocat/Hello-World",
    "downloadUrl": "https://s3.amazonaws.com/...",
    "timestamp": "2024-01-15T12:00:00Z"
  }
}
```

**Response** (large repo, queued):
```json
{
  "success": true,
  "message": "Large backup queued. Check back later.",
  "queued": true
}
```

**Errors**:
- `401`: Not authenticated or GitHub token expired
- `404`: Repository not found
- `500`: Backup failed

---

### 💾 Backup Management Routes

#### `GET /api/backups`
List all backups for authenticated user.

**Headers**: `Authorization: Bearer <token>`

**Response**:
```json
{
  "backups": [
    {
      "id": "backup_id_123",
      "repo": "octocat/Hello-World",
      "timestamp": "2024-01-15T12:00:00Z",
      "size": 1048576,
      "type": "zip",
      "downloadUrl": "https://s3.amazonaws.com/bucket/user/file.zip?signature=..."
    }
  ],
  "count": 1
}
```

**Notes**:
- Download URLs are pre-signed and valid for 7 days
- Backups are sorted by timestamp (newest first)

**Errors**:
- `401`: Not authenticated
- `404`: User not found
- `500`: Failed to fetch backups

---

#### `DELETE /api/backups/:id`
Delete a specific backup.

**Headers**: `Authorization: Bearer <token>`

**URL Parameters**:
- `id`: Backup ID (from GET /api/backups)

**Response**:
```json
{
  "success": true,
  "message": "Backup deleted successfully"
}
```

**Errors**:
- `401`: Not authenticated
- `404`: Backup not found
- `500`: Failed to delete backup

---

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message description"
}
```

### Common HTTP Status Codes

- `200 OK`: Success
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: GitHub API rate limit or access denied
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## Rate Limits

### GitHub API Limits
- **Authenticated requests**: 5,000 per hour
- **Unauthenticated**: 60 per hour

The app handles rate limits gracefully:
- Returns error message if rate limit exceeded
- Logs rate limit status

### Application Limits
- No artificial limits imposed
- S3 and MongoDB have their own service limits

---

## Example Usage

### JavaScript (Browser)

```javascript
// Get JWT token
const token = localStorage.getItem('token');

// List repositories
const repos = await fetch('/api/repos', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
}).then(r => r.json());

// Create backup
const backup = await fetch('/api/repos/backup/octocat/Hello-World', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ type: 'zip' })
}).then(r => r.json());

// List backups
const backups = await fetch('/api/backups', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
}).then(r => r.json());

// Delete backup
await fetch(`/api/backups/${backupId}`, {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### cURL

```bash
# Get user info
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/auth/me

# List repos
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/repos

# Create backup
curl -X POST \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type":"zip"}' \
  http://localhost:3000/api/repos/backup/octocat/Hello-World

# List backups
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/backups

# Delete backup
curl -X DELETE \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/backups/BACKUP_ID
```

---

## Webhook Support (Future)

Future versions may support GitHub webhooks for automatic backups on push events.

---

## Security Best Practices

1. **Always use HTTPS in production**
2. **Store JWT securely** (httpOnly cookies recommended for production)
3. **Rotate JWT_SECRET periodically**
4. **Never expose AWS credentials** in client-side code
5. **Validate all user inputs** (handled by the app)
6. **Use environment variables** for sensitive data

---

## Data Models

### User Schema
```javascript
{
  githubId: String,      // GitHub user ID
  email: String,         // User email
  username: String,      // GitHub username
  accessToken: String,   // GitHub OAuth token (temporary)
  backups: [Backup],     // Array of backups
  createdAt: Date,       // Account creation date
  lastLogin: Date        // Last login timestamp
}
```

### Backup Schema
```javascript
{
  repo: String,          // "owner/repo-name"
  fileKey: String,       // S3 object key
  timestamp: Date,       // Backup creation time
  size: Number,          // File size in bytes
  type: String           // "zip" or "mirror"
}
```

---

## Testing Endpoints

Use the included test files or tools like Postman/Insomnia.

**Example test flow**:
1. Visit `/auth/github` in browser
2. Complete OAuth flow
3. Copy JWT token from URL
4. Use token in Postman for API testing

---

For more details, see the main [SETUP.md](./SETUP.md) documentation.
