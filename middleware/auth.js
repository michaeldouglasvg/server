// src/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/user.model'); // Updated to match your model file name

const auth = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const token = authHeader.replace('Bearer ', '');
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user by ID
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    // Check if user is active
    if (!user.is_active) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }
    
    // Check employment status for staff users (handle both nested and flat structures)
    const userRole = user.personal_info?.role || user.role;
    const employmentStatus = user.job_details?.employment_status || user.employment_status;
    
    if (userRole === 'staff' && employmentStatus !== 'Active') {
      return res.status(401).json({ error: 'Account access restricted due to employment status' });
    }
    
    // Check if token is in user's valid tokens array
    if (!user.tokens.includes(token)) {
      return res.status(401).json({ error: 'Token is invalid or has been revoked' });
    }
    
    // Update last login
    user.last_login = new Date();
    await user.save();
    
    // Create normalized user object for request
    const normalizedUser = user.toJSON();
    
    // Ensure flat properties for backward compatibility
    if (user.personal_info) {
      normalizedUser.role = user.personal_info.role;
      normalizedUser.privilege = user.personal_info.privilege;
      normalizedUser.email = user.personal_info.email;
      normalizedUser.full_name = user.personal_info.full_name;
    }
    
    // Attach normalized user to request
    req.user = normalizedUser;
    req.token = token;
    
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token has expired' });
    }
    console.error('Auth middleware error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
};

// Role constants
const ROLES = {
  ADMIN: 'admin',
  STAFF: 'staff', // Updated from TEACHER to match your schema
  STUDENT: 'student'
};

// Role-based authorization middleware (supports both flat and nested)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    // Check role from normalized user object
    const userRole = req.user.role;
    
    if (!userRole || !roles.includes(userRole)) {
      return res.status(403).json({
        error: 'You do not have permission to perform this action'
      });
    }
    
    next();
  };
};

// Updated restrictTo to match your requested format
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

// Single role check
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

// Privilege-based authorization middleware
const authorizePrivilege = (...privileges) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const userPrivilege = req.user.privilege;
    
    if (!userPrivilege || !privileges.includes(userPrivilege)) {
      return res.status(403).json({
        error: 'Insufficient privileges to perform this action'
      });
    }
    
    next();
  };
};

// Combined role and privilege authorization
const authorizeRoleAndPrivilege = (roles, privileges) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const hasRole = roles.includes(req.user.role);
    const hasPrivilege = privileges.includes(req.user.privilege);
    
    if (!hasRole || !hasPrivilege) {
      return res.status(403).json({
        error: 'Insufficient role or privileges to perform this action'
      });
    }
    
    next();
  };
};

// Admin or owner check with flexible resource owner function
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
      if (req.user._id && req.user._id.toString() === ownerId.toString()) {
        return next();
      }
      
      // Fallback to id field if _id doesn't exist
      if (req.user.id && req.user.id.toString() === ownerId.toString()) {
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

// Original authorizeOwnerOrAdmin for backward compatibility
const authorizeOwnerOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  const isAdmin = req.user.role === 'admin';
  const userId = req.user._id || req.user.id;
  const isOwner = userId && (
    userId.toString() === req.params.id || 
    userId.toString() === req.params.userId
  );
  
  if (!isAdmin && !isOwner) {
    return res.status(403).json({
      error: 'You can only access your own resources'
    });
  }
  
  next();
};

// Middleware to check if user can access student data
const authorizeStudentAccess = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  const userRole = req.user.role;
  const userId = req.user._id || req.user.id;
  
  const canAccess = userRole === 'admin' || 
                   userRole === 'staff' ||
                   (userRole === 'student' && userId && userId.toString() === req.params.id);
  
  if (!canAccess) {
    return res.status(403).json({
      error: 'You do not have permission to access student data'
    });
  }
  
  next();
};

// Middleware to logout user (remove token from valid tokens)
const logout = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const user = await User.findById(userId);
    if (user) {
      user.tokens = user.tokens.filter(token => token !== req.token);
      await user.save();
    }
    next();
  } catch (error) {
    console.error('Logout middleware error:', error);
    next();
  }
};

// Middleware to logout from all devices
const logoutAll = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const user = await User.findById(userId);
    if (user) {
      user.tokens = [];
      await user.save();
    }
    next();
  } catch (error) {
    console.error('Logout all middleware error:', error);
    next();
  }
};

// Legacy function name for backwards compatibility
const requireRole = (roles) => {
  return authorize(...roles);
};

module.exports = {
  auth,
  authorize,
  restrictTo,
  hasRole,
  authorizePrivilege,
  authorizeRoleAndPrivilege,
  authorizeOwnerOrAdmin,
  authorizeStudentAccess,
  isAdminOrOwner,
  logout,
  logoutAll,
  requireRole,
  ROLES
};