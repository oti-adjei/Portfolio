import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";

const TOKEN_STORAGE_KEY = "admin_jwt_token"; // same key AdminAuthProvider writes

/** True when this browser holds an unexpired admin token. */
function hasAdminSession(): boolean {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return false;
  try {
    const part = token.split(".")[1] ?? "";
    const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: number };
    return typeof payload.exp === "number" && payload.exp > Date.now() / 1000;
  } catch {
    return false;
  }
}

/**
 * Keeps the archived V1 site out of casual reach: it opens only for a browser signed in to
 * /admin. This is a curtain, not security — the V1 code still ships in the public bundle and
 * the content comes from the public API — so never put anything private behind it.
 */
export default function V1Gate({ children }: { children: ReactNode }) {
  const allowed = hasAdminSession();

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  if (allowed) return <>{children}</>;

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center px-6">
      <div className="max-w-sm text-center">
        <p className="text-[12px] uppercase tracking-widest text-gray-400">Archive</p>
        <h1 className="mt-3 text-3xl font-medium text-ink">This version is private</h1>
        <p className="mt-3 text-[15px] text-gray-500">The earlier design of this site is kept for reference only.</p>
        <div className="mt-8 flex justify-center gap-3 text-[14px]">
          <Link to="/" className="px-5 py-2.5 rounded-full bg-ink text-white">Go to the current site</Link>
          {/* A real page load: App.tsx picks the admin app from the URL at startup. */}
          <a href="/admin" className="px-5 py-2.5 rounded-full ring-1 ring-gray-300 text-gray-700">Sign in</a>
        </div>
      </div>
    </main>
  );
}
