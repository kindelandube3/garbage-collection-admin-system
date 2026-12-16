import { STRINGS } from "@/lib/strings";

export interface HealthStatus {
  status: "ok";
  appName: string;
  environment: string;
  timestamp: string;
}

export function getHealthStatus(): HealthStatus {
  return {
    status: "ok",
    appName: process.env.NEXT_PUBLIC_APP_NAME || STRINGS.app.defaultName,
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  };
}
