const express = require('express');
const router = express.Router();
const categoriesController = require('../controllers/categoriesController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', categoriesController.list);
router.get('/:slug/posts', categoriesController.postsInCategory);

// admin endpoints
router.post('/', authenticate, requireRole('ADMIN'), categoriesController.create);
router.put('/:id', authenticate, requireRole('ADMIN'), categoriesController.update);
router.delete('/:id', authenticate, requireRole('ADMIN'), categoriesController.remove);

module.exports = router;
