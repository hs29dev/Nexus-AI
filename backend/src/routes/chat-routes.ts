import { Router } from 'express';
import { generateChatCompletion } from '../controllers/chat-controllers.js';
import { chatCompletionValidator, validate } from '../utils/validators.js';
import { verifyToken } from '../utils/token-manager.js';

const chatRoutes = Router();

chatRoutes.post('/new', verifyToken, validate(chatCompletionValidator), generateChatCompletion);

export default chatRoutes;
