import { buildProjects, curatedProjects, excludedRepositories, filterProjects, formatUpdatedDate, safeWebUrl, savedProjects } from "./projectData";

const repo = (name, overrides = {}) => ({id: name, name, html_url: `https://github.com/AERODARIUS/${name}`, ...overrides});

test("merges reviewed stories with current repository metadata and preserves editorial order", () => {
  const projects = buildProjects([
    repo("erp-rpg", {pushed_at: "2026-11-27"}),
    repo("anotter-demo", {homepage: "https://unverified.example", stargazers_count: 2}),
    repo("mystickymap", {description: "old description", pushed_at: "2020-01-01"}),
    repo("erp-rpg-api"),
  ]);
  expect(projects.map(({id}) => id)).toEqual(["mystickymap", "anotter-demo", "erp-rpg-api", "erp-rpg"]);
  expect(projects[0]).toMatchObject({name: "Spotheon", summary: curatedProjects[0].summary, featured: true, repositoryId: "mystickymap"});
  expect(projects[1]).toMatchObject({url: "", stars: 2});
});

test("excludes private, internal, opted-out and duplicate repositories case insensitively", () => {
  const projects = buildProjects([repo("secret", {private: true}), repo("internal", {visibility: "internal"}), repo("private", {visibility: "private"}), repo("hidden"), repo("excluded"), repo("public"), repo("PUBLIC"), null, {}], [{id: "hidden", excluded: true}], ["EXCLUDED"]);
  expect(projects.map(({id}) => id)).toEqual(["public"]);
  expect(excludedRepositories).toEqual([]);
});

test("new projects work without curation, descriptions, images, demos or dates", () => {
  const [project] = buildProjects([repo("new-project", {homepage: "javascript:alert(1)"})]);
  expect(project).toMatchObject({name: "new-project", group: "Other", category: "Public repository", url: "", tech: [], featured: false});
  expect(project.summary).toMatch(/Explore the source/);
  expect(project.cover).toBeUndefined();
  expect(formatUpdatedDate(undefined)).toBe("");
  expect(formatUpdatedDate("nonsense")).toBe("");
  expect(formatUpdatedDate("2026-11-27T12:00:00Z")).toMatch(/2026/);
});

test("uses GitHub descriptions, topics or language and updated ordering as defaults", () => {
  const projects = buildProjects([repo("old", {description: "Public tool", language: "Ruby", pushed_at: "2020-01-01", archived: true}), repo("new", {topics: ["api", "node"], pushed_at: "2026-01-01", homepage: "https://example.com"})]);
  expect(projects[0]).toMatchObject({id: "new", tech: ["api", "node"], url: "https://example.com/"});
  expect(projects[1]).toMatchObject({summary: "Public tool", tech: ["Ruby"], status: "Archived repository"});
});

test("saved public stories are owner-specific and gallery filters have the reviewed counts", () => {
  const saved = savedProjects("AERODARIUS");
  const collection = saved.filter((project) => !project.featured);
  expect(saved).toHaveLength(12);
  expect(savedProjects("someone-else")).toEqual([]);
  expect(filterProjects(collection, "All")).toHaveLength(10);
  expect(filterProjects(collection, "Applications")).toHaveLength(3);
  expect(filterProjects(collection, "Tools & APIs")).toHaveLength(5);
  expect(filterProjects(collection, "Studies")).toHaveLength(2);
  expect(filterProjects(collection, "Unknown")).toEqual([]);
});

test("validates external destinations without publishing unsafe or credential-bearing URLs", () => {
  [undefined, "", "javascript:alert(1)", "data:text/html,hello", "https://user:password@example.com", "/relative"].forEach((url) => expect(safeWebUrl(url)).toBe(""));
  expect(safeWebUrl(" https://example.com/app ")).toBe("https://example.com/app");
});
