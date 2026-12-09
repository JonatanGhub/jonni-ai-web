import { GITHUB_USER, GITHUB_ALLOW } from './config';
export type Repo = { name: string; description: string | null; language: string | null; stargazers_count: number; pushed_at: string; html_url: string; topics?: string[]; fork: boolean; archived: boolean };
export const pickRepos = (all: Repo[]) => {
  const ok = all.filter((r) => !r.fork && !r.archived);
  const isMcp = (r: Repo) => /mcp/i.test(r.name) || (r.topics || []).some((t) => /mcp/i.test(t));
  const allowed = ok.filter((r) => GITHUB_ALLOW.includes(r.name) || isMcp(r));
  const rank = (r: Repo) => { const i = GITHUB_ALLOW.indexOf(r.name); return i === -1 ? (isMcp(r) ? 50 : 99) : i; };
  return allowed.sort((a, b) => rank(a) - rank(b) || b.pushed_at.localeCompare(a.pushed_at));
};
/** Build-time snapshot (fallback when the live proxy is unreachable). */
export async function snapshot(): Promise<Repo[]> {
  try {
    const r = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'jonni-ai-build' } });
    if (!r.ok) return [];
    return pickRepos(await r.json());
  } catch { return []; }
}
