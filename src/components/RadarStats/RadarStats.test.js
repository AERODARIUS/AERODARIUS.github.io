import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Radar } from "react-chartjs-2";
import RadarStats from "./index";

// jsdom has no canvas drawing context. Browser checks cover the rendered chart.
jest.mock("react-chartjs-2", () => ({ Radar: jest.fn() }));

beforeEach(() => {
  Radar.mockImplementation(({ data, options, updateMode, ...attributes }) => (
    <canvas role="img" {...attributes} />
  ));
});

test("shows the seven roles in chart order with matching labels and scores", () => {
  render(<RadarStats />);

  expect(screen.getByRole("heading", { name: "Roles & Specializations" })).toBeVisible();
  const chart = screen.getByRole("img", { name: "Professional proficiency radar chart" });
  expect(chart).toHaveAccessibleDescription(/Self-assessed professional proficiency on a 0–100 scale/);
  const roleList = screen.getByRole("list", { name: "Roles & Specializations" });
  expect(chart).toHaveAttribute("aria-details", roleList.id);
  const roleButtons = within(roleList).getAllByRole("button");
  const roleNames = [
    "Frontend Engineering",
    "Full-Stack Engineering",
    "Technical & Team Leadership",
    "Salesforce Engineering & Architecture",
    "Agentic AI Engineering",
    "LLM & Applied AI Engineering",
    "Technical Business Analysis",
  ];

  const { data, options } = Radar.mock.lastCall[0];
  expect(data.labels).toEqual([
    ["Frontend"], ["Full-Stack"], ["Tech.", "Lead"], ["Salesforce"],
    ["Agentic AI"], ["LLM &", "Applied", "AI"], ["Business", "Analysis"],
  ]);
  expect(data.datasets[0].data).toEqual([95, 75, 90, 90, 70, 50, 80]);
  expect(roleButtons).toHaveLength(roleNames.length);
  roleButtons.forEach((button, index) => {
    expect(button).toHaveAccessibleName(
      `${roleNames[index]} ${data.datasets[0].data[index]} / 100`,
    );
  });
  expect(options.scales.r).toMatchObject({ min: 0, max: 100 });
  expect(options.plugins.legend.display).toBe(false);
  expect(options.plugins.tooltip.callbacks.title([{ dataIndex: 3 }])).toBe(
    "Salesforce Engineering & Architecture",
  );
  expect(options.plugins.tooltip.callbacks.label({ formattedValue: "90" })).toBe("90 / 100");
});

test("keyboard focus and selection highlight the corresponding chart point", () => {
  render(<RadarStats />);

  userEvent.tab();
  const frontend = screen.getByRole("button", { name: /Frontend Engineering/ });
  expect(frontend).toHaveFocus();
  expect(Radar.mock.lastCall[0].data.datasets[0].pointRadius[0]).toBe(6);

  userEvent.keyboard("{Enter}");
  expect(frontend).toHaveAttribute("aria-pressed", "true");
  userEvent.tab();
  const fullStack = screen.getByRole("button", { name: /Full-Stack Engineering/ });
  expect(fullStack).toHaveFocus();
  expect(Radar.mock.lastCall[0].data.datasets[0].pointRadius[1]).toBe(6);
  userEvent.keyboard(" ");
  expect(frontend).toHaveAttribute("aria-pressed", "false");
  expect(fullStack).toHaveAttribute("aria-pressed", "true");
});

test("starts with Salesforce details collapsed and toggles the seven classifications", () => {
  render(<RadarStats />);

  const summary = screen.getByText("Salesforce specializations");
  const disclosure = screen.getByRole("group");
  expect(disclosure).not.toHaveAttribute("open");
  expect(within(disclosure).getByText("Data Cloud")).not.toBeVisible();

  userEvent.click(summary);
  expect(disclosure).toHaveAttribute("open");
  const specializations = within(disclosure).getAllByRole("listitem");
  const expected = [
    ["Salesforce Platform", "Core expertise"],
    ["Sales Cloud", "Professional experience"],
    ["Service Cloud", "Professional experience"],
    ["Experience Cloud", "Professional experience"],
    ["CRM Analytics", "Professional experience"],
    ["Agentforce", "Applied project experience"],
    ["Data Cloud", "Training & development"],
  ];
  expect(specializations).toHaveLength(expected.length);
  expected.forEach(([name, classification], index) => {
    expect(within(specializations[index]).getByText(name)).toBeVisible();
    expect(within(specializations[index]).getByText(classification)).toBeVisible();
  });

  userEvent.click(summary);
  expect(disclosure).not.toHaveAttribute("open");
});
