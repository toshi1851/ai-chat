interface Props {
  keyword: string;
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  currentQuestion: number;
  totalQuestions: number;
}

const difficultyLabel: Record<string, string> = {
  easy: '初級',
  medium: '中級',
  hard: '上級',
};

export default function ScoreBoard({
  keyword,
  difficulty,
  score,
  currentQuestion,
  totalQuestions,
}: Props) {
  const progress = totalQuestions > 0
    ? Math.min((currentQuestion / totalQuestions) * 100, 100)
    : 0;

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-4 space-y-3">
      {/* テーマ・難易度 */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-400">
          テーマ: <span className="text-white font-medium">{keyword}</span>
        </span>
        <span className="px-2 py-0.5 rounded-full bg-indigo-900 text-indigo-300 text-xs font-medium">
          {difficultyLabel[difficulty]}
        </span>
      </div>

      {/* スコアと問題番号 */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400 mb-0.5">SCORE</p>
          <p className="text-2xl font-bold text-indigo-400">{score}<span className="text-sm font-normal text-gray-400 ml-1">pt</span></p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400 mb-0.5">QUESTION</p>
          <p className="text-2xl font-bold text-white">
            {currentQuestion}
            <span className="text-sm font-normal text-gray-400"> / {totalQuestions}</span>
          </p>
        </div>
      </div>

      {/* 進捗バー */}
      <div className="w-full bg-gray-700 rounded-full h-1.5">
        <div
          className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
