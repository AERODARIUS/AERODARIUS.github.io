import { useEffect, useState } from "react";
import { buildProjects, savedProjects } from "./projectData";

const requests = new Map();
const CACHE_MS = 5 * 60 * 1000;

// Share in-flight requests (including React StrictMode remounts) and briefly cache
// public results. Nothing is persisted and no authenticated API is used.
export function loadRepositories(username) {
  const key = username.toLowerCase();
  const cached = requests.get(key);
  if (cached && Date.now() - cached.time < CACHE_MS) return cached.promise;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  const promise = (async () => {
    const repositories = [];
    for (let page = 1; ; page += 1) {
      const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100&page=${page}`, {signal: controller.signal});
      if (!response.ok) {
        const error = new Error("Unable to refresh public repositories");
        error.status = response.status;
        throw error;
      }
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid repository response");
      repositories.push(...data);
      if (data.length < 100) return repositories;
    }
  })().finally(() => clearTimeout(timeout));
  requests.set(key, {time: Date.now(), promise});
  promise.catch(() => { if (requests.get(key)?.promise === promise) requests.delete(key); });
  return promise;
}

export function useProjects(username) {
  const [state, setState] = useState(() => ({username, projects: savedProjects(username), status: "loading"}));
  useEffect(() => {
    let mounted = true;
    setState({username, projects: savedProjects(username), status: "loading"});
    loadRepositories(username).then((repositories) => {
      if (mounted) setState({username, projects: buildProjects(repositories, username.toLowerCase() === "aerodarius" ? undefined : []), status: "ready"});
    }).catch((error) => {
      if (mounted) setState({username, projects: savedProjects(username), status: [403, 429].includes(error.status) ? "limited" : "error"});
    });
    return () => { mounted = false; };
  }, [username]);
  return state.username === username ? state : {projects: savedProjects(username), status: "loading"};
}
