const FIRST_TICKET_NUMBER = 1043

/** Mock İK talep numarası, ör. IK-2026-1043. */
export function createTicketNumber(existingCount: number, today: string): string {
  return `IK-${today.slice(0, 4)}-${FIRST_TICKET_NUMBER + existingCount}`
}
