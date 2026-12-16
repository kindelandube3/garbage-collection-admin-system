import {
  type PlanRecord,
  createPlan,
  listPlans,
  updatePlan,
} from "@/repositories/planRepository";
import { ValidationError } from "@/services/areaService";

export async function getCompanyPlans(companyId: string): Promise<PlanRecord[]> {
  return listPlans(companyId);
}

export async function addCompanyPlan(
  companyId: string,
  input: { name?: string; monthly_rate?: number | string; is_active?: boolean }
): Promise<PlanRecord> {
  const name = (input.name || "").trim();
  if (name.length < 2) {
    throw new ValidationError("Plan name must be at least 2 characters.");
  }
  const rate = Number(input.monthly_rate);
  if (!Number.isFinite(rate) || rate < 0) {
    throw new ValidationError("Monthly rate must be a valid non-negative number.");
  }
  return createPlan(companyId, {
    name,
    monthly_rate: rate,
    is_active: input.is_active ?? true,
  });
}

export async function editCompanyPlan(
  companyId: string,
  planId: string,
  input: { name?: string; monthly_rate?: number | string; is_active?: boolean }
): Promise<PlanRecord> {
  const patch: { name?: string; monthly_rate?: number; is_active?: boolean } =
    {};
  if (input.name !== undefined) {
    const trimmed = input.name.trim();
    if (trimmed.length < 2) {
      throw new ValidationError("Plan name must be at least 2 characters.");
    }
    patch.name = trimmed;
  }
  if (input.monthly_rate !== undefined) {
    const rate = Number(input.monthly_rate);
    if (!Number.isFinite(rate) || rate < 0) {
      throw new ValidationError(
        "Monthly rate must be a valid non-negative number."
      );
    }
    patch.monthly_rate = rate;
  }
  if (input.is_active !== undefined) {
    patch.is_active = Boolean(input.is_active);
  }
  return updatePlan(companyId, planId, patch);
}
