import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function PageSpinner() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-xs">
      <div className="w-10 h-10 rounded-full border-4 border-purple-200 dark:border-purple-900 border-t-[#8E44AD] animate-spin" />
      <p className="mt-3 text-xs font-semibold tracking-wide text-[#6B3FA0] dark:text-purple-300">
        Loading...
      </p>
    </div>
  );
}

export function NavigationSpinner() {
  const location = useLocation();
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    const startTimer = setTimeout(() => setNavigating(true), 0);
    const stopTimer = setTimeout(() => setNavigating(false), 250);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(stopTimer);
    };
  }, [location.pathname]);

  if (!navigating) return null;
  return <PageSpinner />;
}
