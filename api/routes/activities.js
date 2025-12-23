const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Get all activities
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('activities')
      .select(`
        *,
        activity_tags(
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
    const transformedActivities = (data || []).map((activity) => ({
      ...activity,
      tags: activity.activity_tags?.map((at) => at.tags).filter(Boolean) || [],
    }));

    res.json(transformedActivities);
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single activity
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('activities')
      .select(`
        *,
        activity_tags(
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

    const transformedActivity = {
      ...data,
      tags: data.activity_tags?.map((at) => at.tags).filter(Boolean) || [],
    };

    res.json(transformedActivity);
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create activity
router.post('/', async (req, res) => {
  try {
    const activityData = req.body;
    const { tags, ...activityFields } = activityData;

    const { data, error } = await supabase
      .from('activities')
      .insert([activityFields])
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Add tags if provided
    if (tags && tags.length > 0) {
      const activityTags = tags.map((tagId) => ({
        activity_id: data.id,
        tag_id: tagId,
      }));

      const { error: tagsError } = await supabase
        .from('activity_tags')
        .insert(activityTags);

      if (tagsError) {
        console.error('Error adding tags:', tagsError);
      }
    }

    res.json(data);
  } catch (error) {
    console.error('Create activity error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update activity
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const activityData = req.body;
    const { tags, ...activityFields } = activityData;

    const { data, error } = await supabase
      .from('activities')
      .update(activityFields)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Update tags
    if (tags !== undefined) {
      // Delete existing tags
      await supabase.from('activity_tags').delete().eq('activity_id', id);

      // Add new tags
      if (tags.length > 0) {
        const activityTags = tags.map((tagId) => ({
          activity_id: id,
          tag_id: tagId,
        }));

        const { error: tagsError } = await supabase
          .from('activity_tags')
          .insert(activityTags);

        if (tagsError) {
          console.error('Error updating tags:', tagsError);
        }
      }
    }

    res.json(data);
  } catch (error) {
    console.error('Update activity error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete activity
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Delete tags first
    await supabase.from('activity_tags').delete().eq('activity_id', id);

    // Delete activity
    const { error } = await supabase
      .from('activities')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Activity deleted successfully' });
  } catch (error) {
    console.error('Delete activity error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;


