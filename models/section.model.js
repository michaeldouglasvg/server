const mongoose = require("mongoose");

// Create a flexible schema that allows dynamic fields
const sectionSchema = new mongoose.Schema({
  // Core required nested structures
  basic_info: {
    section_name: { type: String, required: true },
    sec_name: { type: String, required: true },
    course_name: { type: String, required: true },
    semester: { type: String, required: true }
  },
  
  schedule: {
    classroom: { type: String, required: true },
    class_times: { type: String, required: true }
  },
  
  participants: {
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      default: null
    },
    students: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users'
    }]
  },
  
  is_active: { type: Boolean, default: true },
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'users',
    default: null
  },
  last_modified_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'users',
    default: null
  }
}, { 
  timestamps: true,
  strict: false 
});

sectionSchema.methods.toJSON = function() {
  const section = this.toObject();
  return section;
};

module.exports = mongoose.model("sections", sectionSchema);