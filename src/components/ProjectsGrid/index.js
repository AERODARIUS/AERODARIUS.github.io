import { useState } from "react";
import { ProjectCard, ProjectDetails } from "./ProjectViews";
import { useProjects } from "./useProjects";
import { filterProjects } from "./projectData";
import "./index.scss";

export default function ProjectsGrid({ username }) {
  const { projects, status } = useProjects(username);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const featured = projects.filter((project) => project.featured);
  const collection = projects.filter((project) => !project.featured);
  const availableGroups = new Set(collection.map((project) => project.group));
  const groups = ["All", ...["Applications", "Tools & APIs", "Studies"].filter((group) => availableGroups.delete(group)), ...availableGroups];
  const activeFilter = groups.includes(filter) ? filter : "All";
  const visible = filterProjects(collection, activeFilter);

  return (
    <div className="projects-showcase">
      {featured.length > 0 && (
        <div className="projects-showcase__features">
          {featured.map((project, index) => (
            <ProjectCard key={project.id} project={project} onDetails={setSelected}
              variant={index === 0 ? "lead" : "support"} />
          ))}
        </div>
      )}
      <div className="projects-showcase__collection">
        <h3>More projects</h3>
        <div className="projects-showcase__filters" role="group" aria-label="Filter more projects">
          {groups.map((group) => (
            <button type="button" key={group} aria-pressed={activeFilter === group}
              onClick={() => setFilter(group)}>
              {activeFilter === group && <span aria-hidden="true">✓</span>}{group}<span aria-hidden="true">{filterProjects(collection, group).length}</span>
            </button>
          ))}
        </div>
        <p className="projects-showcase__count" role="status" aria-atomic="true">
          {visible.length} {visible.length === 1 ? "project" : "projects"}
          {activeFilter === "All" ? " in the collection" : ` in ${activeFilter}`}
        </p>
        {visible.length ? (
          // Safari drops list semantics when list-style is none.
          // eslint-disable-next-line jsx-a11y/no-redundant-roles
          <ul className="projects-showcase__grid" role="list">
            {visible.map((project) => (
              <li key={project.id}><ProjectCard project={project} onDetails={setSelected} /></li>
            ))}
          </ul>
        ) : <p className="projects-showcase__empty">No projects to show yet.</p>}
      </div>
      <div className="projects-showcase__sync">
        {status === "loading" && <><progress aria-label="Refreshing public repositories" /> Updating repository information…</>}
        {(status === "error" || status === "limited") && (
          <p role="status">{status === "limited" ? "GitHub’s request limit was reached." : "GitHub is unavailable right now."} Saved project stories are still available.</p>
        )}
      </div>
      {selected && <ProjectDetails key={selected.id} project={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
