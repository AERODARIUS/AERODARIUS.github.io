import { loadRepositories } from "./useProjects";

afterEach(() => { jest.restoreAllMocks(); jest.useRealTimers(); });

test("shares concurrent requests and caches public results without repeated fetches", async () => {
  global.fetch = jest.fn().mockResolvedValue({ok: true, json: async () => [{name: "example"}]});
  const first = loadRepositories("cached-owner");
  expect(loadRepositories("CACHED-owner")).toBe(first);
  expect(await first).toEqual([{name: "example"}]);
  expect(await loadRepositories("cached-owner")).toEqual([{name: "example"}]);
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("paginates public discovery and refreshes expired cache entries", async () => {
  const firstPage = Array.from({length: 100}, (_, id) => ({id, name: `project-${id}`}));
  global.fetch = jest.fn().mockResolvedValueOnce({ok: true, json: async () => firstPage})
    .mockResolvedValueOnce({ok: true, json: async () => [{name: "last"}]})
    .mockResolvedValue({ok: true, json: async () => []});
  expect(await loadRepositories("large-owner")).toHaveLength(101);
  expect(fetch.mock.calls[1][0]).toMatch(/page=2$/);
  jest.spyOn(Date, "now").mockReturnValue(Date.now() + 6 * 60 * 1000);
  expect(await loadRepositories("large-owner")).toEqual([]);
  expect(fetch).toHaveBeenCalledTimes(3);
});

test("evicts failed requests so a later visit can retry", async () => {
  global.fetch = jest.fn().mockResolvedValueOnce({ok: false, status: 429})
    .mockResolvedValue({ok: true, json: async () => []});
  await expect(loadRepositories("limited-owner")).rejects.toMatchObject({status: 429});
  expect(await loadRepositories("limited-owner")).toEqual([]);
});

test("rejects malformed API responses and aborts stalled requests", async () => {
  global.fetch = jest.fn().mockResolvedValue({ok: true, json: async () => ({message: "not a list"})});
  await expect(loadRepositories("invalid-owner")).rejects.toThrow("Invalid repository response");
  jest.useFakeTimers();
  global.fetch = jest.fn((url, {signal}) => new Promise((resolve, reject) => signal.addEventListener("abort", () => reject(new Error("aborted")))));
  const stalled = loadRepositories("slow-owner");
  const result = expect(stalled).rejects.toThrow("aborted");
  jest.advanceTimersByTime(12000);
  await result;
});
