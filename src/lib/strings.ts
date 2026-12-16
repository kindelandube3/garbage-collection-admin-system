import { BRAND_CONFIG } from "@/lib/theme";

export const STRINGS = {
  app: {
    defaultName: BRAND_CONFIG.name,
    adminTitle: BRAND_CONFIG.adminTitle,
    tagline: BRAND_CONFIG.tagline,
    subtitle:
      "Internal operations platform for managing municipal collection areas, customer accounts, monthly billing, recorded payments, and WhatsApp service notices.",
    phaseBadge: "EcoCollect Operations Platform",
    goToLoginButton: "Staff Sign In",
    goToDashboardButton: "Open Workspace",
    brandPreviewButton: "Brand System",
  },
  landing: {
    heroEyebrow: "Municipal Waste Operations & Billing",
    heroHeadline: "Smarter Waste Management. Cleaner Communities.",
    heroDescription:
      "A unified command center for EcoCollect staff to coordinate collection areas, track monthly household and business billing, record payments, and keep residents informed via WhatsApp.",
    pillarsTitle: "Built for Operations, Finance & Administration",
    pillarsSubtitle:
      "Role-based workspaces designed to keep field schedules, customer accounts, and revenue collections aligned.",
    pillars: [
      {
        title: "Area & Route Oversight",
        description:
          "Group households and businesses by collection area with clear weekly pickup schedules and inactive account tracking.",
      },
      {
        title: "Monthly Billing & Payments",
        description:
          "Run monthly billing across active accounts, record cash, mobile money, or bank payments, and monitor exact balances.",
      },
      {
        title: "WhatsApp Service Notices",
        description:
          "Deliver approved notifications for ready bills, 5-day due reminders, upcoming pickups, and missed collection updates.",
      },
      {
        title: "Role-Based Staff Control",
        description:
          "Dedicated permissions for Admin, Finance, and Operations teams with server-enforced API security.",
      },
    ],
    footerNotice:
      "Internal staff administration system · Synthetic development data active.",
  },
  healthCard: {
    title: "System API Health",
    description:
      "Live check against the Next.js backend route (/api/health) confirming server connectivity.",
    loading: "Checking backend API status...",
    errorPrefix: "Could not reach backend API:",
    statusLabel: "API Status",
    environmentLabel: "Environment",
    timestampLabel: "Server Timestamp",
    refreshButton: "Re-check",
  },
  auth: {
    loginTitle: "Staff Sign In",
    loginSubtitle:
      "Enter your EcoCollect staff credentials. Available workspaces adapt automatically to your assigned role.",
    loginVisualBadge: "Internal Staff Portal",
    loginVisualHeading: "Cleaner Cities. Smarter Collections.",
    loginVisualBody:
      "Secure access to collection areas, customer ledgers, payment recording, and scheduled WhatsApp notices.",
    emailLabel: "Work Email",
    emailPlaceholder: "admin@greenroute.test",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    showPasswordLabel: "Show password",
    hidePasswordLabel: "Hide password",
    submitButton: "Sign In to EcoCollect",
    submittingButton: "Signing in...",
    signOutButton: "Sign Out",
    signingOutButton: "Signing out...",
    loadingNav: "Loading staff session...",
    missingCredentials: "Please enter both your work email and password.",
    invalidCredentials: "Invalid email or password, or account is inactive.",
    unauthenticated: "Authentication required.",
    serverError: "Unexpected server error while signing in.",
    unauthorizedTitle: "Access Restricted",
    unauthorizedBody:
      "Your current staff role does not have permission to view that workspace.",
    backToDashboard: "Return to Dashboard",
    backToHome: "Back to Home",
  },
  shell: {
    searchPlaceholder: "Search (coming in Phase 1)...",
    notificationsTooltip: "Notifications module coming in Phase 2",
    collapseSidebar: "Collapse sidebar",
    expandSidebar: "Expand sidebar",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
    environmentBanner: "Together for Cleaner Communities",
    workspaceSectionLabel: "Workspaces",
    designSystemLink: "Brand Preview",
  },
  nav: {
    dashboard: "Dashboard",
    customers: "Customers",
    areas: "Areas & Routes",
    plans: "Plans & Rates",
    bills: "Bills & Payments",
    finance: "Finance Reports",
    operations: "Operations Hub",
    messages: "WhatsApp",
    admin: "Admin & Staff",
  },
  roles: {
    admin: "Admin",
    finance: "Finance",
    operations: "Operations",
  },
  rolePages: {
    dashboard: {
      title: "Operations Dashboard",
      description:
        "Shared overview visible to Admin, Finance, and Operations staff. Live customer counts, billed totals, and collection metrics will connect in Phase 1 (B10).",
    },
    finance: {
      title: "Finance & Billing Workspace",
      description:
        "Restricted to Admin and Finance roles. Monthly bill runs, recorded payments, customer statements, and overdue exports will live here in Phase 1.",
    },
    operations: {
      title: "Operations & Areas Workspace",
      description:
        "Restricted to Admin and Operations roles. Collection areas, customer routes, CSV imports, and pickup notifications will live here in Phases 1 & 2.",
    },
    admin: {
      title: "Admin & Staff Governance",
      description:
        "Restricted to Admin role only. Staff access management, company configuration, and audit trail logs will live here.",
    },
  },
  brandPreview: {
    title: "EcoCollect Design System & Brand Preview",
    subtitle:
      "Live visual approval environment for Task S6. All numbers, customer rows, and billing metrics shown below are synthetic visual examples — not live company records.",
    syntheticBadge: "Synthetic Visual Example · Task S6",
  },
} as const;
