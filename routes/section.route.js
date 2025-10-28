// src/routes/sectionRoutes.js
const express = require('express');
const router = express.Router();
const sectionController = require('../controllers/section.controller');
const { auth, requireRole, authorize } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(auth);

// CREATE: Register new section (admin and teacher only)
router.post('/register', auth, authorize('admin'), sectionController.createSection);

// READ: Get all sections with optional filters
router.get('/',auth, authorize('admin'), sectionController.getSections);

// READ: Get specific section by ID
router.get('/:id', auth, authorize('admin'), sectionController.getSectionById);

// UPDATE: Update section details (admin and teacher only)
router.put('/:id', auth, authorize('admin', 'teacher'), sectionController.updateSection);

// DELETE: Delete section (admin only)
router.delete('/:id', auth, authorize('admin'), sectionController.deleteSection);

// STUDENT MANAGEMENT: Add student to section (admin and teacher only)
router.post('/:sectionId/students', auth, authorize('admin', 'teacher'), sectionController.addStudentToSection);

// STUDENT MANAGEMENT: Remove student from section (admin and teacher only)
router.delete('/:sectionId/students/:studentId', auth, authorize('admin', 'teacher'), sectionController.removeStudentFromSection);

// INSTRUCTOR MANAGEMENT: Assign instructor to section (admin only)
router.post('/:sectionId/instructor', auth, authorize('admin'), sectionController.assignInstructor);

// READ: Get sections by instructor
router.get('/instructor/:instructorId', auth, authorize('admin'), sectionController.getSectionsByInstructor);

// READ: Get sections by student
router.get('/student/:studentId', auth, authorize('admin', 'teacher'), sectionController.getSectionsByStudent);

module.exports = router;