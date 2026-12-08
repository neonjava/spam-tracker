/** 90 -> "1 hour 30 minutes" */
export function formatMinutes(total: number): string {
  const units: [string, number][] = [
    ['day', Math.floor(total / 1440)],
    ['hour', Math.floor((total % 1440) / 60)],
    ['minute', total % 60],
  ];
  return units
    .filter(([, count]) => count > 0)
    .map(([unit, count]) => `${count} ${unit}${count === 1 ? '' : 's'}`)
    .join(' ');
}
