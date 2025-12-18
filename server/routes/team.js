const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Get all team members
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('team')
      .select(`
        *,
        team_images(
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
    console.error('Get team error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create team member
router.post('/', async (req, res) => {
  try {
    const teamData = req.body;
    const { images, ...teamFields } = teamData;

    const { data, error } = await supabase
      .from('team')
      .insert([teamFields])
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Add images if provided
    if (images && images.length > 0) {
      const teamImages = images.map((imageUrl) => ({
        team_id: data.id,
        image_url: imageUrl,
      }));

      const { error: imagesError } = await supabase
        .from('team_images')
        .insert(teamImages);

      if (imagesError) {
        console.error('Error adding images:', imagesError);
      }
    }

    res.json(data);
  } catch (error) {
    console.error('Create team member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update team member
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const teamData = req.body;
    const { images, ...teamFields } = teamData;

    const { data, error } = await supabase
      .from('team')
      .update(teamFields)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Update images if provided
    if (images !== undefined) {
      // Delete existing images
      await supabase.from('team_images').delete().eq('team_id', id);

      // Add new images
      if (images.length > 0) {
        const teamImages = images.map((imageUrl) => ({
          team_id: id,
          image_url: imageUrl,
        }));

        const { error: imagesError } = await supabase
          .from('team_images')
          .insert(teamImages);

        if (imagesError) {
          console.error('Error updating images:', imagesError);
        }
      }
    }

    res.json(data);
  } catch (error) {
    console.error('Update team member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete team member
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Delete images first
    await supabase.from('team_images').delete().eq('team_id', id);

    // Delete team member
    const { error } = await supabase
      .from('team')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Team member deleted successfully' });
  } catch (error) {
    console.error('Delete team member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;


