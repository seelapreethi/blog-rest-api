const jwt = require('jsonwebtoken');
const { jwtAccessSecret } = require('../config');
const prisma = require('../prisma');

const authenticate = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, jwtAccessSecret);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) return res.status(401).json({ message: 'Unauthorized' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

const requireRole = (role) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  if (req.user.role !== role && req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
};

const requireOwnerOrAdmin = (ownerIdField = 'authorId') => async (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  // ownerId passed by controller via req.resourceOwnerId
  const ownerId = req.resourceOwnerId;
  if (!ownerId) return res.status(400).json({ message: 'owner id not set' });
  if (req.user.role === 'ADMIN' || req.user.id === ownerId) return next();
  return res.status(403).json({ message: 'Forbidden' });
};

module.exports = { authenticate, requireRole, requireOwnerOrAdmin };
