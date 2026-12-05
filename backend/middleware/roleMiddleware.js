// authorize('admin') / authorize('volunteer', 'provider') - role-based access control
const httpError = require('../utils/httpError');

exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.role)) {
    return next(httpError(403, 'You do not have permission to access this.'));
  }
  next();
};
