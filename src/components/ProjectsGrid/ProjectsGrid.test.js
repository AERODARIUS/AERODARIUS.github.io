import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProjectsGrid from "./index";
import { ProjectImage } from "./ProjectViews";
import { curatedProjects } from "./projectData";
import { StrictMode } from "react";
import axe from "axe-core";

const repositories = curatedProjects.map((project) => ({name: project.id, html_url: project.source}));
const click = async (element) => act(async () => userEvent.click(element));

beforeAll(() => {
  // jsdom has no native dialog implementation; browser QA verifies modality,
  // Escape, focus containment and restoration without this boundary shim.
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); this.dispatchEvent(new Event("close")); };
});

afterEach(() => jest.restoreAllMocks());

test("renders local stories while loading and keeps them after an API failure", async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error("offline"));
  render(<ProjectsGrid username="AERODARIUS" />);
  expect(screen.getByRole("heading", {name: "Spotheon"})).toBeInTheDocument();
  expect(screen.getByRole("progressbar")).toHaveAccessibleName("Refreshing public repositories");
  expect(await screen.findByText(/GitHub is unavailable/)).toBeInTheDocument();
  expect(screen.getAllByRole("button", {name: /Project details for/})).toHaveLength(12);
});

test("reports rate limits without removing public project stories", async () => {
  global.fetch = jest.fn().mockResolvedValue({ok: false, status: 403});
  render(<ProjectsGrid username="Aerodarius" />);
  expect(await screen.findByText(/request limit was reached/)).toBeInTheDocument();
  expect(screen.getByRole("heading", {name: "AnOtter Game"})).toBeInTheDocument();
});

test("filters the gallery without hiding features, preserves button focus and opens both galleries", async () => {
  global.fetch = jest.fn().mockResolvedValue({ok: true, json: async () => repositories});
  render(<ProjectsGrid username="aerodarius" />);
  await waitFor(() => expect(screen.queryByRole("progressbar")).not.toBeInTheDocument());
  const studies = screen.getByRole("button", {name: "Studies"});
  await click(studies);
  expect(studies).toHaveAttribute("aria-pressed", "true");
  expect(studies).toHaveFocus();
  expect(screen.getByRole("status")).toHaveTextContent("2 projects in Studies");
  expect(screen.getAllByRole("article")).toHaveLength(4);
  expect(screen.getByRole("heading", {name: "Spotheon"})).toBeInTheDocument();
  for (const name of ["Spotheon", "AnOtter Game"]) {
    await click(screen.getByRole("button", {name: `Project details for ${name}`}));
    const dialog = screen.getByRole("dialog", {name});
    expect(within(dialog).getByRole("heading", {name, level: 1})).toHaveFocus();
    expect(within(dialog).getByText(/1 of 2/)).toBeInTheDocument();
    await click(within(dialog).getByRole("button", {name: "Next screenshot"}));
    expect(within(dialog).getByText(/2 of 2/)).toBeInTheDocument();
    await click(within(dialog).getByRole("button", {name: "Previous screenshot"}));
    expect(within(dialog).getByText(/1 of 2/)).toBeInTheDocument();
    act(() => dialog.close());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  }
  expect(studies).toHaveAttribute("aria-pressed", "true");
});

test("single-image details suppress galleries, zero statistics, empty notes and unverified demos", async () => {
  global.fetch = jest.fn().mockResolvedValue({ok: true, json: async () => repositories});
  render(<StrictMode><ProjectsGrid username="AERODARIUS" /></StrictMode>);
  await waitFor(() => expect(screen.queryByRole("progressbar")).not.toBeInTheDocument());
  await click(screen.getByRole("button", {name: "Project details for Task Prioritizer Bot"}));
  const dialog = screen.getByRole("dialog", {name: "Task Prioritizer Bot"});
  expect(within(dialog).queryByRole("button", {name: "Next screenshot"})).not.toBeInTheDocument();
  expect(within(dialog).queryByRole("heading", {name: "Engineering notes"})).not.toBeInTheDocument();
  expect(within(dialog).getAllByRole("link")).toHaveLength(1);
  expect(within(dialog).queryByText("Stars")).not.toBeInTheDocument();
  fireEvent(window, new Event("beforeprint"));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("reserves an image area and displays a usable caption when a preview fails or is missing", () => {
  const {rerender} = render(<ProjectImage name="Example" image={{src: "missing.webp", width: 840, height: 472, alt: "Example diagram"}} />);
  fireEvent.error(screen.getByRole("img"));
  expect(screen.getByText("Preview unavailable")).toBeInTheDocument();
  expect(screen.getByRole("img")).toHaveAccessibleName("Example diagram");
  rerender(<ProjectImage name="New project" />);
  expect(screen.getByRole("img")).toHaveAccessibleName("New project source project");
});

test("renders an empty result for an empty successful public repository response", async () => {
  global.fetch = jest.fn().mockResolvedValue({ok: true, json: async () => []});
  render(<ProjectsGrid username="empty-owner" />);
  expect(await screen.findByText("No projects to show yet.")).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole("progressbar")).not.toBeInTheDocument());
  expect(screen.getByRole("status")).toHaveTextContent("0 projects");
});

test("the collection and project details pass automated semantic accessibility checks", async () => {
  global.fetch = jest.fn().mockResolvedValue({ok: true, json: async () => repositories});
  const {container} = render(<ProjectsGrid username="AERODARIUS" />);
  await waitFor(() => expect(screen.queryByRole("progressbar")).not.toBeInTheDocument());
  // jsdom cannot compute contrast; Lighthouse checks real light-theme colors.
  const options = {rules: {"color-contrast": {enabled: false}}};
  expect((await axe.run(container, options)).violations).toEqual([]);
  await click(screen.getByRole("button", {name: "Project details for Spotheon"}));
  expect((await axe.run(screen.getByRole("dialog"), options)).violations).toEqual([]);
});
