const jwt = require('jsonwebtoken');

// Mock user for testing
const mockUser = {
  id: '000000000000000000000001',
  email: 'test@meblabs.com',
  name: 'Test User',
  roles: ['user'],
  company: {
    id: '00000000000000000000000a',
    roles: []
  }
};

const normalizeUser = user => {
  const roles = user.roles || (user.role ? [user.role] : []);
  const company = {
    id: user.company?.id,
    roles: user.company?.roles || []
  };
  return { ...user, roles, company };
};

const setAuthUser = (req, res, user) => {
  const normalized = normalizeUser(user);
  req.user = normalized;
  res.locals.user = normalized;
  return normalized;
};

const isAuth = (req, res, next) => {
  // Check for token in cookies or Authorization header
  let token = req.cookies?.accessToken;

  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }

  if (!token) {
    setAuthUser(req, res, mockUser); // For testing, just use mock user
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    setAuthUser(req, res, decoded);
    return next();
  } catch (error) {
    // If token is invalid, still use mock user for testing
    setAuthUser(req, res, mockUser);
    return next();
  }
};

const isAuthRt = (req, res, next) => {
  setAuthUser(req, res, mockUser);
  next();
};

const isAuthRtlogout = (req, res, next) => {
  setAuthUser(req, res, mockUser);
  next();
};

const isAuthChangePassword = (req, res, next) => {
  setAuthUser(req, res, mockUser);
  next();
};

module.exports = {
  isAuth,
  isAuthRt,
  isAuthRtlogout,
  isAuthChangePassword
};
