// utils/s3.js
const AWS = require('aws-sdk');

// Configure AWS SDK
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.S3_REGION || 'us-east-1',
});

const BUCKET = process.env.S3_BUCKET;

/**
 * Upload a stream to S3
 * @param {Stream} stream - Readable stream
 * @param {string} key - S3 key (file path)
 * @param {string} contentType - MIME type
 * @returns {Promise} - S3 upload result
 */
const uploadStream = (stream, key, contentType = 'application/zip') => {
  return new Promise((resolve, reject) => {
    const params = {
      Bucket: BUCKET,
      Key: key,
      Body: stream,
      ContentType: contentType,
    };

    s3.upload(params, (err, data) => {
      if (err) {
        console.error('S3 upload error:', err);
        reject(err);
      } else {
        console.log('S3 upload success:', data.Location);
        resolve(data);
      }
    });
  });
};

/**
 * Generate a signed URL for downloading
 * @param {string} key - S3 key
 * @param {number} expirySeconds - URL expiry in seconds (default 7 days)
 * @returns {string} - Signed URL
 */
const getSignedUrl = (key, expirySeconds = 7 * 24 * 60 * 60) => {
  const params = {
    Bucket: BUCKET,
    Key: key,
    Expires: expirySeconds,
  };
  return s3.getSignedUrl('getObject', params);
};

/**
 * Delete an object from S3
 * @param {string} key - S3 key
 * @returns {Promise}
 */
const deleteObject = (key) => {
  return new Promise((resolve, reject) => {
    const params = {
      Bucket: BUCKET,
      Key: key,
    };

    s3.deleteObject(params, (err, data) => {
      if (err) {
        console.error('S3 delete error:', err);
        reject(err);
      } else {
        console.log('S3 delete success:', key);
        resolve(data);
      }
    });
  });
};

module.exports = {
  uploadStream,
  getSignedUrl,
  deleteObject,
};
