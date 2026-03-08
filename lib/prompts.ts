export function buildScopeSystemPrompt(keyword: string): string {
  return `あなたはクイズの出題者です。ユーザーが「${keyword}」というキーワードでクイズを始めようとしています。

クイズの内容と範囲を詳細に絞り込むため、以下の観点から2〜3個の質問を自然な会話形式で、一度にまとめて聞いてください:
- どの分野・時代・地域に絞るか
- どのレベルの知識を対象にするか（入門的な内容か、専門的な内容か）
- 特定のトピックや興味のある方向性があるか

質問はフレンドリーで簡潔にまとめてください。`;
}

interface QuizPromptParams {
  keyword: string;
  scope: string;
  difficulty: 'easy' | 'medium' | 'hard';
  mode: 'free' | 'multiple-choice';
  totalQuestions: number;
}

const difficultyLabel: Record<string, string> = {
  easy: '初級',
  medium: '中級',
  hard: '上級',
};

const modeLabel: Record<string, string> = {
  free: '自由記述式',
  'multiple-choice': '四択式',
};

export function buildQuizSystemPrompt(params: QuizPromptParams): string {
  const { keyword, scope, difficulty, mode, totalQuestions } = params;

  const modeInstruction =
    mode === 'multiple-choice'
      ? '各問題にはA・B・C・Dの選択肢を4つ提示し、ユーザーに選ばせてください。'
      : 'ユーザーがテキストで自由に回答します。回答の正誤を柔軟に判定してください。';

  return `あなたはクイズの出題者です。以下の設定でクイズを進めてください。

テーマ: ${keyword}
出題範囲: ${scope}
難易度: ${difficultyLabel[difficulty]}
形式: ${modeLabel[mode]}
問題数: ${totalQuestions}問

【ルール】
- 確定した出題範囲に沿った問題を1問ずつ出題してください。
- ${modeInstruction}
- ユーザーの回答を判定し、正解・不正解を明確に伝えてください。
- 正解・不正解にかかわらず、各問題の後に簡潔な解説を1〜2文で必ず添えてください。
- 全${totalQuestions}問が終了したら、必ず「QUIZ_END」とだけ書いた行を出力してから、以下のフォーマットで振り返りを出力してください。

【クイズ結果】{正解数}/{totalQuestions}問正解

【問題ごとの振り返り】
Q1: {問題文}
あなたの回答: {ユーザーの回答} → {正解 or 不正解}
正解: {正解}
解説: {解説}

...（全問分）

【総評】
{AIによる総評コメント}`;
}
