interface ProgressBarProps {
  completedCount: number;
  totalCount: number;
}

export function ProgressBar({ completedCount, totalCount }: ProgressBarProps) {
  const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <div>
      <div className="flex justify-between text-sm text-gray-600 mb-1">
        <span>進捗</span>
        <span>{completedCount} / {totalCount} レッスン完了 ({pct}%)</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
