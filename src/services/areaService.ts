import {
  type AreaRecord,
  type CollectionDay,
  VALID_COLLECTION_DAYS,
  createArea,
  listAreas,
  updateArea,
} from "@/repositories/areaRepository";

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

function assertCollectionDay(day: string): CollectionDay {
  if (!VALID_COLLECTION_DAYS.includes(day as CollectionDay)) {
    throw new ValidationError(
      `Collection day must be one of: ${VALID_COLLECTION_DAYS.join(", ")}.`
    );
  }
  return day as CollectionDay;
}

export async function getCompanyAreas(companyId: string): Promise<AreaRecord[]> {
  return listAreas(companyId);
}

export async function addCompanyArea(
  companyId: string,
  input: { name?: string; collection_day?: string }
): Promise<AreaRecord> {
  const name = (input.name || "").trim();
  if (name.length < 2) {
    throw new ValidationError("Area name must be at least 2 characters.");
  }
  const collectionDay = assertCollectionDay(input.collection_day || "");
  return createArea(companyId, { name, collection_day: collectionDay });
}

export async function editCompanyArea(
  companyId: string,
  areaId: string,
  input: { name?: string; collection_day?: string }
): Promise<AreaRecord> {
  const patch: { name?: string; collection_day?: CollectionDay } = {};
  if (input.name !== undefined) {
    const trimmed = input.name.trim();
    if (trimmed.length < 2) {
      throw new ValidationError("Area name must be at least 2 characters.");
    }
    patch.name = trimmed;
  }
  if (input.collection_day !== undefined) {
    patch.collection_day = assertCollectionDay(input.collection_day);
  }
  return updateArea(companyId, areaId, patch);
}
