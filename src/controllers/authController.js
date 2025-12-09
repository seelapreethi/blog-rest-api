const { validationResult } = require('express-validator');
const prisma = require('../prisma');
const { hashPassword, verifyPassword, createAccessToken, createRefreshToken } = require('../utils/auth');

exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { username, email, password } = req.body;
    const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] }});
    if (existing) return res.status(409).json({ message: 'User exists' });

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { username, email, passwordHash }
    });

    res.status(201).json({ id: user.id, username: user.username, email: user.email, role: user.role });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { usernameOrEmail, password } = req.body;
    const user = await prisma.user.findFirst({ where: { OR: [{ email: usernameOrEmail }, { username: usernameOrEmail }] }});
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });

    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);

    res.json({ accessToken, refreshToken, tokenType: 'bearer', expiresIn: process.env.ACCESS_TOKEN_EXPIRES_MINUTES || 15 });
  } catch (err) { next(err); }
};

exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: 'Refresh token required' });

    const jwt = require('jsonwebtoken');
    const { jwtRefreshSecret } = require('../config');
    let payload;
    try {
      payload = jwt.verify(refreshToken, jwtRefreshSecret);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
    const user = await prisma.user.findUnique({ where: { id: payload.sub }});
    if (!user) return res.status(401).json({ message: 'Invalid refresh token' });

    const newAccess = createAccessToken(user);
    res.json({ accessToken: newAccess });
  } catch (err) { next(err); }
};
