require('dotenv').config();
module.exports = {
  port: process.env.PORT || 8000,
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  accessTokenExpiresMinutes: parseInt(process.env.ACCESS_TOKEN_EXPIRES_MINUTES || '15', 10),
  refreshTokenExpiresDays: parseInt(process.env.REFRESH_TOKEN_EXPIRES_DAYS || '7', 10)
};
