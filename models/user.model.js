// src/models/User.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  // Personal Information
  personal_info: {
    role: { type: String, enum: ["admin", "staff", "student"], default: "student" },
    privilege: { 
      type: String, 
      enum: ["Level 1", "Level 2", "Level 3"], 
      default: "Level 3" 
    },
    course_code: { type: String, default: "" },
    employee_id: { type: String, default: "" },
    national_id: { type: String, default: "" },
    full_name: { type: String, required: true },
    first_name: { type: String, default: "" },
    last_name: { type: String, default: "" },
    middle_name: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, required: true, unique: true }, // No unique constraint
    password: { type: String, required: true, minlength: 6 },
    preferred_name: { type: String, default: "" },
    personal_email: { type: String, default: "" },
    alternate_phone: { type: String, default: "" },
    whatsapp_number: { type: String, default: "" },
    address: { type: String, default: "" },
    permanent_address: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    country: { type: String, default: "" },
    zip_code: { type: String, default: "" },
    dob: { type: Date, default: null },
    age: { type: Number, min: 0, default: null },
    gender: { type: String, enum: ['Male', 'Female', 'Other', ''], default: "" },
    blood_group: { type: String, default: "" },
    nationality: { type: String, default: "" },
    religion: { type: String, default: "" },
    marital_status: { 
      type: String, 
      enum: ['Single', 'Married', 'Divorced', 'Widowed', ''], 
      default: "" 
    },
    profile_photo: { type: String, default: "" }
  },

  // Job Details (for staff)
  job_details: {
    employee_id: { type: String, default: "" },
    position: { type: String, default: "" },
    department: { type: String, default: "" },
    job_group: { type: String, default: "" },
    cadre: { 
      type: String, 
      enum: ["Academic", "Administrative", "Technical", "Support", ""],
      default: "" 
    },
    grade: { type: String, default: "" },
    date_joined: { type: Date, default: null },
    probation_end_date: { type: Date, default: null },
    contract_type: { 
      type: String, 
      enum: ['Permanent', 'Contract', 'Temporary', 'Part-time', ''], 
      default: "" 
    },
    work_location: { type: String, default: "" },
    reporting_manager: { type: String, default: "" },
    work_schedule: { 
      type: String, 
      enum: ['Full-time', 'Part-time', 'Flexible', ''], 
      default: "" 
    },
    subjects: [{ type: String }],
    classes: [{ type: String }],
    responsibilities: { type: String, default: "" },
    employment_status: { 
      type: String, 
      enum: ['Active', 'Inactive', 'Suspended', 'Terminated'], 
      default: 'Active' 
    }
  },
  // Qualifications
  qualifications: {
    highest_qualification: { type: String, default: "" },
    university: { type: String, default: "" },
    graduation_year: { type: Number, default: null },
    specialization: { type: String, default: "" },
    additional_certifications: { type: String, default: "" },
    professional_memberships: { type: String, default: "" },
    languages: [{ type: String }],
    skills: { type: String, default: "" },
    experience: { type: Number, default: null },
    previous_employment: { type: String, default: "" }
  },

  // Bank Details
  bank_details: {
    bank_name: { type: String, default: "" },
    account_holder_name: { type: String, default: "" },
    account_number: { type: String, default: "" },
    ifsc_code: { type: String, default: "" },
    branch_name: { type: String, default: "" },
    account_type: { type: String, enum: ['Savings', 'Current', ''], default: "" },
    pan_number: { type: String, default: "" },
    tax_id: { type: String, default: "" }
  },

  // Salary & Benefits (Staff only)
  "salary_&_benefits": {
    basic_salary: { type: Number, default: null },
    hra: { type: Number, default: null },
    da: { type: Number, default: null },
    transport_allowance: { type: Number, default: null },
    medical_allowance: { type: Number, default: null },
    other_allowances: { type: Number, default: null },
    gross_salary: { type: Number, default: null },
    income_tax: { type: Number, default: null },
    pf: { type: Number, default: null },
    esi: { type: Number, default: null },
    professional_tax: { type: Number, default: null },
    other_deductions: { type: Number, default: null },
    total_deductions: { type: Number, default: null },
    net_salary: { type: Number, default: null },
    payment_frequency: { type: String, enum: ['Monthly', 'Bi-weekly', 'Weekly', ''], default: "" }
  },

  // Leave & Attendance
  "leave_&_attendance": {
    casual_leave: { type: Number, default: null },
    sick_leave: { type: Number, default: null },
    earned_leave: { type: Number, default: null },
    maternity_leave: { type: Number, default: null },
    paternity_leave: { type: Number, default: null },
    total_leave_days: { type: Number, default: null },
    attendance_percentage: { type: Number, default: null },
    working_days: { type: Number, default: null },
    present_days: { type: Number, default: null },
    absent_days: { type: Number, default: null },
    late_arrivals: { type: Number, default: null }
  },

  // Training
  training: {
    training_budget: { type: Number, default: null },
    training_hours: { type: Number, default: null },
    training_programs: [{ type: String }],
    certifications_completed: [{ type: String }],
    training_feedback: { type: String, default: "" }
  },

  // Documentation
  documentation: {
    passport_number: { type: String, default: "" },
    passport_expiry: { type: Date, default: null },
    visa_status: { type: String, default: "" },
    id_proof_type: { type: String, default: "" },
    id_proof_number: { type: String, default: "" },
    qualification_certificates: [{ type: String }],
    experience_certificates: [{ type: String }],
    medical_certificate: { type: String, default: "" },
    background_check: { type: String, enum: ['Pending', 'Completed', 'Not Required', ''], default: "" },
    contract_document: { type: String, default: "" },
    issued_date: { type: Date, default: null }
  },

  // Emergency Contacts
  emergency_contact: {
    emergency_name: { type: String, default: "" },
    emergency_phone: { type: String, default: "" },
    emergency_email: { type: String, default: "" },
    emergency_relation: { type: String, default: "" },
    emergency_address: { type: String, default: "" },
    secondary_emergency_name: { type: String, default: "" },
    secondary_emergency_phone: { type: String, default: "" },
    secondary_emergency_relation: { type: String, default: "" },
    medical_contact_name: { type: String, default: "" },
    medical_contact_phone: { type: String, default: "" },
    medical_conditions: { type: String, default: "" }
  },

  // System Access & Permissions
  system_access: {
    user_permissions: [{ type: String }],
    two_factor_auth: { type: Boolean, default: false },
    login_attempts: { type: Number, default: 0 },
    account_locked: { type: Boolean, default: false },
    last_password_change: { type: Date, default: null },
    session_timeout: { type: Number, default: 3600 }, // in seconds
    ip_restrictions: [{ type: String }],
    allowed_devices: [{ type: String }],
    api_access: { type: Boolean, default: false },
    admin_notes: { type: String, default: "" }
  },

