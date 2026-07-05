import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/auth';
import { AdminSidebar } from '@/components/admin/sidebar';
import { headers } from 'next/headers';
export default async function AdminLayout({ children }: { children: React.ReactNode }) {

  const pathname = (await headers()).get('x-next-url') || '';

  if (pathname === '/admin/login') {

  return <>{children}</>;
}
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');

  return (
    <div className="flex min-h-screen bg-secondary/30">
       <AdminSidebar admin={admin} />
      <main className="flex-1 overflow-x-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}