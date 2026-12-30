export const BUSINESS_TODAY = "2027-01-11";

export function workingDaysUntil(target: string): number {
  const current = new Date(`${BUSINESS_TODAY}T00:00:00.000Z`);
  const due = new Date(`${target}T00:00:00.000Z`);

  let count = 0;

  while (current < due) {
    current.setUTCDate(current.getUTCDate() + 1);

    const day = current.getUTCDay();

    if (day !== 0 && day !== 6) {
      count++;
    }
  }

  return count;
}

export function getOrderStatus(dueDate: string, stage: string) {
  if (stage === "DELIVERED") {
    return {
      late: false,
      atRisk: false,
    };
  }

  const late = dueDate < BUSINESS_TODAY;

  const atRisk =
    !late && workingDaysUntil(dueDate) <= 2;

  return {
    late,
    atRisk,
  };
}