const Joi = require('joi');

// Personal Info Schema
const personalInfoSchema = Joi.object({
  role: Joi.string().valid('admin', 'staff', 'student').default('student'),
  privilege: Joi.string().valid("Level 1", "Level 2", "Level 3", "").allow(null, "").optional(),
  employee_id: Joi.string().allow(''),
  national_id: Joi.string().allow(''),
  full_name: Joi.string().required().messages({
    'any.required': 'Full name is required'
  }),
  first_name: Joi.string().allow(''),
  last_name: Joi.string().allow(''),
  middle_name: Joi.string().allow(''),
  phone: Joi.string().allow(''),
  email: Joi.string().email().required().messages({
    'any.required': 'Email is required',
    'string.email': 'Email must be a valid email'
  }),
  password: Joi.string().min(6).required().messages({
    'any.required': 'Password is required',
    'string.min': 'Password must be at least 6 characters long'
  }),
  preferred_name: Joi.string().allow(''),
  personal_email: Joi.string().email().allow(''),
  alternate_phone: Joi.string().allow(''),
  whatsapp_number: Joi.string().allow(''),
  address: Joi.string().allow(''),
  permanent_address: Joi.string().allow(''),
  city: Joi.string().allow(''),
  state: Joi.string().allow(''),
  country: Joi.string().allow(''),
  zip_code: Joi.string().allow(''),
  dob: Joi.date().allow(null),
  age: Joi.number().integer().min(0).allow(null),
  gender: Joi.string().valid('Male', 'Female', 'Other').allow(''),
  blood_group: Joi.string().allow(''),
  nationality: Joi.string().allow(''),
  religion: Joi.string().allow(''),
  marital_status: Joi.string().valid('Single', 'Married', 'Divorced', 'Widowed').allow(''),
  profile_photo: Joi.string().allow('')
});

// Job Details Schema
const jobDetailsSchema = Joi.object({
  employee_id: Joi.string().allow(''),
  position: Joi.string().allow(''),
  department: Joi.string().allow(''),
  job_group: Joi.string().allow(''),
  cadre: Joi.string().valid('Academic', 'Administrative', 'Technical', 'Support').allow(''),
  grade: Joi.string().allow(''),
  date_joined: Joi.date().allow(null),
  probation_end_date: Joi.date().allow(null),
  contract_type: Joi.string().valid('Permanent', 'Contract', 'Temporary', 'Part-time').allow(''),
  work_location: Joi.string().allow(''),
  reporting_manager: Joi.string().allow(''),
  work_schedule: Joi.string().valid('Full-time', 'Part-time', 'Flexible').allow(''),
  subjects: Joi.array().items(Joi.string()).optional(),
  classes: Joi.array().items(Joi.string()).optional(),
  responsibilities: Joi.string().allow(''),
  employment_status: Joi.string().valid('Active', 'Inactive', 'Suspended', 'Terminated').default('Active')
});

// Qualifications Schema
const qualificationsSchema = Joi.object({
  highest_qualification: Joi.string().allow(''),
  university: Joi.string().allow(''),
  graduation_year: Joi.number().integer().allow(null),
  specialization: Joi.string().allow(''),
  additional_certifications: Joi.string().allow(''),
  professional_memberships: Joi.string().allow(''),
  languages: Joi.array().items(Joi.string()).optional(),
  skills: Joi.string().allow(''),
  experience: Joi.number().integer().allow(null),
  previous_employment: Joi.string().allow('')
});

// Bank Details Schema
const bankDetailsSchema = Joi.object({
  bank_name: Joi.string().allow(''),
  account_holder_name: Joi.string().allow(''),
  account_number: Joi.string().allow(''),
  ifsc_code: Joi.string().allow(''),
  branch_name: Joi.string().allow(''),
  account_type: Joi.string().valid('Savings', 'Current').allow(''),
  pan_number: Joi.string().allow(''),
  tax_id: Joi.string().allow('')
});

// Salary & Benefits Schema
const salaryBenefitsSchema = Joi.object({
  basic_salary: Joi.number().allow(null),
  hra: Joi.number().allow(null),
  da: Joi.number().allow(null),
  transport_allowance: Joi.number().allow(null),
  medical_allowance: Joi.number().allow(null),
  other_allowances: Joi.number().allow(null),
  gross_salary: Joi.number().allow(null),
  income_tax: Joi.number().allow(null),
  pf: Joi.number().allow(null),
  esi: Joi.number().allow(null),
  professional_tax: Joi.number().allow(null),
  other_deductions: Joi.number().allow(null),
  total_deductions: Joi.number().allow(null),
  net_salary: Joi.number().allow(null),
  payment_frequency: Joi.string().valid('Monthly', 'Bi-weekly', 'Weekly').allow('')
});

