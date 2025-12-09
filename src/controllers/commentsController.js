const prisma = require('../prisma');

const parsePagination = (req) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = Math.min(parseInt(req.query.limit || '10', 10), 50);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

exports.listForPost = async (req, res, next) => {
  try {
    const slug = req.params.slug;
    const post = await prisma.post.findUnique({ where: { slug }});
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const { page, limit, skip } = parsePagination(req);
    // Return approved comments only
    const [total, items] = await Promise.all([
      prisma.comment.count({ where: { postId: post.id, status: 'APPROVED' } }),
      prisma.comment.findMany({
        where: { postId: post.id, status: 'APPROVED' },
        skip, take: limit,
        orderBy: { createdAt: 'asc' },
        include: { author: { select: { id: true, username: true } } }
      })
    ]);
    res.json({ meta: { page, limit, total }, items });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const slug = req.params.slug;
    const post = await prisma.post.findUnique({ where: { slug }});
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const { content, parentCommentId } = req.body;
    const comment = await prisma.comment.create({
      data: {
        postId: post.id,
        authorId: req.user.id,
        content,
        parentCommentId: parentCommentId || null,
        status: 'PENDING'
      }
    });
    res.status(201).json(comment);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const id = req.params.id;
    const existing = await prisma.comment.findUnique({ where: { id }});
    if (!existing) return res.status(404).json({ message: 'Not found' });
    if (req.user.role !== 'ADMIN' && req.user.id !== existing.authorId) return res.status(403).json({ message: 'Forbidden' });

    const updated = await prisma.comment.update({ where: { id }, data: req.body });
    res.json(updated);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const id = req.params.id;
    const existing = await prisma.comment.findUnique({ where: { id }});
    if (!existing) return res.status(404).json({ message: 'Not found' });
    if (req.user.role !== 'ADMIN' && req.user.id !== existing.authorId) return res.status(403).json({ message: 'Forbidden' });

    await prisma.comment.delete({ where: { id }});
    res.status(204).send();
  } catch (err) { next(err); }
};
