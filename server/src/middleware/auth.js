// ==============================================
// Auth Middleware — Placeholder for JWT auth
// ==============================================

const { createLogger } = require('../../../shared/utils/logger');
const log = createLogger('AUTH');

/**
 * Placeholder authentication middleware.
 * In production, this would verify JWT tokens.
 */
function authenticate(req, res, next) {
  // For development, allow all requests
  const token = req.headers.authorization;

  if (process.env.NODE_ENV === 'production' && !token) {
    return res.status(401).json({ success: false, error: 'Authentication required' });
  }

  // In dev mode, set a default user
  req.user = {
    id: 'dev-user',
    role: req.headers['x-role'] || 'manager',
    name: 'Dev User',
  };

  next();
}

/**
 * Role-based access control middleware.
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Insufficient permissions' });
    }
    next();
  };
}

module.exports = { authenticate, authorize };
