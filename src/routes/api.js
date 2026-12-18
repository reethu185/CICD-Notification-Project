const express = require('express');
const {
  getStatusData,
  getBuildsData,
  getNotificationsData
} = require('../data/pipelineData');

const router = express.Router();

/**
 * Parse and validate optional positive integer `limit` query parameter.
 */
function parseLimitParam(rawLimit) {
  if (rawLimit === undefined) {
    return { valid: true, value: undefined };
  }

  const parsed = Number(rawLimit);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 50) {
    return {
      valid: false,
      message: 'Query parameter "limit" must be an integer between 1 and 50.'
    };
  }

  return { valid: true, value: parsed };
}

/**
 * GET /api/status
 * Returns application, deployment, and pipeline stage status.
 */
router.get('/status', (req, res) => {
  res.status(200).json(getStatusData());
});

/**
 * GET /api/builds
 * Returns build statistics and recent build history.
 */
router.get('/builds', (req, res) => {
  const limitCheck = parseLimitParam(req.query.limit);
  if (!limitCheck.valid) {
    return res.status(400).json({
      error: 'Bad Request',
      message: limitCheck.message
    });
  }

  return res.status(200).json(getBuildsData(limitCheck.value));
});

/**
 * GET /api/notifications
 * Returns email & slack channel configuration status and notification history.
 */
router.get('/notifications', (req, res) => {
  const limitCheck = parseLimitParam(req.query.limit);
  if (!limitCheck.valid) {
    return res.status(400).json({
      error: 'Bad Request',
      message: limitCheck.message
    });
  }

  return res.status(200).json(getNotificationsData(limitCheck.value));
});

module.exports = router;
