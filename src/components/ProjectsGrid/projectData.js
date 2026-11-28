import curatedProjects from "./projects.json";

export { curatedProjects };
// Explicit opt-outs take precedence over both curated and discovered projects.
export const excludedRepositories = [];

export function safeWebUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

export function buildProjects(repositories, metadata = curatedProjects, excluded = excludedRepositories) {
  const blocked = new Set(excluded.map((name) => String(name).toLowerCase()));
  const byName = new Map(metadata.map((project) => [project.id.toLowerCase(), project]));
  const seen = new Set();
  return repositories.filter((repo) => {
    if (!repo || typeof repo.name !== "string") return false;
    const key = repo.name.toLowerCase();
    const meta = byName.get(key);
    if (repo.private || repo.visibility === "private" || repo.visibility === "internal" || meta?.excluded || blocked.has(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map((repo) => {
    const meta = byName.get(repo.name.toLowerCase()) || {};
    const name = meta.name || repo.name;
    const summary = meta.summary || repo.description?.trim() || `Explore the source and development of ${name}.`;
    const tech = meta.tech || (repo.topics?.length ? repo.topics.slice(0, 4) : [repo.language].filter(Boolean));
    return {
      ...meta,
      id: repo.name,
      repositoryId: repo.id,
      name, summary, tech,
      group: meta.group || "Other",
      category: meta.category || repo.language || "Public repository",
      overview: meta.overview || summary,
      status: meta.status || (repo.archived ? "Archived repository" : "Public repository"),
      source: safeWebUrl(repo.html_url) || safeWebUrl(meta.source),
      // An explicit empty curated destination means there is no verified demo.
      url: safeWebUrl(Object.hasOwn(meta, "url") ? meta.url : repo.homepage),
      link: meta.link || "Project website",
      featured: Boolean(meta.featured),
      priority: meta.priority ?? Number.MAX_SAFE_INTEGER,
      updated: repo.pushed_at,
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
    };
  }).sort((a, b) => Number(b.featured) - Number(a.featured) || a.priority - b.priority ||
    (Date.parse(b.updated) || 0) - (Date.parse(a.updated) || 0) || a.id.localeCompare(b.id));
}

export function savedProjects(username) {
  if (username?.toLowerCase() !== "aerodarius") return [];
  return buildProjects(curatedProjects.map((project) => ({name: project.id, html_url: project.source})));
}

export const filterProjects = (projects, group) => group === "All" ? projects : projects.filter((project) => project.group === group);

export function formatUpdatedDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}
