const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Get all values
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('values')
      .select(`
        *,
        values_images(
          id,
          image_url,
          created_at
        )
      `)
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
    const { images, ...valueFields } = valueData;

    const { data, error } = await supabase
      .from('values')
      .insert([valueFields])
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Add images if provided
    if (images && images.length > 0) {
      const valueImages = images.map((imageUrl) => ({
        value_id: data.id,
        image_url: imageUrl,
      }));

      const { error: imagesError } = await supabase
        .from('values_images')
        .insert(valueImages);

      if (imagesError) {
        console.error('Error adding images:', imagesError);
      }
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
    const { images, ...valueFields } = valueData;

    const { data, error } = await supabase
      .from('values')
      .update(valueFields)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Update images if provided
    if (images !== undefined) {
      // Delete existing images
      await supabase.from('values_images').delete().eq('value_id', id);

      // Add new images
      if (images.length > 0) {
        const valueImages = images.map((imageUrl) => ({
          value_id: id,
          image_url: imageUrl,
        }));

        const { error: imagesError } = await supabase
          .from('values_images')
          .insert(valueImages);

        if (imagesError) {
          console.error('Error updating images:', imagesError);
        }
      }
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

    // Delete images first
    await supabase.from('values_images').delete().eq('value_id', id);

    // Delete value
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


