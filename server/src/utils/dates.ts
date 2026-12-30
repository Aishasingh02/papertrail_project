export const BUSINESS_TODAY = "2027-01-11";

function parseDate(date: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`Invalid date format: ${date}`);
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`Invalid date: ${date}`);
  }

  return parsed;
}

function isWorkingDay(date: Date): boolean {
  const day = date.getUTCDay();
  return day !== 0 && day !== 6;
}

export function workingDaysUntil(target: string): number {
  const current = parseDate(BUSINESS_TODAY);
  const due = parseDate(target);

  let count = 0;

  while (current < due) {
    current.setUTCDate(current.getUTCDate() + 1);

    if (isWorkingDay(current)) {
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

  const atRisk = !late && workingDaysUntil(dueDate) <= 2;

  return {
    late,
    atRisk,
  };
}