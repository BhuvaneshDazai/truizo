import { createClient } from './supabase/server';
import type { User, Admin, AdminRole } from './database.types';

export async function getUser(): Promise<User | null> {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) return null;

  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .single();

  return data;
}

export async function getAdmin(): Promise<Admin | null> {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) return null;

  const { data } = await supabase
    .from('admins')
    .select('*')
    .eq('id', authUser.id)
    .eq('is_active', true)
    .single();

  return data;
}

export async function isAdminUser(): Promise<{ isAdmin: boolean; role?: AdminRole }> {
  const admin = await getAdmin();
  return admin ? { isAdmin: true, role: admin.role } : { isAdmin: false };
}

export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) throw new Error('Unauthorized: Admin access required');
  return admin;
}

export async function requireRole(allowedRoles: AdminRole[]): Promise<Admin> {
  const admin = await requireAdmin();
  if (!allowedRoles.includes(admin.role)) {
    throw new Error('Forbidden: Insufficient permissions');
  }
  return admin;
}
