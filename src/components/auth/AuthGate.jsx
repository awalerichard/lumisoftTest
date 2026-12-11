'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../contexts';

function FullPageSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" aria-label="Loading" />
        <p className="text-sm text-slate-300">Checking your session…</p>
      </div>
    </div>
  );
}

export function AuthGate({ redirectPath = '/login', children, loadingFallback }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const redirectTo = pathname && pathname !== '/' ? `?redirectTo=${encodeURIComponent(pathname)}` : '';
      router.replace(`${redirectPath}${redirectTo}`);
    }
  }, [loading, user, router, redirectPath, pathname]);

  if (loading) {
    return loadingFallback || <FullPageSpinner />;
  }

  if (!user) {
    return null;
  }

  return children;
}

export default AuthGate;
