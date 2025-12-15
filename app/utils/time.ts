/**
 * Convert time string (HH:MM) to hours since midnight
 */
export function timeToHours(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours + minutes / 60;
}

/**
 * Calculate hours between start and end time
 */
export function calculateHoursBetween(startTime: string, endTime: string): number {
  const start = timeToHours(startTime);
  const end = timeToHours(endTime);
  
  // Handle case where end time is next day (e.g., 22:00 to 06:00)
  if (end < start) {
    return (24 - start) + end;
  }
  
  return end - start;
}

/**
 * Format hours to time string (HH:MM)
 */
export function hoursToTime(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

