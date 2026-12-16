import { existsSync } from "fs";
import { createClient } from "@supabase/supabase-js";

if (existsSync(".env.local") && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(".env.local");
}

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function run() {
  const { data: company, error: cErr } = await supabase
    .from("companies")
    .select("id, name")
    .limit(1)
    .single();
  if (cErr || !company) {
    throw new Error("Run `npm run seed` first to create the demo company and areas.");
  }
  const companyId = company.id;

  const { data: areas } = await supabase
    .from("areas")
    .select("id, name, collection_day")
    .eq("company_id", companyId);
  const firstAreaId = areas?.[0]?.id;
  if (!firstAreaId) throw new Error("No areas found. Run `npm run seed` first.");

  // 1. Seed Vehicles
  const vehicles = [
    { company_id: companyId, registration_number: "BAZ 4821", vehicle_name: "EcoCompactor 01", vehicle_type: "Compactor Truck", capacity_kg: 8000, status: "available", assigned_area_id: areas[0]?.id || null, next_service_date: "2027-01-20" },
    { company_id: companyId, registration_number: "BAF 3190", vehicle_name: "EcoCompactor 02", vehicle_type: "Compactor Truck", capacity_kg: 6500, status: "assigned", assigned_area_id: areas[1]?.id || null, next_service_date: "2027-02-05" },
    { company_id: companyId, registration_number: "BAD 7742", vehicle_name: "EcoSkip 03", vehicle_type: "Skip Loader", capacity_kg: 5000, status: "under_maintenance", assigned_area_id: areas[2]?.id || null, next_service_date: "2026-12-28" },
  ];
  await supabase.from("vehicles").upsert(vehicles, { onConflict: "company_id,registration_number" });
  const { data: savedVehicles } = await supabase.from("vehicles").select("id, registration_number").eq("company_id", companyId);

  // 2. Seed Drivers & Crew
  const drivers = [
    { company_id: companyId, employee_number: "EMP-101", full_name: "Kelvin Phiri", role_type: "driver", phone: "+15550200101", licence_number: "ZM-DL-88412", licence_expiry: "2027-06-30", status: "available", assigned_vehicle_id: savedVehicles?.[0]?.id || null, assigned_area_id: areas[0]?.id || null },
    { company_id: companyId, employee_number: "EMP-102", full_name: "Mwansa Banda", role_type: "driver", phone: "+15550200102", licence_number: "ZM-DL-77219", licence_expiry: "2026-12-30", status: "assigned", assigned_vehicle_id: savedVehicles?.[1]?.id || null, assigned_area_id: areas[1]?.id || null },
    { company_id: companyId, employee_number: "EMP-103", full_name: "Lombe Zulu", role_type: "crew", phone: "+15550200103", status: "available", assigned_area_id: areas[2]?.id || null },
  ];
  await supabase.from("drivers").upsert(drivers, { onConflict: "company_id,employee_number" });
  const { data: savedDrivers } = await supabase.from("drivers").select("id").eq("company_id", companyId);

  // 3. Seed Waste Categories & Disposal Facilities
  await supabase.from("waste_categories").upsert([
    { company_id: companyId, name: "General Municipal", code: "GEN", is_hazardous: false },
    { company_id: companyId, name: "Recyclables (Plastic/Paper)", code: "REC", is_hazardous: false },
    { company_id: companyId, name: "Organic / Green Waste", code: "ORG", is_hazardous: false },
  ], { onConflict: "company_id,name" });

  await supabase.from("disposal_facilities").upsert([
    { company_id: companyId, name: "Chunga Sanitary Landfill", facility_type: "landfill", location: "Lusaka North", is_active: true },
    { company_id: companyId, name: "GreenCycle Recovery Hub", facility_type: "recycling_center", location: "Industrial Area", is_active: true },
  ], { onConflict: "company_id,name" });

  const [{ data: cats }, { data: facs }] = await Promise.all([
    supabase.from("waste_categories").select("id").eq("company_id", companyId),
    supabase.from("disposal_facilities").select("id").eq("company_id", companyId),
  ]);

  // 4. Seed Sample Schedule, Assignment, Request, Complaint, Disposal, Notification
  const { count: schedCount } = await supabase.from("collection_schedules").select("id", { count: "exact", head: true }).eq("company_id", companyId);
  if ((schedCount || 0) === 0) {
    await supabase.from("collection_schedules").insert(
      (areas || []).map((a, idx) => ({
        company_id: companyId,
        title: `${a.name} Weekly Pickup`,
        area_id: a.id,
        vehicle_id: savedVehicles?.[idx % (savedVehicles?.length || 1)]?.id || null,
        driver_id: savedDrivers?.[idx % (savedDrivers?.length || 1)]?.id || null,
        collection_day: a.collection_day,
        recurrence: "weekly",
        start_time: "07:00",
        estimated_duration_mins: 180,
      }))
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  await supabase.from("collection_assignments").upsert([
    { company_id: companyId, reference_code: "COL-DEMO-001", area_id: firstAreaId, vehicle_id: savedVehicles?.[0]?.id || null, driver_id: savedDrivers?.[0]?.id || null, scheduled_date: today, status: "completed", waste_collected_kg: 2450, notes: "Completed on schedule." },
    { company_id: companyId, reference_code: "COL-DEMO-002", area_id: areas?.[1]?.id || firstAreaId, vehicle_id: savedVehicles?.[1]?.id || null, driver_id: savedDrivers?.[1]?.id || null, scheduled_date: today, status: "in_progress", waste_collected_kg: 0, notes: "Mid-route collection underway." },
  ], { onConflict: "company_id,reference_code" });

  await supabase.from("collection_requests").upsert([
    { company_id: companyId, reference_code: "REQ-DEMO-001", customer_name: "Central Mart Trading", area_id: firstAreaId, address: "104 Acacia Avenue", category: "bulk_waste", priority: "high", requested_date: today, status: "new", notes: "Extra cardboard & packaging pickup requested." },
  ], { onConflict: "company_id,reference_code" });

  await supabase.from("complaints").upsert([
    { company_id: companyId, reference_code: "CMP-DEMO-001", customer_name: "Riverside Residence", category: "missed_collection", priority: "high", description: "Gate was accessible at 08:00 but bin was not collected.", status: "open" },
  ], { onConflict: "company_id,reference_code" });

  if (facs?.[0] && cats?.[0]) {
    await supabase.from("disposal_records").upsert([
      { company_id: companyId, reference_code: "DSP-DEMO-001", facility_id: facs[0].id, waste_category_id: cats[0].id, vehicle_id: savedVehicles?.[0]?.id || null, driver_id: savedDrivers?.[0]?.id || null, quantity_kg: 2450, disposal_method: "landfill", notes: "Weighbridge ticket verified." },
    ], { onConflict: "company_id,reference_code" });
  }

  const { count: notifCount } = await supabase.from("notifications").select("id", { count: "exact", head: true }).eq("company_id", companyId);
  if ((notifCount || 0) === 0) {
    await supabase.from("notifications").insert([
      { company_id: companyId, type: "licence_expiry", title: "Driver Licence Expiring Soon", message: "Mwansa Banda's driving licence expires on 2026-12-30.", link_href: "/drivers" },
      { company_id: companyId, type: "maintenance_due", title: "Vehicle Under Maintenance", message: "EcoSkip 03 (BAD 7742) is currently marked Under Maintenance.", link_href: "/fleet" },
      { company_id: companyId, type: "new_complaint", title: "New High-Priority Complaint", message: "CMP-DEMO-001 logged for missed collection.", link_href: "/complaints" },
    ]);
  }

  console.log(`Enterprise seed complete for ${company.name}!`);
}

run().catch((err) => {
  console.error("Enterprise seed failed:", err.message || err);
  process.exit(1);
});
