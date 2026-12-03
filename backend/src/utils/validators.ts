import type { NextFunction, Request, Response } from 'express';
import { body, validationResult, type ValidationChain } from 'express-validator';

const MAX_CHAT_MESSAGE_LENGTH = 8000;

const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      for (const validation of validations) {
        await validation.run(req);
      }

      const errors = validationResult(req);
      if (errors.isEmpty()) {
        return next();
      }

      return res.status(422).json({
        message: 'Validation failed',
        errors: errors.array(),
      });
    } catch (error) {
      return next(error);
    }
  };
};

const loginValidator = [
  body('email').trim().isEmail().withMessage('A valid email is required'),
  body('password')
    .isString()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
];

const signupValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  ...loginValidator,
];

const chatCompletionValidator = [
  body('message')
    .isString()
    .withMessage('Message must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .bail()
    .isLength({ max: MAX_CHAT_MESSAGE_LENGTH })
    .withMessage(`Message must be at most ${MAX_CHAT_MESSAGE_LENGTH} characters long`),
];

export { validate, loginValidator, signupValidator, chatCompletionValidator };
