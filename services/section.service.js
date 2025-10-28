const Section = require('../models/section.model');
const User = require('../models/user.model');

const sectionService = {
  async createSection(sectionData, userId) {
    try {
      const existingSection = await Section.findOne({ 
        'basic_info.section_name': sectionData.basic_info?.section_name,
        'basic_info.course_name': sectionData.basic_info?.course_name,
        'basic_info.semester': sectionData.basic_info?.semester
      });
      
      if (existingSection) {
        return {
          success: false,
          message: 'A section with this name already exists for this course and semester',
          data: null
        };
      }
      const sectionObj = {
        basic_info: {
          section_name: sectionData.basic_info?.section_name || '',
          sec_name: sectionData.basic_info?.sec_name || '',
          course_name: sectionData.basic_info?.course_name || '',
          semester: sectionData.basic_info?.semester || ''
        },
        schedule: {
          classroom: sectionData.schedule?.classroom || '',
          class_times: sectionData.schedule?.class_times || ''
        },
        participants: {
          instructor: sectionData.participants?.instructor || null,
          students: sectionData.participants?.students || []
        },
        is_active: sectionData.is_active !== undefined ? sectionData.is_active : true,
        created_by: userId,
        last_modified_by: userId
      };
      Object.keys(sectionData).forEach(key => {
        if (!['basic_info', 'schedule', 'participants', 'is_active'].includes(key)) {
          sectionObj[key] = sectionData[key];
        }
      });
      const section = new Section(sectionObj);
      await section.save();
      if (section.participants.instructor) {
        await section.populate('participants.instructor', 'full_name email');
      }
      return section;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to create section',
        data: null
      };
    }
  },

  async getSections(search = '', filter = 'all', sort = 'asc') {
    try {
      let query = {};
      if (filter === 'active') {
        query.is_active = true;
      } else if (filter === 'inactive') {
        query.is_active = false;
      } else if (filter === 'withInstructor') {
        query['participants.instructor'] = { $ne: null };
      }

      if (search) {
        query.$or = [
          { 'basic_info.section_name': { $regex: search, $options: 'i' } },
          { 'basic_info.sec_name': { $regex: search, $options: 'i' } },
          { 'basic_info.course_name': { $regex: search, $options: 'i' } },
          { 'basic_info.semester': { $regex: search, $options: 'i' } },
          { 'schedule.classroom': { $regex: search, $options: 'i' } }
        ];
      }
      const sortOptions = { 'basic_info.section_name': sort === 'asc' ? 1 : -1 };
      const sections = await Section.find(query)
        .sort(sortOptions)
        .populate('participants.instructor', 'full_name email')
        .populate('created_by', 'full_name email')
        .populate('last_modified_by', 'full_name email');
      return sections;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to retrieve sections',
        data: []
      };
    }
  },

  // Get section by ID
  async getSectionById(sectionId) {
    try {
      const section = await Section.findById(sectionId)
        .populate('participants.instructor', 'full_name email')
        .populate('participants.students', 'full_name email')
        .populate('created_by', 'full_name email')
        .populate('last_modified_by', 'full_name email');
      if (!section) {
        return {
          success: false,
          message: 'Section not found',
          data: null
        };
      }
      return section;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to retrieve section',
        data: null
      };
    }
  },

  async updateSection(sectionId, sectionData, userId) {
    try {
      const section = await Section.findById(sectionId);
      if (!section) {
        return {
          success: false,
          message: 'Section not found',
          data: null
        };
      }
      if (sectionData.basic_info) {
        Object.keys(sectionData.basic_info).forEach(key => {
          if (sectionData.basic_info[key] !== undefined) {
            section.basic_info[key] = sectionData.basic_info[key];
          }
        });
      }
      if (sectionData.schedule) {
        Object.keys(sectionData.schedule).forEach(key => {
          if (sectionData.schedule[key] !== undefined) {
            section.schedule[key] = sectionData.schedule[key];
          }
        });
      }
      if (sectionData.participants) {
        Object.keys(sectionData.participants).forEach(key => {
          if (sectionData.participants[key] !== undefined) {
            section.participants[key] = sectionData.participants[key];
          }
        });
      }
      if (sectionData.is_active !== undefined) {
        section.is_active = sectionData.is_active;
      }
      Object.keys(sectionData).forEach(key => {
        if (!['basic_info', 'schedule', 'participants', 'is_active'].includes(key)) {
          section[key] = sectionData[key];
        }
      });

      if (userId) section.last_modified_by = userId;
      await section.save();
      if (section.participants.instructor) {
        await section.populate('participants.instructor', 'full_name email');
      }
      return section;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to update section',
        data: null
      };
    }
  },

  // Delete section
  async deleteSection(sectionId) {
    try {
      const section = await Section.findById(sectionId);
      if (!section) {
        return {
          success: false,
          message: 'Section not found',
          data: null
        };
      }
      await Section.findByIdAndDelete(sectionId);
      return { deletedId: sectionId };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to delete section',
        data: null
      };
    }
  },
  
  async addStudentToSection(sectionId, studentId) {
    try {
      const [section, student] = await Promise.all([
        Section.findById(sectionId),
        User.findById(studentId)
      ]);
      
      if (!section) {
        return {
          success: false,
          message: 'Section not found',
          data: null
        };
      }
      if (!student) {
        return {
          success: false,
          message: 'Student not found',
          data: null
        };
      }
      if (student.role !== 'student') {
        return {
          success: false,
          message: 'User is not a student',
          data: null
        };
      }
      if (section.participants.students.includes(studentId)) {
        return {
          success: false,
          message: 'Student is already enrolled in this section',
          data: null
        };
      }
      section.participants.students.push(studentId);
      await section.save();
      return section;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to add student to section',
        data: null
      };
    }
  },
  
  // Remove student from section
  async removeStudentFromSection(sectionId, studentId) {
    try {
      const section = await Section.findById(sectionId);
      
      if (!section) {
        return {
          success: false,
          message: 'Section not found',
          data: null
        };
      }
      if (!section.participants.students.includes(studentId)) {
        return {
          success: false,
          message: 'Student is not enrolled in this section',
          data: null
        };
      }
      
      section.participants.students = section.participants.students.filter(
        id => id.toString() !== studentId
      );
      await section.save();
      return section;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to remove student from section',
        data: null
      };
    }
  },
  
  async assignInstructor(sectionId, instructorId, userId) {
    try {
      const [section, instructor] = await Promise.all([
        Section.findById(sectionId),
        User.findById(instructorId)
      ]);
      
      if (!section) {
        return {
          success: false,
          message: 'Section not found',
          data: null
        };
      }
      if (!instructor) {
        return {
          success: false,
          message: 'Instructor not found',
          data: null
        };
      }
      
      if (instructor.role !== 'teacher' && instructor.role !== 'admin') {
        return {
          success: false,
          message: 'User is not an instructor',
          data: null
        };
      }
      section.participants.instructor = instructorId;
      if (userId) {
        section.last_modified_by = userId;
      }
      
      await section.save();
      await section.populate('participants.instructor', 'full_name email');
      return section;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to assign instructor',
        data: null
      };
    }
  },
  
  // Get sections by instructor
  async getSectionsByInstructor(instructorId) {
    try {
      const sections = await Section.find({ 'participants.instructor': instructorId })
        .populate('participants.instructor', 'full_name email');
      return sections;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to retrieve instructor sections',
        data: []
      };
    }
  },
  
  async getSectionsByStudent(studentId) {
    try {
      const sections = await Section.find({ 'participants.students': studentId })
        .populate('participants.instructor', 'full_name email');
      return sections;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to retrieve student sections',
        data: []
      };
    }
  },
  
  async getStudentCount(sectionId) {
    try {
      const section = await Section.findById(sectionId);
      if (!section) {
        return {
          success: false,
          message: 'Section not found',
          data: null
        };
      }
      return  { count: section.participants.students.length };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to get student count',
        data: null
      };
    }
  },
  
  // Check if section is full (optional, based on maximum capacity)
  async isSectionFull(sectionId, maxCapacity = 30) {
    try {
      const countResult = await this.getStudentCount(sectionId);
      
      if (!countResult.success) {
        return countResult;
      }
      const isFull = countResult.data.count >= maxCapacity;
      return { isFull, currentCount: countResult.data.count, maxCapacity };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to check section capacity',
        data: null
      };
    }
  }
};

module.exports = sectionService;