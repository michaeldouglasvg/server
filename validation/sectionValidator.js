const Joi = require('joi');

const sectionValidator = {
  createSchema: Joi.object({
    basic_info: Joi.object({
      section_name: Joi.string().required().messages({
        'string.empty': 'Section name is required',
        'any.required': 'Section name is required'
      }),
      sec_name: Joi.string().required().messages({
        'string.empty': 'Section short name is required',
        'any.required': 'Section short name is required'
      }),
      course_name: Joi.string().required().messages({
        'string.empty': 'Course name is required',
        'any.required': 'Course name is required'
      }),
      semester: Joi.string().required().messages({
        'string.empty': 'Semester is required',
        'any.required': 'Semester is required'
      })
    }).required(),
    
    schedule: Joi.object({
      classroom: Joi.string().required().messages({
        'string.empty': 'Classroom is required',
        'any.required': 'Classroom is required'
      }),
      class_times: Joi.string().required().messages({
        'string.empty': 'Class times are required',
        'any.required': 'Class times are required'
      })
    }).required(),
    
    participants: Joi.object({
      instructor: Joi.string().allow(null, ''),
      students: Joi.array().items(Joi.string()).default([])
    }).default({ students: [] }),
    
    is_active: Joi.boolean().default(true)
  }),

  updateSchema: Joi.object({
    basic_info: Joi.object({
      section_name: Joi.string().messages({
        'string.empty': 'Section name cannot be empty'
      }),
      sec_name: Joi.string().messages({
        'string.empty': 'Section short name cannot be empty'
      }),
      course_name: Joi.string().messages({
        'string.empty': 'Course name cannot be empty'
      }),
      semester: Joi.string().messages({
        'string.empty': 'Semester cannot be empty'
      })
    }),
    
    schedule: Joi.object({
      classroom: Joi.string().messages({
        'string.empty': 'Classroom cannot be empty'
      }),
      class_times: Joi.string().messages({
        'string.empty': 'Class times cannot be empty'
      })
    }),
    
    participants: Joi.object({
      instructor: Joi.string().allow(null, ''),
      students: Joi.array().items(Joi.string()).default([])
    }),
    
    is_active: Joi.boolean()
  }),

  validateCreate: (data) => {
    return sectionValidator.createSchema.validate(data, { abortEarly: false });
  },

  validateUpdate: (data) => {
    return sectionValidator.updateSchema.validate(data, { abortEarly: false });
  }
};

module.exports = sectionValidator;