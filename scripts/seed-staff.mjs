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
const DEMO_PASSWORD = "Password123!";

const DEMO_STAFF = [
  {
    full_name: "Amina Admin",
    email: "admin@greenroute.test",
    role: "admin",
  },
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

async function run() {
  const { data: existingCompany, error: companyLookupError } = await supabase
    .from("companies")
    .select("id, name")
    .eq("name", DEMO_COMPANY_NAME)
    .maybeSingle();

  if (companyLookupError) {
    throw companyLookupError;
  }

  let companyId = existingCompany?.id;

  if (!companyId) {
    const { data: createdCompany, error: companyInsertError } = await supabase
      .from("companies")
      .insert({ name: DEMO_COMPANY_NAME, currency: "USD" })
      .select("id")
      .single();

    if (companyInsertError) {
      throw companyInsertError;
    }
    companyId = createdCompany.id;
    console.log(`Created synthetic company: ${DEMO_COMPANY_NAME}`);
  } else {
    console.log(`Using existing synthetic company: ${DEMO_COMPANY_NAME}`);
  }

  for (const staff of DEMO_STAFF) {
    const { error } = await supabase.from("users").upsert(
      {
        company_id: companyId,
        full_name: staff.full_name,
        email: staff.email,
        password_hash: hashPassword(DEMO_PASSWORD),
        role: staff.role,
        is_active: true,
      },
      { onConflict: "email" }
    );

    if (error) {
      throw error;
    }
    console.log(`Upserted ${staff.role} user: ${staff.email}`);
  }

  console.log("\nDone! You can now sign in with password: Password123!");
}

run().catch((err) => {
  console.error("Failed to seed staff:", err.message || err);
  process.exit(1);
});
