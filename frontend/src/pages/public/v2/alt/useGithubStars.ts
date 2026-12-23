import { useEffect, useState } from 'react';

const KEY = 'gh-stars:';

const cached = (repo: string): number | null => {
  const v = sessionStorage.getItem(KEY + repo);
  return v === null ? null : Number(v);
};

/**
 * Live star count for "owner/repo", read straight from GitHub's public API and cached for the
 * session. Unauthenticated calls are limited per visitor IP, which a portfolio never gets near;
 * any failure just hides the count.
 */
export function useGithubStars(repo: string | null): number | null {
  // Keyed by repo: the sheet component is reused when navigating between projects, so a
  // count must never carry over from the previous one.
  const [fetched, setFetched] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!repo || cached(repo) !== null) return;
    const ctrl = new AbortController();
    fetch(`https://api.github.com/repos/${repo}`, {
      signal: ctrl.signal,
      headers: { accept: 'application/vnd.github+json' },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { stargazers_count?: number } | null) => {
        if (typeof data?.stargazers_count !== 'number') return;
        sessionStorage.setItem(KEY + repo, String(data.stargazers_count));
        setFetched((f) => ({ ...f, [repo]: data.stargazers_count as number }));
      })
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [repo]);

  if (!repo) return null;
  const n = fetched[repo] ?? cached(repo);
  // "★ 0" reads as a negative; show the count only once there is one.
  return n && n > 0 ? n : null;
}
