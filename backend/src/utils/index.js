'use strict';

const _ = require('lodash');
const { BadRequestError } = require('../core');

const getInfoData = ({ fields = [], object = {} }) => {
  return _.pick(object, fields);
};

// async handler wrapper for express routes
const asyncHandler = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isStrongPassword = (password) => {
  // Tối thiểu 8 ký tự, có chữ thường/hoa, số và ký tự đặc biệt là tùy chọn nhưng nên có.
  // Quy tắc cơ bản: >=8, có chữ và số.
  return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password);
};

const validateSignup = (req, res, next) => {
  const { name, email, password } = req.body || {};
  const errors = [];

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 150) {
      errors.push('name phải là chuỗi từ 2-150 ký tự');
    }
  }

  if (typeof email !== 'string' || !email.trim()) {
    errors.push('email là bắt buộc');
  } else if (!isValidEmail(email.trim().toLowerCase())) {
    errors.push('email không hợp lệ');
  }

  if (typeof password !== 'string' || !password) {
    errors.push('password là bắt buộc');
  } else if (password.length < 8) {
    errors.push('password phải có ít nhất 8 ký tự');
  } else if (password.length > 72) {
    errors.push('password không được vượt quá 72 ký tự');
  } else if (!isStrongPassword(password)) {
    errors.push('password phải chứa ít nhất 1 chữ cái và 1 số');
  }

  if (errors.length > 0) {
    throw new BadRequestError(`Validation error: ${errors.join(', ')}`);
  }

  // normalize
  req.body.email = email.trim().toLowerCase();
  if (typeof name === 'string') req.body.name = name.trim();
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  const errors = [];

  if (typeof email !== 'string' || !email.trim()) {
    errors.push('email là bắt buộc');
  } else if (!isValidEmail(email.trim().toLowerCase())) {
    errors.push('email không hợp lệ');
  }

  if (typeof password !== 'string' || !password) {
    errors.push('password là bắt buộc');
  } else if (password.length > 72) {
    errors.push('password không hợp lệ');
  }

  if (errors.length > 0) {
    throw new BadRequestError(`Validation error: ${errors.join(', ')}`);
  }

  req.body.email = email.trim().toLowerCase();
  next();
};

module.exports = {
  getInfoData,
  asyncHandler,
  validateSignup,
  validateLogin,
};

