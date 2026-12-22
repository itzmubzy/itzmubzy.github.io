export function WorkLinks({ item }) {
  const links = [
    [item.repositoryUrl, 'GitHub'],
    [item.url, item.cta || 'Visit'],
  ].filter(([url]) => url);

  if (!links.length) return null;
  return (
    <p className="work-links">
      {links.map(([url, label]) => (
        <a key={url} href={url} target="_blank" rel="noreferrer" aria-label={`${item.title}: ${label}`}>{label} ↗</a>
      ))}
    </p>
  );
}

export default function ProjectCard({ project, tint }) {
  return (
    <article className={`project-card tint-${tint}`}>
      <p className="project-category">{project.category}</p>
      <h3>{project.title}</h3>
      <p className="post-text">{project.description}</p>
      {project.skills.length > 0 && <ul className="chips">{project.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>}
      {project.details?.length > 0 && (
        <details className="more">
          <summary>What I did</summary>
          <ul>{project.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
        </details>
      )}
      <div className="project-footer">
        <span>{project.period}</span>
        <WorkLinks item={project} />
      </div>
    </article>
  );
}
