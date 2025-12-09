const express = require('express');
const router = express.Router();
const postsController = require('../controllers/postsController');
const { authenticate } = require('../middleware/auth');

// Public list + get
router.get('/', postsController.list);
router.get('/:slug', postsController.getBySlug);

// Auth required
router.post('/', authenticate, postsController.create);
router.put('/:id', authenticate, postsController.update);
router.delete('/:id', authenticate, postsController.remove);

module.exports = router;
