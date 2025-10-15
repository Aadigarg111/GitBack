// script.js - Shared utility functions

/**
 * Make authenticated API request
 * @param {string} url - API endpoint
 * @param {string} method - HTTP method (GET, POST, DELETE, etc.)
 * @param {object} body - Request body (for POST/PUT)
 * @returns {Promise} - Response data
 */
async function apiRequest(url, method = 'GET', body = null) {
  const token = localStorage.getItem('token');
  
  if (!token && !url.startsWith('/auth/')) {
    throw new Error('Not authenticated');
  }

  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  // Add authorization header if token exists
  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  // Add body for POST/PUT/PATCH
  if (body && ['POST', 'PUT', 'PATCH'].includes(method)) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  // Handle unauthorized (token expired)
  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/?error=session_expired';
    throw new Error('Session expired. Please log in again.');
  }

  // Handle errors
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return await response.json();
}

/**
 * Format bytes to human-readable size
 * @param {number} bytes - Size in bytes
 * @returns {string} - Formatted size
 */
function formatSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + units[i];
}

/**
 * Format date to readable string
 * @param {string|Date} date - Date to format
 * @returns {string} - Formatted date
 */
function formatDate(date) {
  const d = new Date(date);
  
  // Check if date is valid
  if (isNaN(d.getTime())) return 'Invalid date';
  
  const now = new Date();
  const diff = now - d;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  // Show relative time for recent dates
  if (days === 0) return 'Today at ' + d.toLocaleTimeString();
  if (days === 1) return 'Yesterday at ' + d.toLocaleTimeString();
  if (days < 7) return days + ' days ago';

  // Otherwise show full date
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
}

/**
 * Show notification (simple alert for now)
 * @param {string} message - Message to show
 * @param {string} type - Type: 'success', 'error', 'info'
 */
function showNotification(message, type = 'info') {
  // Simple implementation - can be enhanced with custom UI
  alert(message);
}

/**
 * Validate token on page load
 */
function validateAuth() {
  const token = localStorage.getItem('token');
  const publicPages = ['/', '/index.html'];
  const currentPage = window.location.pathname;

  if (!token && !publicPages.includes(currentPage)) {
    window.location.href = '/';
  }
}

// Run validation on script load (for protected pages)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('dashboard')) {
      validateAuth();
    }
  });
} else {
  if (window.location.pathname.includes('dashboard')) {
    validateAuth();
  }
}
