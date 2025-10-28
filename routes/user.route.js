const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { validate, registerUserSchema, updateUserSchema, loginSchema, resetPasswordSchema } = require('../validation/userValidation');
const { auth, requireRole, authorize } = require('../middleware/auth');

// Enhanced middleware to handle role-based defaults and validation
const handleRoleDefaults = (req, res, next) => {
  const { role } = req.body;
  
  if (!role) {
    req.body.role = 'student'; 
  }
  
  if (!req.body.privilege) {
    if (req.body.role === 'admin') {
      req.body.privilege = 'Level 1';
    } else if (req.body.role === 'staff') { 
      req.body.privilege = 'Level 2';
    } else if (req.body.role === 'student') {
      req.body.privilege = 'Level 3'; 
    }
  }
  
  // if (req.body.role === 'student') {
  //   if (!req.body.course_code && !req.body.program) {
  //     return res.status(400).json({ 
  //       error: 'Course code or program is required for students' 
  //     });
  //   }
  // }
  
  next();
};

const validateUserAccess = (req, res, next) => {
  const targetUserId = req.params.id;
  const currentUser = req.user;
  if (currentUser.role === 'admin') {
    return next();
  }
  
  if (currentUser.id === targetUserId) {
    return next();
  }
  
  if (currentUser.role === 'staff' && req.method === 'GET') {
    return next();
  }
  return res.status(403).json({ error: 'Access denied' });
};

// ============= PUBLIC ROUTES =============
router.post('/register', handleRoleDefaults, validate(registerUserSchema), userController.register);
router.post('/login', validate(loginSchema), userController.login);
router.post('/request-password-reset', userController.forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), userController.resetPassword);

// ============= PROTECTED ROUTES (require authentication) =============
router.use(auth);

// Lougts out user
router.post("/logout", auth, authorize('admin', 'staff', 'student'), userController.logout);
router.post("/logoutAll", auth, authorize('admin', 'staff', 'student'), userController.logoutAll);

// User profile routes
router.get('/profile', userController.getProfile);
router.put('/profile', handleRoleDefaults, validate(updateUserSchema), userController.updateProfile);
router.post('/logout', userController.logout);

// ============= USER MANAGEMENT ROUTES =============
router.get('/', auth, authorize('admin'), userController.getAllUsers);
router.get('/:id', validateUserAccess, userController.getUserById);
router.put('/:id', auth, authorize('admin'), validateUserAccess, handleRoleDefaults, validate(updateUserSchema), userController.updateUser);
router.delete('/:id', requireRole(['admin']), userController.deleteUser);

// ============= ADMIN-ONLY ROUTES =============
router.get('/admin/stats', requireRole(['admin']), userController.getUserStats);
router.put('/admin/bulk-update', requireRole(['admin']), userController.bulkUpdate);

// User activation/deactivation
router.put('/:id/activate', requireRole(['admin']), userController.activateUser);
router.put('/:id/deactivate', requireRole(['admin']), userController.deactivateUser);

// // ============= ADVANCED SEARCH ROUTES =============
// // Advanced search with multiple filters
// router.post('/search/advanced', userController.advancedSearch);

// // Role-specific routes
// router.get('/role/:role', userController.getUsersByRole);
// router.get('/department/:department', userController.getUsersByDepartment);

// // ============= ADDITIONAL UTILITY ROUTES =============
// // Export user data (CSV/Excel)
// router.get('/export/csv', requireRole(['admin', 'staff']), userController.exportUsersCSV);
// router.get('/export/excel', requireRole(['admin', 'staff']), userController.exportUsersExcel);

// // Import users from file
// router.post('/import', requireRole(['admin']), userController.importUsers);

// // Student-specific routes
// router.get('/students/grades', requireRole(['admin', 'staff']), userController.getStudentGrades);
// router.put('/students/:id/promote', requireRole(['admin', 'staff']), userController.promoteStudent);

// // Staff-specific routes  
// router.get('/staff/payroll', requireRole(['admin']), userController.getPayrollData);
// router.put('/staff/:id/salary', requireRole(['admin']), userController.updateSalary);

// // Emergency contact routes
// router.get('/:id/emergency-contacts', validateUserAccess, userController.getEmergencyContacts);
// router.put('/:id/emergency-contacts', validateUserAccess, userController.updateEmergencyContacts);

// // Document management routes
// router.get('/:id/documents', validateUserAccess, userController.getUserDocuments);
// router.post('/:id/documents/upload', validateUserAccess, userController.uploadDocument);
// router.delete('/:id/documents/:docId', requireRole(['admin']), userController.deleteDocument);

// // Health records (for students)
// router.get('/students/:id/health', requireRole(['admin', 'staff']), userController.getHealthRecords);
// router.put('/students/:id/health', requireRole(['admin', 'staff']), userController.updateHealthRecords);

// // Guardian information (for students)
// router.get('/students/:id/guardian', validateUserAccess, userController.getGuardianInfo);
// router.put('/students/:id/guardian', validateUserAccess, userController.updateGuardianInfo);

// // Financial information
// router.get('/students/:id/financial', requireRole(['admin', 'staff']), userController.getFinancialInfo);
// router.put('/students/:id/financial', requireRole(['admin']), userController.updateFinancialInfo);

// // Reports and analytics
// router.get('/reports/demographics', requireRole(['admin', 'staff']), userController.getDemographicsReport);
// router.get('/reports/enrollment', requireRole(['admin', 'staff']), userController.getEnrollmentReport);
// router.get('/reports/staff-summary', requireRole(['admin']), userController.getStaffSummaryReport);

module.exports = router;