function trimTrailingZeros(value: string): string {
  return value.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
}

export function formatPercent(
  value: number | null | undefined,
  decimals = 0,
): string {
  const safeValue = Number.isFinite(value) ? Number(value) : 0;

  if (decimals <= 0) {
    return `${Math.round(safeValue)}%`;
  }

  return `${trimTrailingZeros(safeValue.toFixed(decimals))}%`;
}

export function formatRatioAsPercent(
  value: number | null | undefined,
  decimals = 0,
): string {
  const safeValue = Number.isFinite(value) ? Number(value) * 100 : 0;

  if (decimals <= 0) {
    return `${Math.round(safeValue)}%`;
  }

  return `${trimTrailingZeros(safeValue.toFixed(decimals))}%`;
}