// Leave & Attendance Schema
const leaveAttendanceSchema = Joi.object({
  casual_leave: Joi.number().allow(null),
  sick_leave: Joi.number().allow(null),
  earned_leave: Joi.number().allow(null),
  maternity_leave: Joi.number().allow(null),
  paternity_leave: Joi.number().allow(null),
  total_leave_days: Joi.number().allow(null),
  attendance_percentage: Joi.number().allow(null),
  working_days: Joi.number().allow(null),
  present_days: Joi.number().allow(null),
  absent_days: Joi.number().allow(null),
  late_arrivals: Joi.number().allow(null)
});

// Training Schema
const trainingSchema = Joi.object({
  training_budget: Joi.number().allow(null),
  training_hours: Joi.number().allow(null),
  training_programs: Joi.array().items(Joi.string()).optional(),
  certifications_completed: Joi.array().items(Joi.string()).optional(),
  training_feedback: Joi.string().allow('')
});

// Documentation Schema
const documentationSchema = Joi.object({
  passport_number: Joi.string().allow(''),
  passport_expiry: Joi.date().allow(null),
  visa_status: Joi.string().allow(''),
  id_proof_type: Joi.string().allow(''),
  id_proof_number: Joi.string().allow(''),
  qualification_certificates: Joi.array().items(Joi.string()).optional(),
  experience_certificates: Joi.array().items(Joi.string()).optional(),
  medical_certificate: Joi.string().allow(''),
  background_check: Joi.string().valid('Pending', 'Completed', 'Not Required').allow(''),
  contract_document: Joi.string().allow(''),
  issued_date: Joi.date().allow(null)
});

// Emergency Contact Schema
const emergencyContactSchema = Joi.object({
  emergency_name: Joi.string().allow(''),
  emergency_phone: Joi.string().allow(''),
  emergency_email: Joi.string().email().allow(''),
  emergency_relation: Joi.string().allow(''),
  emergency_address: Joi.string().allow(''),
  secondary_emergency_name: Joi.string().allow(''),
  secondary_emergency_phone: Joi.string().allow(''),
  secondary_emergency_relation: Joi.string().allow(''),
  medical_contact_name: Joi.string().allow(''),
  medical_contact_phone: Joi.string().allow(''),
  medical_conditions: Joi.string().allow('')
});

// System Access Schema
const systemAccessSchema = Joi.object({
  user_permissions: Joi.array().items(Joi.string()).optional(),
  two_factor_auth: Joi.boolean().default(false),
  login_attempts: Joi.number().integer().min(0).optional(),
  account_locked: Joi.boolean().default(false),
  last_password_change: Joi.date().allow(null),
  session_timeout: Joi.number().integer().min(300).max(86400).default(3600), // 5 min to 24 hours
  ip_restrictions: Joi.array().items(Joi.string().ip()).optional(),
  allowed_devices: Joi.array().items(Joi.string()).optional(),
  api_access: Joi.boolean().default(false),
  admin_notes: Joi.string().allow('')
});

// Student Details Schema
const studentDetailsSchema = Joi.object({
  student_id: Joi.string().allow(''),
  admission_number: Joi.string().allow(''),
  enrollment_year: Joi.number().integer().min(2000).max(2030).allow(null),
  admission_date: Joi.date().allow(null),
  current_grade: Joi.string().allow(''),
  academic_year: Joi.string().allow(''),
  program: Joi.string().allow(''),
  section: Joi.string().allow(''),
  roll_number: Joi.string().allow(''),
  house_group: Joi.string().allow(''),
  optional_subjects: Joi.array().items(Joi.string()).optional(),
  previous_school: Joi.string().allow(''),
  gpa: Joi.number().allow(null),
  cgpa: Joi.number().allow(null),
  credits: Joi.number().allow(null),
  rank: Joi.number().allow(null),
  promotion_status: Joi.string().valid('Promoted', 'Detained', 'Pending').allow(''),
  special_needs: Joi.string().allow(''),
  learning_difficulties: Joi.string().allow('')
});

