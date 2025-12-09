const slugify = require('slugify');
const prisma = require('../prisma');

async function uniqueSlug(model, title) {
  const base = slugify(title, { lower: true, strict: true }).slice(0, 50);
  let slug = base;
  let i = 1;
  // model: 'post' or 'category'
  while (await prisma[model].findUnique({ where: { slug } })) {
    slug = `${base}-${i}`;
    i++;
  }
  return slug;
}

module.exports = { uniqueSlug };
