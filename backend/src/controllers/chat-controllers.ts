import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { APIError } from 'groq-sdk';
import type { ChatCompletionMessageParam } from 'groq-sdk/resources/chat/completions';
import User from '../models/User.js';
import { configureGroq } from '../config/groq-config.js';

const MODEL = 'openai/gpt-oss-120b';
const MAX_CONTEXT_MESSAGES = 20;
const MAX_CONTEXT_CHARACTERS = 24_000;
const SYSTEM_PROMPT = `Nexus AI's established product scope is document-based conversational querying using Retrieval-Augmented Generation (RAG).

Describe only capabilities stated here or confirmed by the current implementation. Do not treat planned or implied capabilities as implemented, or infer that a feature exists because it is technically possible. Do not claim support for specific file formats, folders, tags, collections, voice input, document versioning, collaboration, comments, role-based permissions, external integrations, audit logs, or bulk imports unless verified. List only verified features and distinguish implemented features from planned or unknown ones. Never invent documentation, marketing material, support teams, account representatives, roadmaps, API endpoints, or product-specific workarounds based on unverified APIs. Do not treat previous assistant responses as authoritative evidence of product capabilities. If a feature is known not to be implemented, say so plainly. For unknown features, answer briefly: "I don't have verified information about this feature yet." Do not describe Nexus AI as a general-purpose AI/ML platform. Answer unrelated general questions normally.`;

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
    const conversation: Array<{ role: 'user' | 'assistant'; content: string }> = [
      ...recentHistory.map(({ role, content }) => ({
        role: role === 'model' ? 'assistant' as const : 'user' as const,
        content,
      })),
      { role: 'user', content: cleanMessage },
    ];
    const selectedConversation: typeof conversation = [];
    let contextCharacters = SYSTEM_PROMPT.length;

    for (let index = conversation.length - 1; index >= 0; index -= 1) {
      const candidate = conversation[index];
      if (
        selectedConversation.length >= MAX_CONTEXT_MESSAGES ||
        contextCharacters + candidate.content.length > MAX_CONTEXT_CHARACTERS
      ) {
        break;
      }

      selectedConversation.unshift(candidate);
      contextCharacters += candidate.content.length;
    }

    const messages: ChatCompletionMessageParam[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...selectedConversation,
    ];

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
    if (error instanceof APIError && error.status === 413) {
      return res.status(413).json({
        message: 'The request is too large to process. Please shorten your message and try again.',
      });
    }

    return res.status(500).json({ message: 'Unable to generate chat response' });
  }
};
