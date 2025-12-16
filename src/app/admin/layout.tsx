import { auth } from '@/lib/auth/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { SignOutButton } from './sign-out-button';

export default async function AdminLayout({ children }: LayoutProps<'/admin'>) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect('/login');
  }

  if (session.user.role !== 'admin') {
    redirect('/');
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-semibold text-lg">
              Bryllup Admin
            </Link>
            <nav className="flex items-center gap-4">
              <Link href="/admin" className="text-sm text-muted-foreground hover:text-foreground">
                Oversikt
              </Link>
              <Link
                href="/admin/gjesteliste"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Gjesteliste
              </Link>
              <Link
                href="/admin/members"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Medlemmer
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{session.user.name}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="flex-1 container mx-auto py-6 px-4">{children}</main>
    </div>
  );
}
