const dateTimeFormatter = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'long',
  timeStyle: 'short',
});

/** Format an ISO date-time string for display; returns the raw input if unparseable. */
export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return dateTimeFormatter.format(date);
}
