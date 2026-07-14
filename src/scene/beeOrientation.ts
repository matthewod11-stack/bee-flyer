export function flightHeadingToBeeYaw(heading: number): number {
  const safeHeading = Number.isFinite(heading) ? heading : 0
  return Math.atan2(Math.sin(safeHeading), -Math.cos(safeHeading))
}
