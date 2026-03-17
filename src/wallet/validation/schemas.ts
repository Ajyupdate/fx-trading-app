import * as Joi from 'joi';
import { Currency } from '../../common/enums/currency.enum';

export const fundWalletSchema = Joi.object({
  currency: Joi.string().valid(...Object.values(Currency)).required().messages({
    'string.email': 'Please provide a valid currency',
    'any.required': 'Currency is required',
    'any.only': 'Currency must be one of: NGN, USD, EUR, GBP, CAD, JPY',
  }),
  amount: Joi.number().positive().min(100).required().messages({
    'number.positive': 'Amount must be positive',
    'number.min': 'Amount must be at least 100',
    'any.required': 'Amount is required',
  }),
});

export const convertWalletSchema = Joi.object({
  fromCurrency: Joi.string().valid(...Object.values(Currency)).required().messages({
    'any.required': 'From currency is required',
    'any.only': 'From currency must be one of: NGN, USD, EUR, GBP, CAD, JPY',
  }),
  toCurrency: Joi.string().valid(...Object.values(Currency)).required().messages({
    'any.required': 'To currency is required',
    'any.only': 'To currency must be one of: NGN, USD, EUR, GBP, CAD, JPY',
  }),
  amount: Joi.number().positive().min(0.01).required().messages({
    'number.positive': 'Amount must be positive',
    'number.min': 'Amount must be at least 0.01',
    'any.required': 'Amount is required',
  }),
});

export const tradeWalletSchema = Joi.object({
  fromCurrency: Joi.string().valid(...Object.values(Currency)).required().messages({
    'any.required': 'From currency is required',
    'any.only': 'From currency must be one of: NGN, USD, EUR, GBP, CAD, JPY',
  }),
  toCurrency: Joi.string().valid(...Object.values(Currency)).required().messages({
    'any.required': 'To currency is required',
    'any.only': 'To currency must be one of: NGN, USD, EUR, GBP, CAD, JPY',
  }),
  amount: Joi.number().positive().min(0.01).required().messages({
    'number.positive': 'Amount must be positive',
    'number.min': 'Amount must be at least 0.01',
    'any.required': 'Amount is required',
  }),
});
