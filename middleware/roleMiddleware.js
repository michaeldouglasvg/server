const ROLES = {
    ADMIN: 'admin',
    TEACHER: 'teacher',
    STUDENT: 'student'
  };
  
  const restrictTo = (...roles) => {
    return (req, res, next) => {
      if (!req.user || !req.user.role) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to perform this action'
        });
      }
  
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to perform this action'
        });
      }
      next();
    };
  };

  const hasRole = (role) => {
    return (req, res, next) => {
      if (!req.user || req.user.role !== role) {
        return res.status(403).json({
          success: false,
          message: `This action requires ${role} privileges`
        });
      }
      next();
    };
  };
  
  const isAdminOrOwner = (resourceIdParam, getResourceOwnerIdFunc) => {
    return async (req, res, next) => {
      try {
        if (req.user.role === ROLES.ADMIN) {
          return next();
        }
  
        const resourceId = req.params[resourceIdParam];
        if (!resourceId) {
          return res.status(400).json({
            success: false,
            message: 'Resource ID is required'
          });
        }
  
        const ownerId = await getResourceOwnerIdFunc(resourceId);
        if (req.user.id.toString() === ownerId.toString()) {
          return next();
        }
  
        return res.status(403).json({
          success: false,
          message: 'You must be an admin or the owner to perform this action'
        });
      } catch (error) {
        return res.status(500).json({
          success: false,
          message: 'Error checking permissions',
          error: error.message
        });
      }
    };
  };
  
  module.exports = {
    ROLES,
    restrictTo,
    hasRole,
    isAdminOrOwner
  };