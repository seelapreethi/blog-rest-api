const prisma = require('../prisma');
const { uniqueSlug } = require('../utils/slug');

exports.list = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany();
    res.json(categories);
  } catch (err) { next(err); }
};

exports.postsInCategory = async (req, res, next) => {
  try {
    const slug = req.params.slug;
    const category = await prisma.category.findUnique({ where: { slug }});
    if (!category) return res.status(404).json({ message: 'Not found' });
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const [total, items] = await Promise.all([
      prisma.post.count({ where: { categoryId: category.id, status: 'PUBLISHED' }}),
      prisma.post.findMany({
        where: { categoryId: category.id, status: 'PUBLISHED' },
        skip: parseInt(skip), take: parseInt(limit),
        include: { author: { select: { id: true, username: true }}, category: true }
      })
    ]);
    res.json({ meta: { page, limit, total }, items });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const slug = await uniqueSlug('category', name);
    const cat = await prisma.category.create({ data: { name, description, slug }});
    res.status(201).json(cat);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const id = req.params.id;
    const data = req.body;
    if (data.name) data.slug = await uniqueSlug('category', data.name);
    const updated = await prisma.category.update({ where: { id }, data });
    res.json(updated);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const id = req.params.id;
    await prisma.category.delete({ where: { id }});
    res.status(204).send();
  } catch (err) { next(err); }
};
