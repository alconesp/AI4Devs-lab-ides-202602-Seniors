import Joi from 'joi';

export const createCandidateSchema = Joi.object({
  first_name: Joi.string().min(2).max(100).required(),
  last_name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional(),
  headline: Joi.string().max(200).optional(),
  summary: Joi.string().max(2000).optional()
});

export const updateCandidateSchema = Joi.object({
  first_name: Joi.string().min(2).max(100).optional(),
  last_name: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional(),
  headline: Joi.string().max(200).optional(),
  summary: Joi.string().max(2000).optional()
}).min(1);

export const createWorkExperienceSchema = Joi.object({
  company_name: Joi.string().min(2).max(255).required(),
  title: Joi.string().min(2).max(255).required(),
  start_date: Joi.date().required(),
  end_date: Joi.date().when('start_date', {
    is: Joi.exist(),
    then: Joi.date().greater(Joi.ref('start_date'))
  }).optional(),
  description: Joi.string().max(2000).optional()
});

export const updateWorkExperienceSchema = Joi.object({
  company_name: Joi.string().min(2).max(255).optional(),
  title: Joi.string().min(2).max(255).optional(),
  start_date: Joi.date().optional(),
  end_date: Joi.date().when('start_date', {
    is: Joi.exist(),
    then: Joi.date().greater(Joi.ref('start_date'))
  }).optional(),
  description: Joi.string().max(2000).optional()
}).min(1);

export const createDocumentSchema = Joi.object({
  file_name: Joi.string().required(),
  file_type: Joi.string().valid('application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document').optional()
});