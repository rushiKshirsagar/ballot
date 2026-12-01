export const getScoreColor = (score: number): string => {
  if (score >= 82) return '#10b981';
  if (score >= 70) return '#3b82f6';
  if (score >= 58) return '#f59e0b';
  return '#ef4444';
};

export const getScoreBadgeClasses = (score: number): string => {
  if (score >= 82) return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  if (score >= 70) return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
  if (score >= 58) return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
};
