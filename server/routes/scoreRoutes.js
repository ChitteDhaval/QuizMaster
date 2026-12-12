const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/scoreController');

// Scores / Leaderboard
router.get('/', scoreController.getScores);
router.post('/', scoreController.submitScore);

module.exports = router;