// System fields
  reset_token: { type: String, default: "" },
  reset_token_expiry: { type: Date, default: null },
  last_login: { type: Date, default: null },
  is_active: { type: Boolean, default: true },
  tokens: { type: [String], default: [] },

  // Student Specific Fields
  student_details: {
    student_id: { type: String, default: "" },
    admission_number: { type: String, default: "" },
    enrollment_year: { 
      type: Number, 
      min: 2000, 
      max: 2030, 
      default: null 
    },
    admission_date: { type: Date, default: null },
    current_grade: { type: String, default: "" },
    academic_year: { type: String, default: "" },
    program: { type: String, default: "" },
    section: { type: String, default: "" },
    roll_number: { type: String, default: "" },
    house_group: { type: String, default: "" },
    optional_subjects: [{ type: String }],
    previous_school: { type: String, default: "" },
    gpa: { type: Number, default: null },
    cgpa: { type: Number, default: null },
    credits: { type: Number, default: null },
    rank: { type: Number, default: null },
    promotion_status: { 
      type: String, 
      enum: ['Promoted', 'Detained', 'Pending', ''], 
      default: "" 
    },
    special_needs: { type: String, default: "" },
    learning_difficulties: { type: String, default: "" }
  },

  // Financial (Student)
  financial: {
    fee_structure: { 
      type: String, 
      enum: ['Regular', 'Concessional', 'Scholarship', ''], 
      default: "" 
    },
    total_fees: { type: Number, default: null },
    fees_paid: { type: Number, default: null },
    scholarship_amount: { type: Number, default: null },
    discount_amount: { type: Number, default: null },
    pending_fees: { type: Number, default: null },
    fee_due_date: { type: Date, default: null }
  },

  // Health (Student)
  health: {
    medical_history: { type: String, default: "" },
    allergies: { type: String, default: "" },
    medications: { type: String, default: "" },
    chronic_conditions: { type: String, default: "" },
    disabilities: { type: String, default: "" },
    vaccination_record: { type: String, default: "" },
    last_medical_checkup: { type: Date, default: null },
    height: { type: Number, default: null },
    weight: { type: Number, default: null },
    bmi: { type: Number, default: null },
    eyesight_status: { type: String, default: "" },
    hearing_status: { type: String, default: "" }
  },

  // Guardian (Student)
  guardian: {
    father_name: { type: String, default: "" },
    father_occupation: { type: String, default: "" },
    father_phone: { type: String, default: "" },
    father_email: { type: String, default: "" },
    mother_name: { type: String, default: "" },
    mother_occupation: { type: String, default: "" },
    mother_phone: { type: String, default: "" },
    mother_email: { type: String, default: "" },
    guardian_name: { type: String, default: "" },
    guardian_relation: { type: String, default: "" },
    guardian_phone: { type: String, default: "" },
    guardian_email: { type: String, default: "" },
    guardian_address: { type: String, default: "" },
    family_income: { type: Number, min: 0, default: null }
  }

}, { 
  timestamps: true,
  strict: false
});

// Pre-save hook to hash password and set role-based defaults
userSchema.pre("save", async function (next) {
  // Handle password hashing
  if (this.isModified("personal_info.password")) {
    try {
      this.personal_info.password = await bcrypt.hash(this.personal_info.password, 10);
    } catch (error) {
      return next(error);
    }
  }

  // Set default privileges based on role if modified or new
  if (this.isModified("personal_info.role") || this.isNew) {
    if (this.personal_info.role === "admin") {
      this.personal_info.privilege = this.personal_info.privilege || "Level 1";
    } else if (this.personal_info.role === "staff") {
      this.personal_info.privilege = this.personal_info.privilege || "Level 2";
    } else if (this.personal_info.role === "student") {
      this.personal_info.privilege = "Level 3"; 
    }
  }

  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.personal_info.password);
};

// Method to return user object without sensitive info
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  if (user.personal_info) {
    delete user.personal_info.password;
  }
  delete user.tokens;
  delete user.reset_token;
  delete user.reset_token_expiry;
  return user;
};

module.exports = mongoose.model("users", userSchema);