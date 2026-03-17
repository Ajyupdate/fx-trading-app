import * as Joi from 'joi';

export const queryTransactionsSchema = Joi.object({
  type: Joi.string().valid('FUNDING', 'CONVERSION', 'TRADE').optional().messages({
    'any.only': 'Type must be one of: FUNDING, CONVERSION, TRADE',
  }),
  status: Joi.string().valid('PENDING', 'SUCCESS', 'FAILED').optional().messages({
    'any.only': 'Status must be one of: PENDING, SUCCESS, FAILED',
  }),
  page: Joi.number().integer().min(1).default(1).messages({
    'number.integer': 'Page must be an integer',
    'number.min': 'Page must be at least 1',
  }),
  limit: Joi.number().integer().min(1).max(100).default(20).messages({
    'number.integer': 'Limit must be an integer',
    'number.min': 'Limit must be at least 1',
    'number.max': 'Limit cannot exceed 100',
  }),
});
