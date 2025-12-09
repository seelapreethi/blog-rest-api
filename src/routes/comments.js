const express = require('express');
const router = express.Router();
const commentsController = require('../controllers/commentsController');
const { authenticate } = require('../middleware/auth');

// nested fetch under posts slug: handled in posts route? We'll use dedicated endpoints:
// GET /posts/:slug/comments
// POST /posts/:slug/comments => create
router.get('/post/:slug', commentsController.listForPost);
router.post('/post/:slug', authenticate, commentsController.create);

// simple endpoints for edit/delete
router.put('/:id', authenticate, commentsController.update);
router.delete('/:id', authenticate, commentsController.remove);

module.exports = router;
