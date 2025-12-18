const express = require('express');
const router = express.Router();
const multer = require('multer');
const supabase = require('../config/supabase');

// Configure multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// Upload file to Supabase Storage
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const { bucket, path: filePath } = req.body;
    if (!bucket || !filePath) {
      return res.status(400).json({ error: 'Bucket and path are required' });
    }

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: true,
      });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    res.json({
      path: data.path,
      url: urlData.publicUrl,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete file from Supabase Storage
router.delete('/delete', async (req, res) => {
  try {
    const { bucket, path: filePath } = req.body;
    if (!bucket || !filePath) {
      return res.status(400).json({ error: 'Bucket and path are required' });
    }

    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath]);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// List files in a bucket
router.get('/list', async (req, res) => {
  try {
    const { bucket, path = '', limit = 100, offset = 0 } = req.query;
    if (!bucket) {
      return res.status(400).json({ error: 'Bucket is required' });
    }

    const { data, error } = await supabase.storage
      .from(bucket)
      .list(path, {
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data || []);
  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get public URL for a file
router.get('/url', async (req, res) => {
  try {
    const { bucket, path: filePath } = req.query;
    if (!bucket || !filePath) {
      return res.status(400).json({ error: 'Bucket and path are required' });
    }

    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    res.json({ url: data.publicUrl });
  } catch (error) {
    console.error('Get URL error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;


