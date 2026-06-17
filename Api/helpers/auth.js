const jwt = require('jsonwebtoken');

const cookieSameSite = process.env.COOKIE_SAME_SITE || 'lax';
const cookieSecure = process.env.COOKIE_SECURE === '1' || cookieSameSite.toLowerCase() === 'none';

const generateToken = async (res, user) => {
  // Handle both real user objects and mock user objects
  const userId = user._id || user.id;
  const userEmail = user.email;
  const userRole = user.role || 'user';

  const accessToken = jwt.sign(
    {
      id: userId,
      email: userEmail,
      role: userRole
    },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '24h' }
  );

  const refreshToken = jwt.sign(
    {
      id: userId,
      email: userEmail,
      role: userRole
    },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '7d' }
  );

  // Set cookies
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: cookieSameSite,
    secure: cookieSecure
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: cookieSameSite,
    secure: cookieSecure
  });

  res.cookie('logged', true, {
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: cookieSameSite,
    secure: cookieSecure
  });

  return { accessToken, refreshToken };
};

const clearTokens = res => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.clearCookie('logged');
};

const genereteAuthToken = user => {
  const token = jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      roles: user.roles || [],
      company: user.company
        ? {
            id: user.company.id?.toString ? user.company.id.toString() : user.company.id,
            roles: user.company.roles || []
          }
        : undefined
    },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '24h' }
  );
  return { token };
};

module.exports = {
  generateToken,
  clearTokens,
  genereteAuthToken
};
