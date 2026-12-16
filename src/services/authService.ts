import { verifyPassword } from "@/lib/auth/password";
import type { UserRole } from "@/lib/auth/roles";
import { findUserByEmail } from "@/repositories/userRepository";

export interface AuthenticatedStaffUser {
  id: string;
  companyId: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export async function authenticateStaff(
  email: string,
  password: string
): Promise<AuthenticatedStaffUser | null> {
  if (!email.trim() || !password) {
    return null;
  }

  const user = await findUserByEmail(email);
  if (!user || !user.is_active) {
    return null;
  }

  const isPasswordValid = verifyPassword(password, user.password_hash);
  if (!isPasswordValid) {
    return null;
  }

  return {
    id: user.id,
    companyId: user.company_id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
  };
}
