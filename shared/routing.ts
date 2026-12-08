/**
 * Selects a deterministic dispatch route based on normalized prompt text.
 */
export function selectRoute(prompt: string): string {
  const normalized = prompt.trim().toLowerCase();
  if (normalized.includes('medical') || normalized.includes('triage')) {
    return 'medical-response';
  }
  return 'general-dispatch';
}
