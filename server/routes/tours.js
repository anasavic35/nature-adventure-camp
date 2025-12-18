const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Get all tours
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('tours')
      .select(`
        *,
        tour_tags(
          tags(
            id,
            name
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Transform the data to extract tags from the nested structure
    const transformedTours = (data || []).map((tour) => ({
      ...tour,
      tags: tour.tour_tags?.map((tt) => tt.tags).filter(Boolean) || [],
    }));

    res.json(transformedTours);
  } catch (error) {
    console.error('Get tours error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single tour
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('tours')
      .select(`
        *,
        tour_tags(
          tags(
            id,
            name
          )
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    const transformedTour = {
      ...data,
      tags: data.tour_tags?.map((tt) => tt.tags).filter(Boolean) || [],
    };

    res.json(transformedTour);
  } catch (error) {
    console.error('Get tour error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create tour
router.post('/', async (req, res) => {
  try {
    const tourData = req.body;
    const { tags, ...tourFields } = tourData;

    const { data, error } = await supabase
      .from('tours')
      .insert([tourFields])
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Add tags if provided
    if (tags && tags.length > 0) {
      const tourTags = tags.map((tagId) => ({
        tour_id: data.id,
        tag_id: tagId,
      }));

      const { error: tagsError } = await supabase
        .from('tour_tags')
        .insert(tourTags);

      if (tagsError) {
        console.error('Error adding tags:', tagsError);
      }
    }

    res.json(data);
  } catch (error) {
    console.error('Create tour error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update tour
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const tourData = req.body;
    const { tags, ...tourFields } = tourData;

    const { data, error } = await supabase
      .from('tours')
      .update(tourFields)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Update tags
    if (tags !== undefined) {
      // Delete existing tags
      await supabase.from('tour_tags').delete().eq('tour_id', id);

      // Add new tags
      if (tags.length > 0) {
        const tourTags = tags.map((tagId) => ({
          tour_id: id,
          tag_id: tagId,
        }));

        const { error: tagsError } = await supabase
          .from('tour_tags')
          .insert(tourTags);

        if (tagsError) {
          console.error('Error updating tags:', tagsError);
        }
      }
    }

    res.json(data);
  } catch (error) {
    console.error('Update tour error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete tour
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('tours')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Tour deleted successfully' });
  } catch (error) {
    console.error('Delete tour error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;


