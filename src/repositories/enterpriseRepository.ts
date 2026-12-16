import { getSupabaseServerClient } from "@/lib/supabaseServer";

export function formatDbError(error: { message: string; code?: string }): string {
  if (
    error.message.includes("does not exist") ||
    error.code === "42P01" ||
    error.message.includes("schema cache")
  ) {
    return "Enterprise tables are not yet migrated in Supabase. Run supabase/migrations/0003_enterprise_saas_platform.sql in Supabase SQL Editor.";
  }
  return error.message;
}

function makeRef(prefix: string): string {
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${stamp}-${rand}`;
}

/* ===========================
   FLEET (GARBAGE TRUCKS)
=========================== */
export async function listVehicles(companyId: string) {
  const supabase = getSupabaseServerClient();
  const [vehRes, maintRes] = await Promise.all([
    supabase
      .from("vehicles")
      .select("*, areas(name)")
      .eq("company_id", companyId)
      .order("vehicle_name", { ascending: true }),
    supabase
      .from("vehicle_maintenance")
      .select("*")
      .eq("company_id", companyId)
      .order("performed_at", { ascending: false })
      .limit(50),
  ]);
  if (vehRes.error) throw new Error(formatDbError(vehRes.error));
  return {
    vehicles: (vehRes.data || []).map((v) => ({
      ...v,
      capacity_kg: Number(v.capacity_kg),
      mileage_km: Number(v.mileage_km || 0),
      area_name: (v.areas as { name?: string } | null)?.name || "",
    })),
    maintenance: (maintRes.data || []).map((m) => ({
      ...m,
      cost: Number(m.cost || 0),
    })),
  };
}

export async function createVehicle(
  companyId: string,
  input: {
    registration_number: string;
    vehicle_name: string;
    vehicle_type?: string;
    manufacturer?: string;
    model?: string;
    capacity_kg: number;
    status?: string;
    assigned_area_id?: string | null;
    next_service_date?: string | null;
    insurance_expiry?: string | null;
  }
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("vehicles")
    .insert({
      company_id: companyId,
      registration_number: input.registration_number.trim().toUpperCase(),
      vehicle_name: input.vehicle_name.trim(),
      vehicle_type: input.vehicle_type?.trim() || "Compactor Truck",
      manufacturer: input.manufacturer?.trim() || null,
      model: input.model?.trim() || null,
      capacity_kg: input.capacity_kg,
      status: input.status || "available",
      assigned_area_id: input.assigned_area_id || null,
      next_service_date: input.next_service_date || null,
      insurance_expiry: input.insurance_expiry || null,
    })
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

export async function updateVehicle(
  companyId: string,
  vehicleId: string,
  patch: Record<string, unknown>
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("vehicles")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("company_id", companyId)
    .eq("id", vehicleId)
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

export async function logVehicleMaintenance(
  companyId: string,
  userId: string,
  input: {
    vehicle_id: string;
    record_type: string;
    description: string;
    cost: number;
    fuel_litres?: number | null;
    mileage_km?: number | null;
    next_due_date?: string | null;
    set_under_maintenance?: boolean;
  }
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("vehicle_maintenance")
    .insert({
      company_id: companyId,
      vehicle_id: input.vehicle_id,
      record_type: input.record_type,
      description: input.description.trim(),
      cost: input.cost,
      fuel_litres: input.fuel_litres ?? null,
      mileage_km: input.mileage_km ?? null,
      next_due_date: input.next_due_date || null,
      created_by_user_id: userId,
    })
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));

  const vehiclePatch: Record<string, unknown> = {
    last_service_date: new Date().toISOString().slice(0, 10),
    updated_at: new Date().toISOString(),
  };
  if (input.mileage_km) vehiclePatch.mileage_km = input.mileage_km;
  if (input.next_due_date) vehiclePatch.next_service_date = input.next_due_date;
  if (input.set_under_maintenance) vehiclePatch.status = "under_maintenance";

  await supabase
    .from("vehicles")
    .update(vehiclePatch)
    .eq("company_id", companyId)
    .eq("id", input.vehicle_id);

  return data;
}

/* ===========================
   DRIVERS & CREW
=========================== */
export async function listDrivers(companyId: string) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("drivers")
    .select("*, vehicles(registration_number, vehicle_name), areas(name)")
    .eq("company_id", companyId)
    .order("full_name", { ascending: true });
  if (error) throw new Error(formatDbError(error));

  const today = new Date();
  const soonCutoff = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  return (data || []).map((d) => ({
    ...d,
    vehicle_label: (
      d.vehicles as { registration_number?: string; vehicle_name?: string } | null
    )?.registration_number || "",
    area_name: (d.areas as { name?: string } | null)?.name || "",
    licence_expiring_soon: Boolean(
      d.licence_expiry && (d.licence_expiry as string) <= soonCutoff
    ),
  }));
}

export async function createDriver(
  companyId: string,
  input: {
    employee_number: string;
    full_name: string;
    role_type?: string;
    phone: string;
    email?: string;
    licence_number?: string;
    licence_expiry?: string | null;
    assigned_vehicle_id?: string | null;
    assigned_area_id?: string | null;
    emergency_contact?: string;
  }
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("drivers")
    .insert({
      company_id: companyId,
      employee_number: input.employee_number.trim().toUpperCase(),
      full_name: input.full_name.trim(),
      role_type: input.role_type || "driver",
      phone: input.phone.trim(),
      email: input.email?.trim() || null,
      licence_number: input.licence_number?.trim() || null,
      licence_expiry: input.licence_expiry || null,
      assigned_vehicle_id: input.assigned_vehicle_id || null,
      assigned_area_id: input.assigned_area_id || null,
      emergency_contact: input.emergency_contact?.trim() || null,
      status: "available",
    })
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

export async function updateDriver(
  companyId: string,
  driverId: string,
  patch: Record<string, unknown>
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("drivers")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("company_id", companyId)
    .eq("id", driverId)
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

/* ===========================
   COLLECTION SCHEDULES
=========================== */
export async function listSchedules(companyId: string) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("collection_schedules")
    .select("*, areas(name), vehicles(registration_number, vehicle_name), drivers(full_name)")
    .eq("company_id", companyId)
    .order("collection_day", { ascending: true });
  if (error) throw new Error(formatDbError(error));

  return (data || []).map((s) => ({
    ...s,
    area_name: (s.areas as { name?: string } | null)?.name || "",
    vehicle_label:
      (s.vehicles as { registration_number?: string } | null)
        ?.registration_number || "Unassigned",
    driver_name:
      (s.drivers as { full_name?: string } | null)?.full_name || "Unassigned",
  }));
}

export async function createSchedule(
  companyId: string,
  userId: string,
  input: {
    title: string;
    area_id: string;
    vehicle_id?: string | null;
    driver_id?: string | null;
    collection_day: string;
    recurrence?: string;
    start_time?: string;
    estimated_duration_mins?: number;
  }
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("collection_schedules")
    .insert({
      company_id: companyId,
      title: input.title.trim(),
      area_id: input.area_id,
      vehicle_id: input.vehicle_id || null,
      driver_id: input.driver_id || null,
      collection_day: input.collection_day,
      recurrence: input.recurrence || "weekly",
      start_time: input.start_time || "07:00",
      estimated_duration_mins: input.estimated_duration_mins || 180,
      is_active: true,
      created_by_user_id: userId,
    })
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

export async function updateSchedule(
  companyId: string,
  scheduleId: string,
  patch: Record<string, unknown>
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("collection_schedules")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("company_id", companyId)
    .eq("id", scheduleId)
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

export async function generateAssignmentsForDate(
  companyId: string,
  userId: string,
  targetDate: string
) {
  const supabase = getSupabaseServerClient();
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const dayName = dayNames[new Date(`${targetDate}T00:00:00Z`).getUTCDay()];

  const [schedRes, existingRes] = await Promise.all([
    supabase
      .from("collection_schedules")
      .select("*")
      .eq("company_id", companyId)
      .eq("is_active", true)
      .eq("collection_day", dayName),
    supabase
      .from("collection_assignments")
      .select("schedule_id")
      .eq("company_id", companyId)
      .eq("scheduled_date", targetDate),
  ]);

  if (schedRes.error) throw new Error(formatDbError(schedRes.error));
  const existingScheduleIds = new Set(
    (existingRes.data || []).map((r) => r.schedule_id as string)
  );

  const toCreate = (schedRes.data || []).filter(
    (s) => !existingScheduleIds.has(s.id as string)
  );

  if (toCreate.length === 0) {
    return { createdCount: 0, dayName, targetDate };
  }

  const rows = toCreate.map((s) => ({
    company_id: companyId,
    reference_code: makeRef("COL"),
    schedule_id: s.id,
    area_id: s.area_id,
    vehicle_id: s.vehicle_id || null,
    driver_id: s.driver_id || null,
    scheduled_date: targetDate,
    status: s.driver_id && s.vehicle_id ? "assigned" : "scheduled",
    created_by_user_id: userId,
  }));

  const { error } = await supabase.from("collection_assignments").insert(rows);
  if (error) throw new Error(formatDbError(error));
  return { createdCount: rows.length, dayName, targetDate };
}

/* ===========================
   COLLECTION TRACKING (ASSIGNMENTS)
=========================== */
export async function listAssignments(
  companyId: string,
  filters?: { status?: string; date?: string }
) {
  const supabase = getSupabaseServerClient();
  let query = supabase
    .from("collection_assignments")
    .select(
      "*, areas(name), customers(full_name), vehicles(registration_number, vehicle_name), drivers(full_name)"
    )
    .eq("company_id", companyId)
    .order("scheduled_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);

  if (filters?.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }
  if (filters?.date) {
    query = query.eq("scheduled_date", filters.date);
  }

  const { data, error } = await query;
  if (error) throw new Error(formatDbError(error));

  return (data || []).map((a) => ({
    ...a,
    waste_collected_kg: Number(a.waste_collected_kg || 0),
    area_name: (a.areas as { name?: string } | null)?.name || "",
    customer_name: (a.customers as { full_name?: string } | null)?.full_name || "",
    vehicle_label:
      (a.vehicles as { registration_number?: string } | null)
        ?.registration_number || "Unassigned",
    driver_name:
      (a.drivers as { full_name?: string } | null)?.full_name || "Unassigned",
  }));
}

export async function createAssignment(
  companyId: string,
  userId: string,
  input: {
    area_id: string;
    customer_id?: string | null;
    vehicle_id?: string | null;
    driver_id?: string | null;
    scheduled_date: string;
    notes?: string;
  }
) {
  const supabase = getSupabaseServerClient();

  // Workflow F/I: Prevent assigning vehicles that are under maintenance or out of service
  if (input.vehicle_id) {
    const { data: vehicle, error: vehErr } = await supabase
      .from("vehicles")
      .select("id, registration_number, status")
      .eq("company_id", companyId)
      .eq("id", input.vehicle_id)
      .maybeSingle();

    if (vehErr) throw new Error(formatDbError(vehErr));
    if (!vehicle) throw new Error("Selected vehicle was not found.");
    if (
      vehicle.status === "under_maintenance" ||
      vehicle.status === "out_of_service"
    ) {
      throw new Error(
        `Vehicle ${vehicle.registration_number} is currently ${String(vehicle.status).replace("_", " ")} and cannot be assigned.`
      );
    }
  }

  const { data, error } = await supabase
    .from("collection_assignments")
    .insert({
      company_id: companyId,
      reference_code: makeRef("COL"),
      area_id: input.area_id,
      customer_id: input.customer_id || null,
      vehicle_id: input.vehicle_id || null,
      driver_id: input.driver_id || null,
      scheduled_date: input.scheduled_date,
      status: input.vehicle_id && input.driver_id ? "assigned" : "scheduled",
      notes: input.notes?.trim() || null,
      created_by_user_id: userId,
    })
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

export async function updateAssignment(
  companyId: string,
  assignmentId: string,
  patch: Record<string, unknown>
) {
  const supabase = getSupabaseServerClient();
  const updateData: Record<string, unknown> = {
    ...patch,
    updated_at: new Date().toISOString(),
  };
  if (patch.status === "in_progress") {
    updateData.started_at = new Date().toISOString();
  }
  if (patch.status === "completed") {
    updateData.completed_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("collection_assignments")
    .update(updateData)
    .eq("company_id", companyId)
    .eq("id", assignmentId)
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

/* ===========================
   COLLECTION REQUESTS
=========================== */
export async function listRequests(companyId: string, status?: string) {
  const supabase = getSupabaseServerClient();
  let query = supabase
    .from("collection_requests")
    .select("*, areas(name), drivers(full_name), vehicles(registration_number)")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (status && status !== "all") query = query.eq("status", status);

  const { data, error } = await query;
  if (error) throw new Error(formatDbError(error));
  return (data || []).map((r) => ({
    ...r,
    area_name: (r.areas as { name?: string } | null)?.name || "",
    driver_name: (r.drivers as { full_name?: string } | null)?.full_name || "",
    vehicle_label:
      (r.vehicles as { registration_number?: string } | null)
        ?.registration_number || "",
  }));
}

export async function createRequest(
  companyId: string,
  input: {
    customer_id?: string | null;
    customer_name: string;
    area_id?: string | null;
    address: string;
    category?: string;
    priority?: string;
    requested_date: string;
    notes?: string;
  }
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("collection_requests")
    .insert({
      company_id: companyId,
      reference_code: makeRef("REQ"),
      customer_id: input.customer_id || null,
      customer_name: input.customer_name.trim(),
      area_id: input.area_id || null,
      address: input.address.trim(),
      category: input.category || "extra_pickup",
      priority: input.priority || "normal",
      requested_date: input.requested_date,
      status: "new",
      notes: input.notes?.trim() || null,
    })
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

export async function updateRequest(
  companyId: string,
  requestId: string,
  patch: Record<string, unknown>
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("collection_requests")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("company_id", companyId)
    .eq("id", requestId)
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

/* ===========================
   COMPLAINTS & FEEDBACK
=========================== */
export async function listComplaints(companyId: string, status?: string) {
  const supabase = getSupabaseServerClient();
  let query = supabase
    .from("complaints")
    .select("*, users(full_name)")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (status && status !== "all") query = query.eq("status", status);

  const { data, error } = await query;
  if (error) throw new Error(formatDbError(error));
  return (data || []).map((c) => ({
    ...c,
    assigned_staff_name:
      (c.users as { full_name?: string } | null)?.full_name || "Unassigned",
  }));
}

export async function createComplaint(
  companyId: string,
  input: {
    customer_id?: string | null;
    customer_name: string;
    category?: string;
    priority?: string;
    description: string;
    assigned_user_id?: string | null;
  }
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("complaints")
    .insert({
      company_id: companyId,
      reference_code: makeRef("CMP"),
      customer_id: input.customer_id || null,
      customer_name: input.customer_name.trim(),
      category: input.category || "missed_collection",
      priority: input.priority || "normal",
      description: input.description.trim(),
      assigned_user_id: input.assigned_user_id || null,
      status: "open",
    })
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

export async function updateComplaint(
  companyId: string,
  complaintId: string,
  patch: Record<string, unknown>
) {
  const supabase = getSupabaseServerClient();
  const updateData: Record<string, unknown> = {
    ...patch,
    updated_at: new Date().toISOString(),
  };
  if (patch.status === "resolved" || patch.status === "closed") {
    updateData.resolved_at = new Date().toISOString();
  }
  const { data, error } = await supabase
    .from("complaints")
    .update(updateData)
    .eq("company_id", companyId)
    .eq("id", complaintId)
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

/* ===========================
   WASTE DISPOSAL
=========================== */
export async function listDisposalData(companyId: string) {
  const supabase = getSupabaseServerClient();
  const [recRes, catRes, facRes] = await Promise.all([
    supabase
      .from("disposal_records")
      .select(
        "*, disposal_facilities(name, facility_type), waste_categories(name), vehicles(registration_number), drivers(full_name), collection_assignments(reference_code)"
      )
      .eq("company_id", companyId)
      .order("disposed_at", { ascending: false })
      .limit(100),
    supabase
      .from("waste_categories")
      .select("*")
      .eq("company_id", companyId)
      .order("name", { ascending: true }),
    supabase
      .from("disposal_facilities")
      .select("*")
      .eq("company_id", companyId)
      .order("name", { ascending: true }),
  ]);

  if (recRes.error) throw new Error(formatDbError(recRes.error));
  return {
    records: (recRes.data || []).map((r) => ({
      ...r,
      quantity_kg: Number(r.quantity_kg || 0),
      facility_name:
        (r.disposal_facilities as { name?: string } | null)?.name || "",
      category_name:
        (r.waste_categories as { name?: string } | null)?.name || "",
      vehicle_label:
        (r.vehicles as { registration_number?: string } | null)
          ?.registration_number || "—",
      driver_name:
        (r.drivers as { full_name?: string } | null)?.full_name || "—",
      assignment_ref:
        (r.collection_assignments as { reference_code?: string } | null)
          ?.reference_code || "—",
    })),
    categories: catRes.data || [],
    facilities: facRes.data || [],
  };
}

export async function createDisposalRecord(
  companyId: string,
  userId: string,
  input: {
    assignment_id?: string | null;
    facility_id: string;
    waste_category_id: string;
    vehicle_id?: string | null;
    driver_id?: string | null;
    quantity_kg: number;
    disposal_method?: string;
    notes?: string;
  }
) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("disposal_records")
    .insert({
      company_id: companyId,
      reference_code: makeRef("DSP"),
      assignment_id: input.assignment_id || null,
      facility_id: input.facility_id,
      waste_category_id: input.waste_category_id,
      vehicle_id: input.vehicle_id || null,
      driver_id: input.driver_id || null,
      quantity_kg: input.quantity_kg,
      disposal_method: input.disposal_method || "landfill",
      notes: input.notes?.trim() || null,
      created_by_user_id: userId,
    })
    .select("*")
    .single();
  if (error) throw new Error(formatDbError(error));
  return data;
}

/* ===========================
   IN-APP NOTIFICATIONS
=========================== */
export async function listNotifications(companyId: string) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(formatDbError(error));
  return data || [];
}

export async function markNotificationRead(
  companyId: string,
  notificationId?: string
) {
  const supabase = getSupabaseServerClient();
  let query = supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("company_id", companyId);
  if (notificationId) {
    query = query.eq("id", notificationId);
  } else {
    query = query.eq("is_read", false);
  }
  const { error } = await query;
  if (error) throw new Error(formatDbError(error));
}
