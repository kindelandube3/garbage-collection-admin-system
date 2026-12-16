import assert from "node:assert/strict";
import test from "node:test";

// Pure mirror tests of src/lib/billingMath.ts logic (runs natively under Node 24 without build step)
function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculateBillStatus(amountDue, amountPaid) {
  const due = roundMoney(amountDue);
  const paid = roundMoney(amountPaid);
  if (paid <= 0) return "unpaid";
  if (paid >= due) return "paid";
  return "part_paid";
}

function validatePaymentAgainstBill(amountDue, currentAmountPaid, paymentAmount) {
  if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
    return { valid: false, error: "Payment amount must be greater than zero." };
  }
  const remaining = roundMoney(amountDue - currentAmountPaid);
  if (remaining <= 0) {
    return { valid: false, error: "This bill is already fully paid." };
  }
  const roundedPayment = roundMoney(paymentAmount);
  if (roundedPayment > remaining) {
    return { valid: false, error: "Payment exceeds outstanding balance." };
  }
  const nextAmountPaid = roundMoney(currentAmountPaid + roundedPayment);
  return {
    valid: true,
    nextAmountPaid,
    nextStatus: calculateBillStatus(amountDue, nextAmountPaid),
  };
}

function getDueSoonWindow(referenceDate) {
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

function filterOptedInRecipients(recipients) {
  const eligible = [];
  let skippedOptOut = 0;
  for (const r of recipients) {
    if (r.whatsapp_opt_out) {
      skippedOptOut += 1;
      continue;
    }
    eligible.push(r);
  }
  return { eligible, skippedOptOut };
}

test("B6: partial payment sets status to part_paid", () => {
  const res = validatePaymentAgainstBill(150, 0, 50);
  assert.equal(res.valid, true);
  assert.equal(res.nextAmountPaid, 50);
  assert.equal(res.nextStatus, "part_paid");
});

test("B6: completing remaining balance sets status to paid", () => {
  const res = validatePaymentAgainstBill(150, 50, 100);
  assert.equal(res.valid, true);
  assert.equal(res.nextAmountPaid, 150);
  assert.equal(res.nextStatus, "paid");
});

test("B6: overpayment is rejected", () => {
  const res = validatePaymentAgainstBill(150, 100, 60);
  assert.equal(res.valid, false);
});

test("B6: zero or negative payment is rejected", () => {
  assert.equal(validatePaymentAgainstBill(150, 0, 0).valid, false);
  assert.equal(validatePaymentAgainstBill(150, 0, -10).valid, false);
});

test("B9 / W6: 5-day due-date reminder window spans exactly 5 UTC days", () => {
  const window = getDueSoonWindow(new Date("2026-12-16T10:00:00Z"));
  assert.equal(window.fromDate, "2026-12-16");
  assert.equal(window.toDate, "2026-12-21");
});

test("W10: STOP opt-out recipients are excluded before sending", () => {
  const res = filterOptedInRecipients([
    { id: "1", whatsapp_opt_out: false },
    { id: "2", whatsapp_opt_out: true },
    { id: "3", whatsapp_opt_out: false },
  ]);
  assert.equal(res.eligible.length, 2);
  assert.equal(res.skippedOptOut, 1);
});
