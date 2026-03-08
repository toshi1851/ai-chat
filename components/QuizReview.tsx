'use client';

interface QuizResult {
  questionNumber: number;
  question: string;
  userAnswer: string;
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
}

interface ParsedReview {
  resultSummary: string;
  results: QuizResult[];
  comment: string;
  rawText: string;
}

function parseReviewText(text: string): ParsedReview {
  const clean = text.replace('QUIZ_END', '').trim();

  // 【クイズ結果】行を抽出
  const summaryMatch = clean.match(/【クイズ結果】(.+)/);
  const resultSummary = summaryMatch ? summaryMatch[1].trim() : '';

  // 【問題ごとの振り返り】と【総評】の間を抽出
  const reviewBlockMatch = clean.match(/【問題ごとの振り返り】([\s\S]*?)(?=【総評】|$)/);
  const reviewBlock = reviewBlockMatch ? reviewBlockMatch[1] : '';

  // Qブロックに分割してパース
  const qBlocks = reviewBlock.split(/\n(?=Q\d+[：:])/).filter((b) => b.trim());
  const results: QuizResult[] = [];

  for (const block of qBlocks) {
    const qMatch = block.match(/Q(\d+)[：:]\s*([\s\S]+?)(?=\nあなたの回答[：:]|$)/);
    const answerMatch = block.match(/あなたの回答[：:]\s*(.+?)\s*[→⇒]\s*(正解|不正解)/);
    const correctMatch = block.match(/正解[：:]\s*(.+)/);
    const explanationMatch = block.match(/解説[：:]\s*([\s\S]+?)(?=\n\n|$)/);

    if (!qMatch) continue;

    results.push({
      questionNumber: parseInt(qMatch[1]),
      question: qMatch[2].trim(),
      userAnswer: answerMatch ? answerMatch[1].trim() : '（回答なし）',
      isCorrect: answerMatch ? answerMatch[2] === '正解' : false,
      correctAnswer: correctMatch ? correctMatch[1].trim() : '',
      explanation: explanationMatch ? explanationMatch[1].trim() : '',
    });
  }

  // 【総評】を抽出
  const commentMatch = clean.match(/【総評】\n?([\s\S]+)$/);
  const comment = commentMatch ? commentMatch[1].trim() : '';

  return { resultSummary, results, comment, rawText: clean };
}

interface Props {
  reviewText: string;
  score: number;
  totalQuestions: number;
  keyword: string;
  onPlayAgain: () => void;
  onNewTopic: () => void;
}

export default function QuizReview({
  reviewText,
  score,
  totalQuestions,
  keyword,
  onPlayAgain,
  onNewTopic,
}: Props) {
  const parsed = parseReviewText(reviewText);
  const correctCount = parsed.results.filter((r) => r.isCorrect).length;
  const accuracy = parsed.results.length > 0
    ? Math.round((correctCount / parsed.results.length) * 100)
    : 0;

  const accuracyColor =
    accuracy >= 80 ? 'text-emerald-400' :
    accuracy >= 50 ? 'text-amber-400' :
    'text-rose-400';

  const accuracyEmoji =
    accuracy >= 80 ? '🏆' :
    accuracy >= 50 ? '👍' :
    '💪';

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="w-full max-w-2xl mx-auto space-y-6">

        {/* ヘッダー */}
        <div className="text-center space-y-1">
          <div className="text-5xl mb-3">{accuracyEmoji}</div>
          <h2 className="text-2xl font-bold text-white">クイズ終了！</h2>
          <p className="text-gray-400 text-sm">テーマ: {keyword}</p>
        </div>

        {/* スコアサマリーカード */}
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-5 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs text-gray-400 mb-1">スコア</p>
            <p className="text-2xl font-bold text-indigo-400">{score}<span className="text-xs text-gray-400 ml-1">pt</span></p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">正解数</p>
            <p className="text-2xl font-bold text-white">
              {correctCount}<span className="text-sm text-gray-400"> / {totalQuestions}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">正解率</p>
            <p className={`text-2xl font-bold ${accuracyColor}`}>{accuracy}<span className="text-sm">%</span></p>
          </div>
        </div>

        {/* 問題ごとの振り返り */}
        {parsed.results.length > 0 ? (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-400 px-1">問題ごとの振り返り</h3>
            {parsed.results.map((r) => (
              <div
                key={r.questionNumber}
                className={`rounded-2xl border p-4 space-y-2
                  ${r.isCorrect
                    ? 'bg-emerald-950 border-emerald-800'
                    : 'bg-rose-950 border-rose-800'
                  }`}
              >
                {/* 問題番号・正誤バッジ */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-400">Q{r.questionNumber}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                    ${r.isCorrect
                      ? 'bg-emerald-800 text-emerald-300'
                      : 'bg-rose-800 text-rose-300'
                    }`}>
                    {r.isCorrect ? '✓ 正解' : '✗ 不正解'}
                  </span>
                </div>

                {/* 問題文 */}
                <p className="text-white text-sm font-medium leading-snug">{r.question}</p>

                {/* 回答情報 */}
                <div className="space-y-1 text-xs">
                  <div className="flex gap-2">
                    <span className="text-gray-400 flex-shrink-0">あなたの回答:</span>
                    <span className={r.isCorrect ? 'text-emerald-300' : 'text-rose-300'}>
                      {r.userAnswer}
                    </span>
                  </div>
                  {!r.isCorrect && r.correctAnswer && (
                    <div className="flex gap-2">
                      <span className="text-gray-400 flex-shrink-0">正解:</span>
                      <span className="text-emerald-300">{r.correctAnswer}</span>
                    </div>
                  )}
                </div>

                {/* 解説 */}
                {r.explanation && (
                  <p className="text-gray-300 text-xs leading-relaxed border-t border-gray-700 pt-2">
                    💡 {r.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          /* パース失敗時はAIの生テキストを表示 */
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-5 text-gray-100 text-sm whitespace-pre-wrap leading-relaxed">
            {parsed.rawText}
          </div>
        )}

        {/* 総評 */}
        {parsed.comment && (
          <div className="bg-indigo-950 border border-indigo-800 rounded-2xl p-4 space-y-2">
            <p className="text-xs font-medium text-indigo-400">AIからの総評</p>
            <p className="text-gray-100 text-sm leading-relaxed">{parsed.comment}</p>
          </div>
        )}

        {/* アクションボタン */}
        <div className="flex gap-3 pb-8">
          <button
            onClick={onNewTopic}
            className="flex-1 py-3 rounded-xl bg-gray-700 hover:bg-gray-600
                       text-white font-medium text-sm transition"
          >
            別のテーマで遊ぶ
          </button>
          <button
            onClick={onPlayAgain}
            className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500
                       text-white font-bold text-sm transition"
          >
            🔁 もう一度遊ぶ
          </button>
        </div>

      </div>
    </div>
  );
}
