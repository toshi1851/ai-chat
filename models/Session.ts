import mongoose, { Schema, model, models, Types } from 'mongoose';

// 各問題の結果
export interface IQuizResult {
  questionNumber: number;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

// 会話メッセージ
export interface IMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// セッション
export interface ISession {
  _id: Types.ObjectId;
  keyword: string;
  scope: string;
  difficulty: 'easy' | 'medium' | 'hard';
  mode: 'free' | 'multiple-choice';
  score: number;
  totalQuestions: number;
  correctCount: number;
  status: 'scope' | 'quiz' | 'review';
  quizResults: IQuizResult[];
  messages: IMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const QuizResultSchema = new Schema<IQuizResult>(
  {
    questionNumber: { type: Number, required: true },
    question:       { type: String, required: true },
    userAnswer:     { type: String, required: true },
    correctAnswer:  { type: String, required: true },
    isCorrect:      { type: Boolean, required: true },
    explanation:    { type: String, required: true },
  },
  { _id: false }
);

const MessageSchema = new Schema<IMessage>(
  {
    role:      { type: String, enum: ['user', 'assistant'], required: true },
    content:   { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const SessionSchema = new Schema<ISession>(
  {
    keyword:        { type: String, required: true },
    scope:          { type: String, default: '' },
    difficulty:     { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    mode:           { type: String, enum: ['free', 'multiple-choice'], required: true },
    score:          { type: Number, default: 0 },
    totalQuestions: { type: Number, required: true },
    correctCount:   { type: Number, default: 0 },
    status:         { type: String, enum: ['scope', 'quiz', 'review'], default: 'scope' },
    quizResults:    { type: [QuizResultSchema], default: [] },
    messages:       { type: [MessageSchema], default: [] },
  },
  { timestamps: true }
);

// Next.js のホットリロードで model が再定義されないようにする
const Session = models.Session ?? model<ISession>('Session', SessionSchema);

export default Session;
