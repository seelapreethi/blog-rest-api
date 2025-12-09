const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { jwtAccessSecret, jwtRefreshSecret, accessTokenExpiresMinutes, refreshTokenExpiresDays } = require('../config');

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

const verifyPassword = async (plain, hash) => {
  return await bcrypt.compare(plain, hash);
};

const createAccessToken = (user) => {
  const payload = { sub: user.id, role: user.role };
  return jwt.sign(payload, jwtAccessSecret, { expiresIn: `${accessTokenExpiresMinutes}m` });
};

const createRefreshToken = (user) => {
  const payload = { sub: user.id, role: user.role };
  return jwt.sign(payload, jwtRefreshSecret, { expiresIn: `${refreshTokenExpiresDays}d` });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, jwtAccessSecret);
};

module.exports = {
  hashPassword,
  verifyPassword,
  createAccessToken,
  createRefreshToken,
  verifyAccessToken
};
