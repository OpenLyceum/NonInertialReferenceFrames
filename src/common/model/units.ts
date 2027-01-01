/**
 * units.ts
 *
 * Unit conversions. Controls show revolutions per minute and degrees; the
 * physics uses radians.
 */

/** Angular velocity in rad/s for a rotation rate in revolutions per minute. */
export function rpmToRadiansPerSecond(rpm: number): number {
  return (rpm * 2 * Math.PI) / 60;
}
