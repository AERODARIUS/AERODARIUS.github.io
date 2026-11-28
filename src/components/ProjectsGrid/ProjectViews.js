import { useEffect, useRef, useState } from "react";
import { formatUpdatedDate } from "./projectData";

export function ProjectImage({ image, name, eager = false }) {
  const [failed, setFailed] = useState(false);
  const src = image?.src;
  useEffect(() => setFailed(false), [src]);
  return (
    <div className="projects-showcase__image">
      {src && !failed ? (
        <img src={`${process.env.PUBLIC_URL || ""}/${src.replace(/^\//, "")}`}
          width={image.width} height={image.height} alt={image.alt}
          loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} />
      ) : (
        <div className="projects-showcase__placeholder" role="img" aria-label={image?.alt || `${name} source project`}>
          <span aria-hidden="true">&lt;/&gt;</span><strong>{name}</strong>
          <span>{failed ? "Preview unavailable" : "Code in public"}</span>
        </div>
      )}
    </div>
  );
}

function ProjectTags({ project }) {
  return project.tech?.length > 0 && (
    // Safari drops list semantics when list-style is none.
    // eslint-disable-next-line jsx-a11y/no-redundant-roles
    <ul className="projects-showcase__tags" role="list" aria-label={`${project.name} technologies`}>
      {project.tech.map((tech) => <li key={tech}>{tech}</li>)}
    </ul>
  );
}

function ProjectLinks({ project, children }) {
  return <div className="projects-showcase__actions">
    {children}
    {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`${project.link} — ${project.name}`}>{project.link}</a>}
    {project.source && <a href={project.source} target="_blank" rel="noopener noreferrer" aria-label={`Source for ${project.name}`}>Source</a>}
  </div>;
}

export function ProjectCard({ project, onDetails, variant = "card" }) {
  const Heading = variant === "card" ? "h4" : "h3";
  return <article className={`projects-showcase__project projects-showcase__project--${variant}`}>
    <ProjectImage image={project.cover} name={project.name} />
    <div className="projects-showcase__copy">
      <p className="projects-showcase__category">{project.featured && "Featured · "}{project.category}</p>
      <Heading>{project.name}</Heading>
      <p className="projects-showcase__summary">{project.summary}</p>
      <ProjectTags project={project} />
      <ProjectLinks project={project}>
        <button className={project.featured ? "projects-showcase__primary" : ""} type="button"
          aria-label={`Project details for ${project.name}`} onClick={() => onDetails(project)}>Project details</button>
      </ProjectLinks>
    </div>
  </article>;
}

function ScreenshotGallery({ project }) {
  const images = [project.cover, ...(project.screenshots || [])].filter(Boolean);
  const [index, setIndex] = useState(0);
  const image = images[index];
  return <figure className="projects-showcase__gallery">
    <ProjectImage key={image?.src || project.id} image={image} name={project.name} eager />
    <figcaption aria-live="polite" aria-atomic="true">
      {images.length > 1 && <span>{index + 1} of {images.length} · </span>}
      {image?.caption || `${project.name} · public source project`}
    </figcaption>
    {images.length > 1 && <div className="projects-showcase__gallery-controls">
      <button type="button" onClick={() => setIndex((index + images.length - 1) % images.length)} aria-label="Previous screenshot">← Previous</button>
      <button type="button" onClick={() => setIndex((index + 1) % images.length)} aria-label="Next screenshot">Next →</button>
    </div>}
  </figure>;
}

export function ProjectDetails({ project, onClose }) {
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    titleRef.current.focus({preventScroll: true});
    const beforePrint = () => dialog.close();
    window.addEventListener("beforeprint", beforePrint);
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      // Removing the element ends modality. Calling close() here would queue a
      // close event during StrictMode's effect replay and dismiss the new modal.
    };
  }, []);
  const updated = formatUpdatedDate(project.updated);
  return <dialog ref={dialogRef} className="projects-showcase__dialog" aria-labelledby="project-detail-title" onClose={onClose}>
    <header className="projects-showcase__dialog-header">
      <div><p className="projects-showcase__category">{project.category}</p>
        <h1 id="project-detail-title" ref={titleRef} tabIndex={-1}>{project.name}</h1></div>
      <form method="dialog"><button type="submit" aria-label={`Close ${project.name} details`}>Close <span aria-hidden="true">×</span></button></form>
    </header>
    <div className="projects-showcase__dialog-body">
      <ScreenshotGallery project={project} />
      <h2>Overview</h2><p>{project.overview}</p>
      {project.decision && <><h2>Engineering notes</h2><p>{project.decision}</p></>}
      {project.highlights?.length > 0 && <><h2>Highlights</h2><ul>{project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul></>}
      <ProjectTags project={project} />
      <dl className="projects-showcase__metadata">
        <div><dt>Status</dt><dd>{project.status}</dd></div>
        {updated && <div><dt>Repository updated</dt><dd>{updated}</dd></div>}
        {project.stars > 0 && <div><dt>Stars</dt><dd>{project.stars}</dd></div>}
        {project.forks > 0 && <div><dt>Forks</dt><dd>{project.forks}</dd></div>}
      </dl>
      <ProjectLinks project={project} />
    </div>
  </dialog>;
}
