export type CalculatedBillStatus = "unpaid" | "part_paid" | "paid";

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateBillStatus(
  amountDue: number,
  amountPaid: number
): CalculatedBillStatus {
  const due = roundMoney(amountDue);
  const paid = roundMoney(amountPaid);
  if (paid <= 0) return "unpaid";
  if (paid >= due) return "paid";
  return "part_paid";
}

export function validatePaymentAgainstBill(
  amountDue: number,
  currentAmountPaid: number,
  paymentAmount: number
): { valid: true; nextAmountPaid: number; nextStatus: CalculatedBillStatus } | { valid: false; error: string } {
  if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
    return { valid: false, error: "Payment amount must be greater than zero." };
  }

  const remaining = roundMoney(amountDue - currentAmountPaid);
  if (remaining <= 0) {
    return { valid: false, error: "This bill is already fully paid." };
  }

  const roundedPayment = roundMoney(paymentAmount);
  if (roundedPayment > remaining) {
    return {
      valid: false,
      error: `Payment (${roundedPayment.toFixed(2)}) exceeds outstanding balance (${remaining.toFixed(2)}).`,
    };
  }

  const nextAmountPaid = roundMoney(currentAmountPaid + roundedPayment);
  const nextStatus = calculateBillStatus(amountDue, nextAmountPaid);
  return { valid: true, nextAmountPaid, nextStatus };
}

export function isValidBillingMonth(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value.trim());
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return false;
  const parsed = new Date(`${value.trim()}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

export function getDueSoonWindow(referenceDate: Date = new Date()): {
  fromDate: string;
  toDate: string;
} {
  const start = new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate()
    )
  );
  const end = new Date(start.getTime() + 5 * 24 * 60 * 60 * 1000);
  return {
    fromDate: start.toISOString().slice(0, 10),
    toDate: end.toISOString().slice(0, 10),
  };
}

export function normalizeWhatsappNumber(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\s\-()]/g, "");
  if (!/^\+?\d{10,15}$/.test(cleaned)) {
    return null;
  }
  return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
}

export function filterOptedInRecipients<
  T extends { whatsapp_opt_out?: boolean; is_active?: boolean },
>(recipients: readonly T[]): { eligible: T[]; skippedOptOut: number } {
  const eligible: T[] = [];
  let skippedOptOut = 0;

  for (const recipient of recipients) {
    if (recipient.whatsapp_opt_out) {
      skippedOptOut += 1;
      continue;
    }
    eligible.push(recipient);
  }

  return { eligible, skippedOptOut };
}
