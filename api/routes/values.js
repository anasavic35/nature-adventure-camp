const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Get all values
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('values')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data || []);
  } catch (error) {
    console.error('Get values error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create value
router.post('/', async (req, res) => {
  try {
    const valueData = req.body;

    const { data, error } = await supabase
      .from('values')
      .insert([valueData])
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Create value error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update value
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const valueData = req.body;

    const { data, error } = await supabase
      .from('values')
      .update(valueData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Update value error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete value
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('values')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Value deleted successfully' });
  } catch (error) {
    console.error('Delete value error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;


