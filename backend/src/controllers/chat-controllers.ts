import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { APIError } from 'groq-sdk';
import type { ChatCompletionMessageParam } from 'groq-sdk/resources/chat/completions';
import User from '../models/User.js';
import { configureGroq } from '../config/groq-config.js';

const MODEL = 'openai/gpt-oss-120b';
const MAX_CONTEXT_MESSAGES = 20;

const logChatError = (error: unknown) => {
  const category =
    error instanceof APIError
      ? 'provider'
      : error instanceof mongoose.Error
        ? 'database'
        : 'internal';
  const statusCode =
    error instanceof APIError && typeof error.status === 'number' ? error.status : undefined;

  console.error('Chat completion failed', {
    category,
    ...(statusCode === undefined ? {} : { statusCode }),
  });
};

export const generateChatCompletion = async (req: Request, res: Response) => {
  const userId = (res.locals.jwtData as { id: string }).id;
  const { message } = req.body as { message: string };
  const cleanMessage = message.trim();

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(401).json({ message: 'User not registered or token is invalid' });
    }

    const recentHistory = user.chats.slice(-(MAX_CONTEXT_MESSAGES - 1));
    const messages: ChatCompletionMessageParam[] = recentHistory.map(({ role, content }) => ({
      role: role === 'model' ? 'assistant' : 'user',
      content,
    }));
    messages.push({ role: 'user', content: cleanMessage });

    const completion = await configureGroq().chat.completions.create({
      model: MODEL,
      messages,
    });
    const reply = completion.choices[0]?.message.content;
    if (typeof reply !== 'string' || reply.trim() === '') {
      throw new Error('Groq returned an empty chat response');
    }

    user.chats.push(
      { role: 'user', content: cleanMessage },
      { role: 'model', content: reply },
    );
    await user.save();

    return res.status(200).json({ chats: user.chats });
  } catch (error) {
    logChatError(error);
    return res.status(500).json({ message: 'Unable to generate chat response' });
  }
};
