import { useEffect, useState } from "react";
import { Radar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  Filler,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
} from "chart.js";
import roles from "./roles";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip);

const chartThemePalette = {
  light: {
    fill: "rgba(17, 76, 95, 0.16)",
    border: "#114c5f",
    point: "#0f766e",
    text: "#16202b",
    muted: "#5a6774",
    grid: "rgba(22, 32, 43, 0.12)",
  },
  dark: {
    fill: "rgba(107, 216, 194, 0.16)",
    border: "#6bd8c2",
    point: "#9ae6da",
    text: "#e7eef6",
    muted: "#a7b6c6",
    grid: "rgba(216, 230, 242, 0.16)",
  },
};

const motionQuery = "(prefers-reduced-motion: no-preference)";
const maxScore = 100;
const chartFont = '"IBM Plex Mono", monospace';
const chartLabels = roles.map(({ chartLabel }) => chartLabel.split("\n"));
const chartScores = roles.map(({ score }) => score);
const roleButtonId = (id) => `expertise-role-${id}`;

function useChartMotion() {
  const [motionAllowed, setMotionAllowed] = useState(
    () => window.matchMedia?.(motionQuery)?.matches ?? false,
  );

  useEffect(() => {
    const query = window.matchMedia?.(motionQuery);
    const updatePreference = (event) => setMotionAllowed(event.matches);
    query?.addEventListener("change", updatePreference);
    return () => query?.removeEventListener("change", updatePreference);
  }, []);

  return motionAllowed;
}

const RadarChart = ({ theme = "light" }) => {
  const [hoveredRole, setHoveredRole] = useState(null);
  const [focusedRole, setFocusedRole] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const activeRole = hoveredRole ?? focusedRole ?? selectedRole;
  const motionAllowed = useChartMotion();
  const palette = chartThemePalette[theme] || chartThemePalette.light;

  const selectChartPoint = (_, [point]) => {
    if (!point) return;

    const { id } = roles[point.index];
    const button = document.getElementById(roleButtonId(id));
    setHoveredRole(null);
    setSelectedRole(id);
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: "nearest" });
  };

  const data = {
    labels: chartLabels,
    datasets: [
      {
        label: "Professional Proficiency",
        data: chartScores,
        backgroundColor: palette.fill,
        borderColor: palette.border,
        borderWidth: 2,
        pointRadius: roles.map(({ id }) => (id === activeRole ? 6 : 3)),
        pointHoverRadius: 6,
        pointHitRadius: 10,
        pointBackgroundColor: palette.point,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: motionAllowed ? undefined : false,
    onHover: (event, [point]) => {
      setHoveredRole(point ? roles[point.index].id : null);
      event.native.target.style.cursor = point ? "pointer" : "";
    },
    onClick: selectChartPoint,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          title: ([item]) => roles[item.dataIndex].name,
          label: ({ formattedValue }) => `${formattedValue} / ${maxScore}`,
        },
      },
    },
    scales: {
      r: {
        min: 0,
        max: maxScore,
        angleLines: { color: palette.grid },
        grid: { color: palette.grid },
        pointLabels: {
          color: palette.text,
          font: { family: chartFont, size: 12 },
        },
        ticks: {
          stepSize: 25,
          color: palette.muted,
          backdropColor: "transparent",
          font: { family: chartFont, size: 10 },
        },
      },
    },
  };

  return (
    <div className="expertise">
      <figure className="expertise__figure">
        <div className="radar-stats" onMouseLeave={() => setHoveredRole(null)}>
          <Radar
            data={data}
            options={options}
            updateMode="none"
            aria-label="Professional proficiency radar chart"
            aria-describedby="expertise-scoring"
            aria-details="expertise-roles"
          />
        </div>
        <figcaption id="expertise-scoring">
          Self-assessed professional proficiency on a 0–{maxScore} scale.
          Scores are listed with each role below.
        </figcaption>
      </figure>

      <h3 className="expertise__subheading" id="expertise-subheading">
        Roles &amp; Specializations
      </h3>
      {/* Keep list semantics in Safari when CSS removes the markers. */}
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
      <ul className="expertise-roles" id="expertise-roles" aria-labelledby="expertise-subheading" role="list">
        {roles.map(({ id, name, chartLabel, score, description, specializations }) => (
          <li key={id} className="expertise-role" data-active={activeRole === id}>
            <h4>
              <button
                type="button"
                className="expertise-role__button"
                id={roleButtonId(id)}
                aria-pressed={selectedRole === id}
                onFocus={() => setFocusedRole(id)}
                onBlur={() => setFocusedRole(null)}
                onClick={() => setSelectedRole((current) => (current === id ? null : id))}
              >
                <span>{name}</span>
                <span className="expertise-role__score">{score} / {maxScore}</span>
              </button>
            </h4>
            <p>{description}</p>
            {specializations?.length > 0 && (
              <details className="expertise-specializations">
                <summary>{chartLabel.replaceAll("\n", " ")} specializations</summary>
                {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
                <ul role="list">
                  {specializations.map((specialization) => (
                    <li key={specialization.name}>
                      <strong>{specialization.name}</strong>
                      <span>{specialization.classification}</span>
                      <p>{specialization.description}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RadarChart;
