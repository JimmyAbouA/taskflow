const express = require('express');
const { param, query } = require('express-validator');

const { listPublicProjects, getPublicProject } = require('../controllers/publicController');
const validate = require('../middleware/validate');
const { PROJECT_STATUSES } = require('../constants');

const router = express.Router();

// Read-only and deliberately without `protect`: this feeds the public site.
router.get(
  '/projects',
  [
    query('status').optional().isIn(PROJECT_STATUSES),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
  ],
  validate,
  listPublicProjects
);

router.get(
  '/projects/:id',
  [param('id').isMongoId().withMessage('Invalid project id')],
  validate,
  getPublicProject
);

module.exports = router;
