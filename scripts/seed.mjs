import { randomBytes, scryptSync } from "crypto";
import { existsSync } from "fs";
import { createClient } from "@supabase/supabase-js";

// Load local environment variables from .env.local if present (Node 20.12+ / 24)
if (existsSync(".env.local") && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(".env.local");
}

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function hashPassword(plainPassword) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(plainPassword, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

const DEMO_COMPANY_NAME = "GreenRoute Waste Services (Demo)";
const DEMO_STAFF_PASSWORD = "Password123!";

const DEMO_STAFF = [
  { full_name: "Amina Admin", email: "admin@greenroute.test", role: "admin" },
  {
    full_name: "Farai Finance",
    email: "finance@greenroute.test",
    role: "finance",
  },
  {
    full_name: "Owen Operations",
    email: "ops@greenroute.test",
    role: "operations",
  },
];

const DEMO_AREAS = [
  { name: "Northside Estates", collection_day: "Monday" },
  { name: "Central Market", collection_day: "Wednesday" },
  { name: "Riverside Heights", collection_day: "Friday" },
];

const DEMO_PLANS = [
  { name: "Household", monthly_rate: 15.0 },
  { name: "Business", monthly_rate: 45.0 },
];

const FIRST_NAMES = [
  "Tendai",
  "Rudo",
  "Tatenda",
  "Chipo",
  "Kudakwashe",
  "Nyasha",
  "Farai",
  "Rumbidzai",
  "Tinashe",
  "Panashe",
  "Munashe",
  "Tariro",
  "Blessing",
  "Grace",
  "Samuel",
  "Mercy",
  "Daniel",
  "Esther",
  "Peter",
  "Faith",
  "Joseph",
  "Hope",
  "David",
  "Joy",
  "Brian",
];

const LAST_NAMES = [
  "Moyo",
  "Ncube",
  "Sibanda",
  "Dube",
  "Ndlovu",
  "Mpofu",
  "Khumalo",
  "Mutasa",
  "Chikwanda",
  "Gumbo",
];

const STREET_NAMES = [
  "Acacia Avenue",
  "Baobab Close",
  "Jacaranda Drive",
  "Msasa Road",
  "Riverview Lane",
  "Market Street",
];

function buildSyntheticCustomers(companyId, areaIds, planIds) {
  const customers = [];

  for (let i = 1; i <= 50; i += 1) {
    const first = FIRST_NAMES[(i - 1) % FIRST_NAMES.length];
    const last = LAST_NAMES[Math.floor((i - 1) / 5) % LAST_NAMES.length];
    const isBusiness = i % 4 === 0;
    const areaId = areaIds[(i - 1) % areaIds.length];
    const planId = isBusiness ? planIds.Business : planIds.Household;
    const street = STREET_NAMES[(i - 1) % STREET_NAMES.length];
    const houseNumber = 100 + i;

    const fullName = isBusiness
      ? `${last} & ${first} Trading (Demo #${i})`
      : `${first} ${last}`;

    // Reserved fictional 555-01xx test range — never a real customer's number
    const whatsappNumber = `+1555010${String(i).padStart(4, "0")}`;

    customers.push({
      company_id: companyId,
      area_id: areaId,
      plan_id: planId,
      full_name: fullName,
      whatsapp_number: whatsappNumber,
      address: `${houseNumber} ${street}`,
      is_active: i <= 47, // 47 active, 3 inactive for filter testing
      whatsapp_opt_out: i === 45 || i === 46, // 2 opted-out for W10 testing
    });
  }

  return customers;
}

async function run() {
  // 1. Ensure fake company exists
  const { data: existingCompany, error: companyLookupError } = await supabase
    .from("companies")
    .select("id, name")
    .eq("name", DEMO_COMPANY_NAME)
    .maybeSingle();

  if (companyLookupError) throw companyLookupError;

  let companyId = existingCompany?.id;
  if (!companyId) {
    const { data: created, error } = await supabase
      .from("companies")
      .insert({ name: DEMO_COMPANY_NAME, currency: "USD" })
      .select("id")
      .single();
    if (error) throw error;
    companyId = created.id;
  }

  // 2. Upsert 3 synthetic staff users
  for (const staff of DEMO_STAFF) {
    const { error } = await supabase.from("users").upsert(
      {
        company_id: companyId,
        full_name: staff.full_name,
        email: staff.email,
        password_hash: hashPassword(DEMO_STAFF_PASSWORD),
        role: staff.role,
        is_active: true,
      },
      { onConflict: "email" }
    );
    if (error) throw error;
  }

  // 3. Upsert 3 synthetic areas
  const areaIds = [];
  for (const area of DEMO_AREAS) {
    const { data, error } = await supabase
      .from("areas")
      .upsert(
        {
          company_id: companyId,
          name: area.name,
          collection_day: area.collection_day,
        },
        { onConflict: "company_id,name" }
      )
      .select("id")
      .single();
    if (error) throw error;
    areaIds.push(data.id);
  }

  // 4. Upsert 2 synthetic plans
  const planIds = {};
  for (const plan of DEMO_PLANS) {
    const { data, error } = await supabase
      .from("plans")
      .upsert(
        {
          company_id: companyId,
          name: plan.name,
          monthly_rate: plan.monthly_rate,
          is_active: true,
        },
        { onConflict: "company_id,name" }
      )
      .select("id, name")
      .single();
    if (error) throw error;
    planIds[data.name] = data.id;
  }

  // 5. Insert only missing synthetic customers (idempotent by whatsapp_number)
  const syntheticCustomers = buildSyntheticCustomers(
    companyId,
    areaIds,
    planIds
  );

  const { data: existingCustomers, error: existingCustomersError } =
    await supabase
      .from("customers")
      .select("whatsapp_number")
      .eq("company_id", companyId);

  if (existingCustomersError) throw existingCustomersError;

  const existingNumbers = new Set(
    (existingCustomers || []).map((c) => c.whatsapp_number)
  );

  const customersToInsert = syntheticCustomers.filter(
    (c) => !existingNumbers.has(c.whatsapp_number)
  );

  if (customersToInsert.length > 0) {
    const { error: insertCustomersError } = await supabase
      .from("customers")
      .insert(customersToInsert);
    if (insertCustomersError) throw insertCustomersError;
  }

  // 6. Print final counts from Supabase
  const [areasCount, plansCount, usersCount, customersCount] =
    await Promise.all([
      supabase
        .from("areas")
        .select("id", { count: "exact", head: true })
        .eq("company_id", companyId),
      supabase
        .from("plans")
        .select("id", { count: "exact", head: true })
        .eq("company_id", companyId),
      supabase
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("company_id", companyId),
      supabase
        .from("customers")
        .select("id", { count: "exact", head: true })
        .eq("company_id", companyId),
    ]);

  console.log(`Seed complete for: ${DEMO_COMPANY_NAME}`);
  console.log(`- Areas: ${areasCount.count}`);
  console.log(`- Plans: ${plansCount.count}`);
  console.log(`- Staff users: ${usersCount.count}`);
  console.log(
    `- Customers: ${customersCount.count} (${customersToInsert.length} newly inserted)`
  );
}

run().catch((err) => {
  console.error("Seed failed:", err.message || err);
  process.exit(1);
});
