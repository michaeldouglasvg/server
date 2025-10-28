const sectionService = require('../services/section.service');
const sectionValidator = require('../validation/sectionValidator');

const sectionController = {
  // Create new section
  createSection: async (req, res) => {
    try {
      // Validate request body
      const { error, value } = sectionValidator.validateCreate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => ({
            field: detail.path[0],
            message: detail.message
          }))
        });
      }

      // Get user ID from authenticated request
      const userId = req.user ? req.user._id : null;

      // Create new section using the service
      const newSection = await sectionService.createSection(value, userId);

      return res.status(201).json({
        success: true,
        message: 'Section created successfully',
        data: newSection
      });
    } catch (error) {
      console.error('Error creating section:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create section',
        error: error.message
      });
    }
  },

  // Get all sections with optional filtering
  getSections: async (req, res) => {
    try {
      const { search = '', filter = 'all', sort = 'asc' } = req.query;
      
      // Get sections using the service
      const sections = await sectionService.getSections(search, filter, sort);
        
      return res.status(200).json({
        success: true,
        message: 'Sections retrieved successfully',
        count: sections.length,
        data: sections
      });
    } catch (error) {
      console.error('Error retrieving sections:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve sections',
        error: error.message
      });
    }
  },

  // Get section by ID
  getSectionById: async (req, res) => {
    try {
      const sectionId = req.params.id;
      
      // Get section using the service
      const section = await sectionService.getSectionById(sectionId);
        
      if (!section) {
        return res.status(404).json({
          success: false,
          message: 'Section not found'
        });
      }
      
      return res.status(200).json({
        success: true,
        message: 'Section retrieved successfully',
        data: section
      });
    } catch (error) {
      console.error('Error retrieving section:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve section',
        error: error.message
      });
    }
  },

  // Update section
  updateSection: async (req, res) => {
    try {
      const sectionId = req.params.id;
      
      // Validate request body
      const { error, value } = sectionValidator.validateUpdate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => ({
            field: detail.path[0],
            message: detail.message
          }))
        });
      }
      
      // Get user ID from authenticated request
      const userId = req.user ? req.user._id : null;
      
      // Update section using the service
      const updatedSection = await sectionService.updateSection(sectionId, value, userId);
      
      if (!updatedSection) {
        return res.status(404).json({
          success: false,
          message: 'Section not found'
        });
      }
      
      return res.status(200).json({
        success: true,
        message: 'Section updated successfully',
        data: updatedSection
      });
    } catch (error) {
      console.error('Error updating section:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update section',
        error: error.message
      });
    }
  },

  // Delete section
  deleteSection: async (req, res) => {
    try {
      const sectionId = req.params.id;
      
      // Delete section using the service
      const success = await sectionService.deleteSection(sectionId);
      
      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Section not found'
        });
      }
      
      return res.status(200).json({
        success: true,
        message: 'Section deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting section:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete section',
        error: error.message
      });
    }
  },

  // Add student to section
  addStudentToSection: async (req, res) => {
    try {
      const { sectionId } = req.params;
      const { studentId } = req.body;
      
      if (!studentId) {
        return res.status(400).json({
          success: false,
          message: 'Student ID is required'
        });
      }
      
      const section = await sectionService.addStudentToSection(sectionId, studentId);
      
      return res.status(200).json({
        success: true,
        message: 'Student added to section successfully',
        data: section
      });
    } catch (error) {
      console.error('Error adding student to section:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to add student to section',
        error: error.message
      });
    }
  },
  
  // Remove student from section
  removeStudentFromSection: async (req, res) => {
    try {
      const { sectionId, studentId } = req.params;
      
      const section = await sectionService.removeStudentFromSection(sectionId, studentId);
      
      return res.status(200).json({
        success: true,
        message: 'Student removed from section successfully',
        data: section
      });
    } catch (error) {
      console.error('Error removing student from section:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to remove student from section',
        error: error.message
      });
    }
  },
  
  // Assign instructor to section
  assignInstructor: async (req, res) => {
    try {
      const { sectionId } = req.params;
      const { instructorId } = req.body;
      
      if (!instructorId) {
        return res.status(400).json({
          success: false,
          message: 'Instructor ID is required'
        });
      }
      
      // Get user ID from authenticated request
      const userId = req.user ? req.user._id : null;
      
      const section = await sectionService.assignInstructor(sectionId, instructorId, userId);
      
      return res.status(200).json({
        success: true,
        message: 'Instructor assigned to section successfully',
        data: section
      });
    } catch (error) {
      console.error('Error assigning instructor to section:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to assign instructor to section',
        error: error.message
      });
    }
  },
  
  // Get sections by instructor
  getSectionsByInstructor: async (req, res) => {
    try {
      const { instructorId } = req.params;
      
      const sections = await sectionService.getSectionsByInstructor(instructorId);
      
      return res.status(200).json({
        success: true,
        message: 'Sections retrieved successfully',
        count: sections.length,
        data: sections
      });
    } catch (error) {
      console.error('Error retrieving sections by instructor:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve sections by instructor',
        error: error.message
      });
    }
  },
  
  // Get sections by student
  getSectionsByStudent: async (req, res) => {
    try {
      const { studentId } = req.params;
      
      const sections = await sectionService.getSectionsByStudent(studentId);
      
      return res.status(200).json({
        success: true,
        message: 'Sections retrieved successfully',
        count: sections.length,
        data: sections
      });
    } catch (error) {
      console.error('Error retrieving sections by student:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve sections by student',
        error: error.message
      });
    }
  }
};

module.exports = sectionController;