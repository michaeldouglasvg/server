const userService = require('../services/user.service');
const { sendPasswordResetEmail, sendWelcomeEmail } = require('../utils/mailer');

const userController = {
  async register(req, res) {
    try {
      const userData = req.body;
      
      if (!userData.personal_info) {
        userData.personal_info = {
          full_name: userData.full_name,
          first_name: userData.first_name,
          middle_name: userData.middle_name,
          last_name: userData.last_name,
          email: userData.email,
          password: userData.password,
          role: userData.role,
          privilege: userData.privilege,
          course_code: userData.course_code,
          profile_photo: userData.profile_photo
        };
      }

      if (!userData.personal_info.full_name || !userData.personal_info.email || !userData.personal_info.password) {
        return res.status(400).json({ error: 'Full name, email, and password are required' });
      }

      const result = await userService.registerUser(userData);
      try {
        await sendWelcomeEmail(result.user.personal_info.email, result.user.personal_info.full_name);
      } catch (emailError) {
        console.error('Failed to send welcome email:', emailError);
      }
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async login(req, res) {
    try {
      const userData = req.body;
      
      if (!userData.personal_info) {
        userData.personal_info = {
          email: userData.email,
          full_name: userData.full_name,
          password: userData.password
        };
      }

      const { personal_info } = userData;
      if ((!personal_info.email && !personal_info.full_name) || !personal_info.password) {
        return res.status(400).json({ error: 'Either email or full_name, and password are required' });
      }
      
      const result = await userService.loginUser(userData);
      res.json(result);
    } catch (error) {
      res.status(401).json({ error: error.message || 'Login failed' });
    }
  },

  async logout(req, res) {
    try {
      const result = await userService.logoutUser(req.user._id, req.token);
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async logoutAll(req, res) {
    try {
      const result = await userService.logoutAllUser(req.user._id);
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async getProfile(req, res) {
    try {
      const user = await userService.getUserById(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.status(200).json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async updateProfile(req, res) {
    try {
      const userData = req.body;
      const updatedUser = await userService.updateUser(req.user.id, userData);
      if (!updatedUser) return res.status(404).json({ error: 'User not found' });
      res.status(200).json(updatedUser);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async getAllUsers(req, res) {
    try {
      const options = {
        search: req.query.search || '',
        filter: req.query.filter || 'all',
        sort: req.query.sort || 'asc',
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 10,
        role: req.query.role,
        employment_status: req.query.employment_status,
        department: req.query.department
      };
      const result = await userService.getAllUsers(options);
      res.status(200).json({ success: true, data: result.users, pagination: result.pagination });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getUserById(req, res) {
    try {
      const userId = req.params.id;
      const user = await userService.getUserById(userId);
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.status(200).json(user);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async updateUser(req, res) {
    try {
      const userId = req.params.id;
      const userData = req.body;
      const canUpdate = await userService.canUserUpdate(req.user, userId, userData);
      if (!canUpdate) return res.status(403).json({ error: 'Unauthorized to update this user' });
      const updatedUser = await userService.updateUser(userId, userData);
      if (!updatedUser) return res.status(404).json({ error: 'User not found' });
      res.status(200).json(updatedUser);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async deleteUser(req, res) {
    try {
      const result = await userService.deleteUser(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      res.status(error.statusCode || 500).json({ message: error.message || 'Internal server error' });
    }
  },

  async forgotPassword(req, res) {
    try {
      const userData = req.body;
      const email = userData.personal_info ? userData.personal_info.email : userData.email;
      
      if (!email) return res.status(400).json({ error: 'Email is required' });
      
      try {
        const resetToken = await userService.requestPasswordReset(email);
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
        await sendPasswordResetEmail(email, resetUrl);
        res.status(200).json({ message: 'Password reset email sent' });
      } catch (error) {
        if (error.message === 'User not found') {
          return res.status(200).json({ message: 'If that email exists in our system, a password reset link has been sent' });
        }
        if (error.message.includes('Failed to send')) {
          console.error('Email sending error:', error);
          return res.status(500).json({ error: 'Failed to send password reset email. Please try again later.' });
        }
        throw error;
      }
    } catch (error) {
      console.error('Password reset error:', error);
      res.status(400).json({ error: error.message });
    }
  },

  async resetPassword(req, res) {
    try {
      const userData = req.body;
      const token = userData.token;
      const password = userData.personal_info ? userData.personal_info.password : userData.password;
      
      if (!token || !password) return res.status(400).json({ error: 'Token and password are required' });
      if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters long' });
      
      await userService.resetPassword(token, password);
      res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
      if (error.message === 'Invalid or expired token') {
        return res.status(400).json({ error: 'Your password reset link has expired or is invalid. Please request a new one.' });
      }
      res.status(400).json({ error: error.message });
    }
  },

  async getUserStats(req, res) {
    try {
      if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
      const stats = await userService.getUserStats();
      res.status(200).json(stats);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async bulkUpdate(req, res) {
    try {
      const { userIds, updateData } = req.body;
      if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
      if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        return res.status(400).json({ error: 'User IDs array is required' });
      }
      const result = await userService.bulkUpdateUsers(userIds, updateData);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async deactivateUser(req, res) {
    try {
      const userId = req.params.id;
      if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
      const result = await userService.updateUser(userId, { is_active: false });
      if (!result) return res.status(404).json({ error: 'User not found' });
      res.status(200).json({ message: 'User deactivated successfully' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async activateUser(req, res) {
    try {
      const userId = req.params.id;
      if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
      const result = await userService.updateUser(userId, { is_active: true });
      if (!result) return res.status(404).json({ error: 'User not found' });
      res.status(200).json({ message: 'User activated successfully' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
};

module.exports = userController;