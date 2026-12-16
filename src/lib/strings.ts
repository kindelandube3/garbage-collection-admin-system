export const STRINGS = {
  app: {
    defaultName: "Garbage Collection Admin System",
    subtitle:
      "Admin-only web platform for tracking customers, monthly billing, payments, and WhatsApp notifications.",
    phaseBadge: "Phase 0 · Staff Login & Roles (S4)",
    goToLoginButton: "Staff Sign In",
    goToDashboardButton: "Open Dashboard",
  },
  healthCard: {
    title: "API Connection Check",
    description:
      "This card calls the Next.js backend route (/api/health) to confirm front-end and back-end wiring.",
    loading: "Checking backend API status...",
    errorPrefix: "Could not reach backend API:",
    statusLabel: "Status",
    environmentLabel: "Environment",
    timestampLabel: "Server Time",
    refreshButton: "Re-check API",
  },
  architecture: {
    title: "Project Layers",
    items: [
      {
        name: "Pages & API Routes (src/app)",
        detail: "UI pages and backend /api endpoints.",
      },
      {
        name: "UI Components (src/components)",
        detail: "Reusable screen building blocks.",
      },
      {
        name: "Business Logic (src/services)",
        detail: "Core rules kept separate from HTTP and UI.",
      },
      {
        name: "Data Access (src/repositories)",
        detail: "Database queries behind API routes.",
      },
    ],
  },
  auth: {
    loginTitle: "Staff Sign In",
    loginSubtitle:
      "Sign in with your company staff account. Pages shown depend on your assigned role.",
    emailLabel: "Work Email",
    emailPlaceholder: "admin@greenroute.test",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    submitButton: "Sign In",
    submittingButton: "Signing in...",
    signOutButton: "Sign Out",
    signingOutButton: "Signing out...",
    loadingNav: "Loading staff session...",
    missingCredentials: "Please enter both your email and password.",
    invalidCredentials: "Invalid email or password, or account is inactive.",
    unauthenticated: "Authentication required.",
    serverError: "Unexpected server error while signing in.",
    unauthorizedTitle: "Access Restricted",
    unauthorizedBody:
      "Your current staff role does not have permission to view that page.",
    backToDashboard: "Back to Dashboard",
  },
  nav: {
    dashboard: "Dashboard",
    finance: "Finance & Billing",
    operations: "Operations & Areas",
    admin: "Admin & Staff",
  },
  roles: {
    admin: "Admin",
    finance: "Finance",
    operations: "Operations",
  },
  rolePages: {
    dashboard: {
      title: "Staff Dashboard",
      description:
        "Visible to all signed-in staff roles (Admin, Finance, Operations). Summary metrics will be connected in Phase 1 (B10).",
    },
    finance: {
      title: "Finance & Billing Workspace",
      description:
        "Restricted to Admin and Finance roles. Monthly bills, recorded payments, and overdue balances will live here in Phase 1.",
    },
    operations: {
      title: "Operations & Areas Workspace",
      description:
        "Restricted to Admin and Operations roles. Collection areas, customer routes, and pickup notices will live here in Phases 1 & 2.",
    },
    admin: {
      title: "Admin & Staff Management",
      description:
        "Restricted to Admin role only. Staff accounts, company settings, and audit trail controls will live here.",
    },
  },
} as const;
