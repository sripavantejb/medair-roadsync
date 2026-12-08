/**
 * Allocates requested units bounded by available capacity.
 */
export function allocateUnits(requested: number, available: number): number {
  if (requested <= 0 || available <= 0) {
    return 0;
  }
  return Math.min(Math.floor(requested), Math.floor(available));
}
