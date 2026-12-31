const express = require('express');
const router = express.Router();
const Report = require('../models/Report');

// Get all reports (Admin)
router.get('/', async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get reports', error: error.message });
  }
});

// Upsert/sync report by clientId
router.post('/sync', async (req, res) => {
  try {
    const data = req.body;
    const clientId = String(data.clientId || data.id || Date.now());
    const report = await Report.findOneAndUpdate(
      { clientId },
      { ...data, clientId },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to sync report', error: error.message });
  }
});

module.exports = router;