// Financial Schema
const financialSchema = Joi.object({
  fee_structure: Joi.string().valid('Regular', 'Concessional', 'Scholarship').allow(''),
  total_fees: Joi.number().allow(null),
  fees_paid: Joi.number().allow(null),
  scholarship_amount: Joi.number().allow(null),
  discount_amount: Joi.number().allow(null),
  pending_fees: Joi.number().allow(null),
  fee_due_date: Joi.date().allow(null)
});

// Health Schema
const healthSchema = Joi.object({
  medical_history: Joi.string().allow(''),
  allergies: Joi.string().allow(''),
  medications: Joi.string().allow(''),
  chronic_conditions: Joi.string().allow(''),
  disabilities: Joi.string().allow(''),
  vaccination_record: Joi.string().allow(''),
  last_medical_checkup: Joi.date().allow(null),
  height: Joi.number().allow(null),
  weight: Joi.number().allow(null),
  bmi: Joi.number().allow(null),
  eyesight_status: Joi.string().allow(''),
  hearing_status: Joi.string().allow('')
});

// Guardian Schema
const guardianSchema = Joi.object({
  father_name: Joi.string().allow(''),
  father_occupation: Joi.string().allow(''),
  father_phone: Joi.string().allow(''),
  father_email: Joi.string().email().allow(''),
  mother_name: Joi.string().allow(''),
  mother_occupation: Joi.string().allow(''),
  mother_phone: Joi.string().allow(''),
  mother_email: Joi.string().email().allow(''),
  guardian_name: Joi.string().allow(''),
  guardian_relation: Joi.string().allow(''),
  guardian_phone: Joi.string().allow(''),
  guardian_email: Joi.string().email().allow(''),
  guardian_address: Joi.string().allow(''),
  family_income: Joi.number().min(0).allow(null)
});

// Main Registration Schema
const registerUserSchema = Joi.object({
  personal_info: personalInfoSchema.required(),
  job_details: Joi.when('personal_info.role', {
    is: 'staff',
    then: jobDetailsSchema.optional(),
    otherwise: jobDetailsSchema.optional()
  }),
  qualifications: qualificationsSchema.optional(),
  bank_details: bankDetailsSchema.optional(),
  "salary_&_benefits": salaryBenefitsSchema.optional(),
  "leave_&_attendance": leaveAttendanceSchema.optional(),
  training: trainingSchema.optional(),
  documentation: documentationSchema.optional(),
  emergency_contact: emergencyContactSchema.optional(),
  system_access: systemAccessSchema.optional(),
  student_details: Joi.when('personal_info.role', {
    is: 'student',
    then: studentDetailsSchema.optional(),
    otherwise: studentDetailsSchema.optional()
  }),
  financial: Joi.when('personal_info.role', {
    is: 'student',
    then: financialSchema.optional(),
    otherwise: Joi.forbidden()
  }),
  health: Joi.when('personal_info.role', {
    is: 'student',
    then: healthSchema.optional(),
    otherwise: Joi.forbidden()
  }),
  guardian: Joi.when('personal_info.role', {
    is: 'student',
    then: guardianSchema.optional(),
    otherwise: Joi.forbidden()
  }),
  is_active: Joi.boolean().default(true)
}).unknown(true);

// Update User Schema (all optional)
const updateUserSchema = Joi.object({
  personal_info: personalInfoSchema.fork(
    ['full_name', 'email', 'password'],
    (field) => field.optional()
  ).optional(),
  job_details: jobDetailsSchema.optional(),
  qualifications: qualificationsSchema.optional(),
  bank_details: bankDetailsSchema.optional(),
  "salary_&_benefits": salaryBenefitsSchema.optional(),
  "leave_&_attendance": leaveAttendanceSchema.optional(),
  training: trainingSchema.optional(),
  documentation: documentationSchema.optional(),
  emergency_contact: emergencyContactSchema.optional(),
  system_access: systemAccessSchema.optional(),
  student_details: studentDetailsSchema.optional(),
  financial: financialSchema.optional(),
  health: healthSchema.optional(),
  guardian: guardianSchema.optional(),
  is_active: Joi.boolean().optional()
}).unknown(true); 

// Login Schema
const loginSchema = Joi.alternatives().try(
  Joi.object({
    personal_info: Joi.object({
      email: Joi.string().email(),
      full_name: Joi.string(),
      password: Joi.string().required()
    }).xor('email', 'full_name').required()
  }),
  Joi.object({
    email: Joi.string().email(),
    full_name: Joi.string(),
    password: Joi.string().required()
  }).xor('email', 'full_name')
);

