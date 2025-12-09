const prisma = require('../prisma');
const { uniqueSlug } = require('../utils/slug');

// Helper: parse pagination
const parsePagination = (req) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = Math.min(parseInt(req.query.limit || '10', 10), 50);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

exports.list = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req);
    const where = { status: 'PUBLISHED' }; // public only
    if (req.query.category) {
      const category = await prisma.category.findUnique({ where: { slug: req.query.category }});
      if (category) where.categoryId = category.id;
    }
    const [total, items] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { id: true, username: true } }, category: true }
      })
    ]);
    res.json({ meta: { page, limit, total }, items });
  } catch (err) { next(err); }
};

exports.getBySlug = async (req, res, next) => {
  try {
    const slug = req.params.slug;
    const post = await prisma.post.findUnique({
      where: { slug },
      include: { author: { select: { id: true, username: true } }, category: true }
    });
    if (!post) return res.status(404).json({ message: 'Not found' });

    // if draft, only author or admin may view
    if (post.status === 'DRAFT') {
      const authHeader = req.headers.authorization;
      if (!authHeader) return res.status(403).json({ message: 'Forbidden' });
      const token = authHeader.split(' ')[1];
      const jwt = require('jsonwebtoken');
      const { jwtAccessSecret } = require('../config');
      let payload;
      try { payload = jwt.verify(token, jwtAccessSecret); } catch (e) { return res.status(403).json({ message: 'Forbidden' }); }
      if (payload.sub !== post.authorId && payload.role !== 'ADMIN') return res.status(403).json({ message: 'Forbidden' });
    }

    res.json(post);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { title, content, excerpt, categoryId, status } = req.body;
    const slug = await uniqueSlug('post', title);
    const post = await prisma.post.create({
      data: {
        title, content, excerpt,
        slug,
        categoryId: categoryId || null,
        status: status || 'DRAFT',
        authorId: req.user.id
      },
      include: { author: { select: { id: true, username: true }}, category: true }
    });
    res.status(201).json(post);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const id = req.params.id;
    const existing = await prisma.post.findUnique({ where: { id }});
    if (!existing) return res.status(404).json({ message: 'Not found' });
    // check owner or admin
    if (req.user.role !== 'ADMIN' && req.user.id !== existing.authorId) return res.status(403).json({ message: 'Forbidden' });

    const data = req.body;
    // if title changed, regenerate slug
    if (data.title && data.title !== existing.title) {
      data.slug = await uniqueSlug('post', data.title);
    }
    const updated = await prisma.post.update({ where: { id }, data });
    res.json(updated);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const id = req.params.id;
    const existing = await prisma.post.findUnique({ where: { id }});
    if (!existing) return res.status(404).json({ message: 'Not found' });
    if (req.user.role !== 'ADMIN' && req.user.id !== existing.authorId) return res.status(403).json({ message: 'Forbidden' });

    await prisma.post.delete({ where: { id }});
    res.status(204).send();
  } catch (err) { next(err); }
};
