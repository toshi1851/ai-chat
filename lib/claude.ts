import Anthropic from '@anthropic-ai/sdk';

// シングルトンクライアント（サーバーサイド専用）
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export default anthropic;
export const CLAUDE_MODEL = 'claude-sonnet-4-6';
