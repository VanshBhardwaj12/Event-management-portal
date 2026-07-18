const { body, param, query, validationResult } = require('express-validator');

// Collects express-validator errors and returns a single 400 response.
// Keeps controllers free of manual validation branching.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('department').optional({ checkFalsy: true }).trim().isLength({ max: 100 }),
  validate,
];

const loginRules = [
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

const updateMeRules = [
  body('name').optional({ checkFalsy: true }).trim().isLength({ max: 100 }),
  body('department').optional({ checkFalsy: true }).trim().isLength({ max: 100 }),
  body('avatarUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('Avatar must be a valid URL'),
  validate,
];

const mongoIdParam = (name) => param(name).isMongoId().withMessage(`Invalid ${name}`);

const eventRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 5000 }),
  body('category')
    .isIn(['Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Other'])
    .withMessage('Invalid category'),
  body('date').isISO8601().withMessage('A valid date is required').toDate(),
  body('time').trim().notEmpty().withMessage('Time is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required').isLength({ max: 200 }),
  body('registrationDeadline').isISO8601().withMessage('A valid registration deadline is required').toDate(),
  body('totalSeats').isInt({ min: 1 }).withMessage('Total seats must be at least 1').toInt(),
  body('bannerUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('Banner must be a valid URL'),
  validate,
];

const eventUpdateRules = [
  mongoIdParam('id'),
  body('title').optional().trim().notEmpty().isLength({ max: 150 }),
  body('description').optional().trim().notEmpty().isLength({ max: 5000 }),
  body('category')
    .optional()
    .isIn(['Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Other'])
    .withMessage('Invalid category'),
  body('date').optional().isISO8601().toDate(),
  body('registrationDeadline').optional().isISO8601().toDate(),
  body('totalSeats').optional().isInt({ min: 1 }).toInt(),
  body('bannerUrl').optional({ checkFalsy: true }).trim().isURL(),
  validate,
];

const announcementRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }),
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 3000 }),
  body('event').optional({ checkFalsy: true }).isMongoId().withMessage('Invalid event id'),
  validate,
];

const eventIdParamRules = [mongoIdParam('id'), validate];
const eventIdParamRulesEventId = [mongoIdParam('eventId'), validate];
const registrationIdParamRules = [mongoIdParam('registrationId'), validate];

const paginationRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  validate,
];

module.exports = {
  validate,
  registerRules,
  loginRules,
  updateMeRules,
  eventRules,
  eventUpdateRules,
  announcementRules,
  eventIdParamRules,
  eventIdParamRulesEventId,
  registrationIdParamRules,
  paginationRules,
};