// Reset Password Schema
const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    .required()
    .messages({
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character',
      'string.min': 'Password must be at least 8 characters long'
    })
});

// Change Password Schema
const changePasswordSchema = Joi.object({
  current_password: Joi.string().required(),
  new_password: Joi.string().min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    .required()
    .messages({
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character',
      'string.min': 'Password must be at least 8 characters long'
    })
});

// Bulk User Import Schema
const bulkImportSchema = Joi.object({
  users: Joi.array().items(registerUserSchema).min(1).max(1000).required(),
  override_duplicates: Joi.boolean().default(false),
  send_welcome_email: Joi.boolean().default(false)
});

// User Search/Filter Schema
const userFilterSchema = Joi.object({
  role: Joi.string().valid('admin', 'staff', 'student'),
  department: Joi.string(),
  employment_status: Joi.string().valid('Active', 'Inactive', 'Suspended', 'Terminated'),
  is_active: Joi.boolean(),
  search: Joi.string().min(2).max(100),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sort_by: Joi.string().valid('full_name', 'email', 'createdAt', 'role', 'department').default('createdAt'),
  sort_order: Joi.string().valid('asc', 'desc').default('desc')
});

// Permission Management Schema
const permissionSchema = Joi.object({
  user_id: Joi.string().required(),
  permissions: Joi.array().items(
    Joi.string().valid(
      'read_users', 'write_users', 'delete_users',
      'read_reports', 'write_reports', 
      'read_settings', 'write_settings',
      'read_finances', 'write_finances',
      'read_academics', 'write_academics',
      'system_admin', 'user_management',
      'bulk_operations', 'export_data'
    )
  ).required(),
  granted_by: Joi.string().required(),
  reason: Joi.string().optional()
});

// Validation middleware
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { 
    abortEarly: false,  
    allowUnknown: true,
    stripUnknown: false 
  });
  
  if (error) {
    return res.status(400).json({ 
      success: false,
      error: error.details[0].message,
      details: error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context?.value
      }))
    });
  }
  
  // Attach validated data to request
  req.validatedData = value;
  next();
};

// Validation middleware for query parameters
const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query, { 
    abortEarly: false,  
    allowUnknown: true,
    stripUnknown: true 
  });
  
  if (error) {
    return res.status(400).json({ 
      success: false,
      error: error.details[0].message,
      details: error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))
    });
  }
  
  req.validatedQuery = value;
  next();
};

// Role-based validation middleware
const validateRole = (allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }

  const userRole = req.user.personal_info?.role;
  if (!allowedRoles.includes(userRole)) {
    return res.status(403).json({
      success: false,
      error: 'Insufficient privileges for this operation'
    });
  }

  next();
};

// Dynamic field validation for system_access and other extensible objects
const validateDynamicFields = (allowedFieldPatterns = []) => (req, res, next) => {
  const validateObject = (obj, path = '') => {
    for (const [key, value] of Object.entries(obj)) {
      const currentPath = path ? `${path}.${key}` : key;
      
      // Check if this field matches any allowed pattern
      const isAllowed = allowedFieldPatterns.some(pattern => {
        if (typeof pattern === 'string') {
          return currentPath === pattern;
        } else if (pattern instanceof RegExp) {
          return pattern.test(currentPath);
        }
        return false;
      });

      if (!isAllowed && typeof value === 'object' && value !== null && !Array.isArray(value)) {
        validateObject(value, currentPath);
      }
    }
  };

  try {
    if (req.body && typeof req.body === 'object') {
      validateObject(req.body);
    }
    next();
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: 'Invalid dynamic field structure',
      details: error.message
    });
  }
};

module.exports = {
  // Main schemas
  registerUserSchema,
  updateUserSchema,
  loginSchema,
  resetPasswordSchema,
  changePasswordSchema,
  
  // Additional schemas
  bulkImportSchema,
  userFilterSchema,
  permissionSchema,
  
  // Individual component schemas for reuse
  personalInfoSchema,
  jobDetailsSchema,
  qualificationsSchema,
  bankDetailsSchema,
  salaryBenefitsSchema,
  leaveAttendanceSchema,
  trainingSchema,
  documentationSchema,
  emergencyContactSchema,
  systemAccessSchema,
  studentDetailsSchema,
  financialSchema,
  healthSchema,
  guardianSchema,
  
  // Middleware functions
  validate,
  validateQuery,
  validateRole,
  validateDynamicFields
};