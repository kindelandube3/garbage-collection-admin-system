export const STRINGS = {
  app: {
    defaultName: "Garbage Collection Admin System",
    subtitle:
      "Admin-only web platform for tracking customers, monthly billing, payments, and WhatsApp notifications.",
    phaseBadge: "Phase 0 · Project Scaffold (S2)",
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
        detail: "Database queries behind API routes (added in S3).",
      },
    ],
  },
} as const;
