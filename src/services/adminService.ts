import { hashPassword } from "@/lib/auth/password";
import type { UserRole } from "@/lib/auth/roles";
import { listBills } from "@/repositories/billRepository";
import { getCompanyById, updateCompany } from "@/repositories/companyRepository";
import { listMessages } from "@/repositories/messageRepository";
import { listPayments } from "@/repositories/paymentRepository";
import {
  createStaff,
  listStaff,
  updateStaff,
} from "@/repositories/staffRepository";
import { ValidationError } from "@/services/areaService";

const VALID_ROLES: readonly UserRole[] = [
  "admin",
  "finance",
  "operations",
  "supervisor",
  "support",
  "fleet_manager",
];

export async function getAdminOverview(companyId: string) {
  const [company, staff, recentBills, recentPayments, recentMessages] =
    await Promise.all([
      getCompanyById(companyId),
      listStaff(companyId),
      listBills({ companyId, page: 1, pageSize: 15 }),
      listPayments(companyId, 15),
      listMessages({ companyId, limit: 15 }),
    ]);

  const staffNameById = new Map(staff.map((s) => [s.id, s.full_name]));

  // Derive unified audit trail across bills, payments, and WhatsApp sends (Task T3)
  const activity = [
    ...recentBills.items.map((b) => ({
      id: `bill-${b.id}`,
      type: "bill" as const,
      summary: `Created ${b.billing_month} bill for ${b.customer_name || "customer"} (${b.amount_due.toFixed(2)})`,
      actor:
        (b.created_by_user_id && staffNameById.get(b.created_by_user_id)) ||
        "Staff",
      timestamp: b.created_at,
    })),
    ...recentPayments.map((p) => ({
      id: `pay-${p.id}`,
      type: "payment" as const,
      summary: `Recorded ${p.method.replace("_", " ")} payment of ${p.amount.toFixed(2)} for ${p.customer_name || "customer"}`,
      actor:
        p.recorded_by_name ||
        (p.recorded_by_user_id && staffNameById.get(p.recorded_by_user_id)) ||
        "Staff",
      timestamp: p.created_at,
    })),
    ...recentMessages.map((m) => ({
      id: `msg-${m.id}`,
      type: "message" as const,
      summary: `WhatsApp "${m.template_name}" (${m.status}) to ${m.customer_name || m.recipient_number}`,
      actor:
        (m.created_by_user_id && staffNameById.get(m.created_by_user_id)) ||
        "Staff",
      timestamp: m.created_at,
    })),
  ]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 25);

  return { company, staff, activity };
}

export async function addStaffAccount(
  companyId: string,
  input: {
    full_name?: string;
    email?: string;
    password?: string;
    role?: string;
  }
) {
  const fullName = (input.full_name || "").trim();
  const email = (input.email || "").trim().toLowerCase();
  const password = input.password || "";
  const role = input.role as UserRole;

  if (fullName.length < 2) {
    throw new ValidationError("Full name must be at least 2 characters.");
  }
  if (!email.includes("@")) {
    throw new ValidationError("A valid email address is required.");
  }
  if (password.length < 8) {
    throw new ValidationError("Password must be at least 8 characters.");
  }
  if (!VALID_ROLES.includes(role)) {
    throw new ValidationError("Role must be admin, finance, or operations.");
  }

  return createStaff({
    company_id: companyId,
    full_name: fullName,
    email,
    password_hash: hashPassword(password),
    role,
  });
}

export async function editStaffAccount(
  companyId: string,
  actorUserId: string,
  targetUserId: string,
  input: { full_name?: string; role?: string; is_active?: boolean }
) {
  if (targetUserId === actorUserId && input.is_active === false) {
    throw new ValidationError("You cannot deactivate your own admin account.");
  }

  const patch: { full_name?: string; role?: UserRole; is_active?: boolean } =
    {};
  if (input.full_name !== undefined) {
    const trimmed = input.full_name.trim();
    if (trimmed.length < 2) {
      throw new ValidationError("Full name must be at least 2 characters.");
    }
    patch.full_name = trimmed;
  }
  if (input.role !== undefined) {
    if (!VALID_ROLES.includes(input.role as UserRole)) {
      throw new ValidationError("Role must be admin, finance, or operations.");
    }
    patch.role = input.role as UserRole;
  }
  if (input.is_active !== undefined) {
    patch.is_active = Boolean(input.is_active);
  }

  return updateStaff(companyId, targetUserId, patch);
}

export async function editCompanyProfile(
  companyId: string,
  input: { name?: string; currency?: string }
) {
  const patch: { name?: string; currency?: string } = {};
  if (input.name !== undefined) {
    const trimmed = input.name.trim();
    if (trimmed.length < 2) {
      throw new ValidationError("Company name must be at least 2 characters.");
    }
    patch.name = trimmed;
  }
  if (input.currency !== undefined) {
    const code = input.currency.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) {
      throw new ValidationError("Currency must be a 3-letter ISO code (e.g. ZMW).");
    }
    patch.currency = code;
  }
  return updateCompany(companyId, patch);
}
