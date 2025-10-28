const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userService = {
  generateToken(user) {
    return jwt.sign(
      { id: user._id, email: user.personal_info.email, role: user.personal_info.role, privilege: user.personal_info.privilege },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
  },

  sanitizeUserData(userData) {
    if (!userData) return null;
    const sanitized = JSON.parse(JSON.stringify(userData));
    if (sanitized.personal_info) {
      delete sanitized.personal_info.password;
    }
    delete sanitized.tokens;
    delete sanitized.reset_token;
    delete sanitized.reset_token_expiry;
    return sanitized;
  },

  async registerUser(userData) {
    try {
      const email = userData.personal_info?.email || userData.email;
      if (!email) throw new Error('Email is required');

      const existingUser = await User.findOne({ 'personal_info.email': email });
      if (existingUser) throw new Error('User already exists with this email');

      if (userData.job_details?.employee_id) {
        const existingEmployee = await User.findOne({ 'job_details.employee_id': userData.job_details.employee_id });
        if (existingEmployee) throw new Error('Employee ID already exists');
      }

      if (userData.student_details?.student_id) {
        const existingStudent = await User.findOne({ 'student_details.student_id': userData.student_details.student_id });
        if (existingStudent) throw new Error('Student ID already exists');
      }

      const structuredUserData = {
        personal_info: {
          full_name: userData.personal_info?.full_name || userData.full_name,
          first_name: userData.personal_info?.first_name || userData.first_name || '',
          middle_name: userData.personal_info?.middle_name || userData.middle_name || '',
          last_name: userData.personal_info?.last_name || userData.last_name || '',
          email: email,
          password: userData.personal_info?.password || userData.password,
          role: userData.personal_info?.role || userData.role || 'student',
          privilege: userData.personal_info?.privilege || userData.privilege || (userData.role === 'admin' ? 'Level 1' : userData.role === 'staff' ? 'Level 2' : 'Level 3'),
          course_code: userData.personal_info?.course_code || userData.course_code || '',
          phone: userData.personal_info?.phone || userData.phone || '',
          profile_photo: userData.personal_info?.profile_photo || userData.profile_photo || '',
          ...userData.personal_info
        },
        job_details: userData.job_details || {},
        qualifications: userData.qualifications || {},
        bank_details: userData.bank_details || {},
        'salary_&_benefits': userData['salary_&_benefits'] || {},
        'leave_&_attendance': userData['leave_&_attendance'] || {},
        training: userData.training || {},
        documentation: userData.documentation || {},
        emergency_contact: userData.emergency_contact || {},
        system_access: userData.system_access || {},
        student_details: userData.student_details || {},
        financial: userData.financial || {},
        health: userData.health || {},
        guardian: userData.guardian || {}
      };

      const user = new User(structuredUserData);
      const token = this.generateToken(user);
      user.tokens = [token];
      
      await user.save();
      
      return {
        user: this.sanitizeUserData(user.toJSON()),
        token,
        message: "User Created Successfully!!!",
        success: true 
      };
    } catch (error) {
      throw error;
    }
  },

  async loginUser(loginData) {
    const email = loginData.personal_info?.email || loginData.email;
    const full_name = loginData.personal_info?.full_name || loginData.full_name;
    const password = loginData.personal_info?.password || loginData.password;
    try {
      let user;
      if (email) {
        user = await User.findOne({ 'personal_info.email': email });
      } else if (full_name) {
        user = await User.findOne({ 'personal_info.full_name': full_name });
      } else {
        throw new Error("Either email or full_name is required");
      }
      
      if (!user) throw new Error("Invalid login credentials (user not found)");
      
      const isMatch = await user.comparePassword(password);
      if (!isMatch) throw new Error("Invalid login credentials (wrong password)");
      if (!user.is_active) throw new Error("Account is deactivated, Contact administrator");
      
      const token = this.generateToken(user);
      user.tokens.push(token);
      user.last_login = new Date();
      await user.save();
      
      return { user: user.toJSON(), token };
    } catch (error) {
      throw error;
    }
  },

  async getAllUsers(options = {}) {
    try {
      const { search = '', filter = 'all', sort = 'asc', page = 1, limit = 10, role, employment_status, department } = options;
      let query = {};

      if (search) {
        query.$or = [
          { 'personal_info.full_name': { $regex: search, $options: 'i' } },
          { 'personal_info.email': { $regex: search, $options: 'i' } },
          { 'job_details.employee_id': { $regex: search, $options: 'i' } },
          { 'student_details.student_id': { $regex: search, $options: 'i' } }
        ];
      }

      if (role) query['personal_info.role'] = role;
      if (employment_status) query['job_details.employment_status'] = employment_status;
      if (department) query['job_details.department'] = { $regex: department, $options: 'i' };

      if (filter === 'active') query['is_active'] = true;
      else if (filter === 'inactive') query['is_active'] = false;

      const skip = (page - 1) * limit;
      const sortOrder = sort === 'desc' ? -1 : 1;
      const sortObj = { 'personal_info.full_name': sortOrder };

      const users = await User.find(query).sort(sortObj).skip(skip).limit(parseInt(limit)).select('-personal_info.password -tokens -reset_token');
      const totalUsers = await User.countDocuments(query);
      const totalPages = Math.ceil(totalUsers / limit);

      const transformedUsers = users.map(user => {
        return user.toJSON();
      });

      return {
        users: transformedUsers,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalUsers,
          limit: parseInt(limit),
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        },
        message: "Fetched Users Successfully!!!",
        success: true 
      };
    } catch (error) {
      throw error;
    }
  },

  async updateUser(userId, userData) {
    try {
      const user = await User.findById(userId);
      if (!user) return { success: false, message: "User not found" };

      let updateQuery = {};

      if (userData.personal_info) {
        Object.keys(userData.personal_info).forEach(key => {
          if (userData.personal_info[key] !== undefined && key !== 'password') {
            updateQuery[`personal_info.${key}`] = userData.personal_info[key];
          }
        });
      }

      ['job_details', 'qualifications', 'bank_details', 'salary_&_benefits', 'leave_&_attendance', 
       'training', 'documentation', 'emergency_contact', 'system_access', 'student_details', 
       'financial', 'health', 'guardian'].forEach(section => {
        if (userData[section]) {
          Object.keys(userData[section]).forEach(key => {
            if (userData[section][key] !== undefined) {
              updateQuery[`${section}.${key}`] = userData[section][key];
            }
          });
        }
      });

      if (userData.password || userData.personal_info?.password) {
        const password = userData.password || userData.personal_info.password;
        const hashedPassword = await bcrypt.hash(password, 10);
        updateQuery['personal_info.password'] = hashedPassword;
      }

      if (userData.is_active !== undefined) updateQuery.is_active = userData.is_active;

      const updatedUser = await User.findByIdAndUpdate(userId, { $set: updateQuery }, { new: true, runValidators: true });

      return updatedUser ? { 
        success: true, 
        message: "User updated successfully", 
        data: this.sanitizeUserData(updatedUser.toJSON()) 
      } : { success: false, message: "User not found" };
    } catch (error) {
      throw error;
    }
  },

  async deleteUser(userId) {
    try {
      const result = await User.findByIdAndDelete(userId);
      if (!result) return { success: false, message: 'User not found or already deleted' };
      return { success: true, message: 'User deleted successfully', deletedUser: result };
    } catch (error) {
      return { success: false, message: error.message || 'Failed to delete user' };
    }
  },

  async getUserById(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) return null;
      return user.toJSON();
    } catch (error) {
      throw error;
    }
  },

  async canUserUpdate(currentUser, targetUserId, updateData) {
    try {
      const targetUser = await User.findById(targetUserId);
      if (!targetUser) return false;
      if (currentUser.role === 'admin') return true;
      if (currentUser.id === targetUserId) {
        if (updateData.personal_info?.role || updateData.personal_info?.privilege) return false;
        return true;
      }
      if (currentUser.role === 'staff' && targetUser.personal_info.role === 'student') return true;
      return false;
    } catch (error) {
      return false;
    }
  },

  async bulkUpdateUsers(userIds, updateData) {
    try {
      const sanitizedData = this.sanitizeUserData(updateData);
      let updateQuery = {};
      Object.keys(sanitizedData).forEach(field => {
        if (sanitizedData[field] !== undefined) {
          updateQuery[field] = sanitizedData[field];
        }
      });
      const result = await User.updateMany({ _id: { $in: userIds } }, { $set: updateQuery });
      return { matchedCount: result.matchedCount, modifiedCount: result.modifiedCount };
    } catch (error) {
      throw error;
    }
  },

  async getUserStats() {
    try {
      const stats = await User.aggregate([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            activeUsers: { $sum: { $cond: [{ $eq: ['$is_active', true] }, 1, 0] } },
            adminCount: { $sum: { $cond: [{ $eq: ['$personal_info.role', 'admin'] }, 1, 0] } },
            staffCount: { $sum: { $cond: [{ $eq: ['$personal_info.role', 'staff'] }, 1, 0] } },
            studentCount: { $sum: { $cond: [{ $eq: ['$personal_info.role', 'student'] }, 1, 0] } }
          }
        }
      ]);
      const departmentStats = await User.aggregate([
        { $match: { 'job_details.department': { $exists: true, $ne: '' } } },
        { $group: { _id: '$job_details.department', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);
      return {
        overview: stats[0] || { totalUsers: 0, activeUsers: 0, adminCount: 0, staffCount: 0, studentCount: 0 },
        departmentBreakdown: departmentStats
      };
    } catch (error) {
      throw new Error('Failed to fetch user statistics');
    }
  },

  async requestPasswordReset(email) {
    try {
      const user = await User.findOne({ 'personal_info.email': email });
      if (!user) throw new Error('User not found');
      const resetToken = crypto.randomBytes(32).toString('hex');
      user.reset_token = resetToken;
      user.reset_token_expiry = Date.now() + 600000;
      await user.save();
      return resetToken;
    } catch (error) {
      throw error;
    }
  },

  async resetPassword(token, newPassword) {
    try {
      const user = await User.findOne({ reset_token: token, reset_token_expiry: { $gt: Date.now() } });
      if (!user) throw new Error('Invalid or expired token');
      user.personal_info.password = newPassword;
      user.reset_token = undefined;
      user.reset_token_expiry = undefined;
      await user.save();
      return true;
    } catch (error) {
      throw error;
    }
  },

  async logoutUser(userId, token) {
    try {
      const user = await User.findById(userId);
      if (!user) throw new Error("User not found, please login");
      user.tokens = user.tokens.filter(t => t !== token);
      await user.save();
      return { message: "Logout successful", success: true };
    } catch (error) {
      throw error;
    }
  },

  async logoutAllUser(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) throw new Error("User not found, Please login");
      user.tokens = []; 
      await user.save();
      return { message: "Logged out from all sessions", success: true };
    } catch (error) {
      throw error;
    }
  }
};

module.exports = userService;