import { useEffect, useRef, useState } from 'react';
import portfolio from './data/site.json';
import SectionHeader from './components/SectionHeader.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import ProjectCard, { WorkLinks } from './components/ProjectCard.jsx';

const cvUrl = (cv) => `${import.meta.env.BASE_URL}cv/${cv.file}.pdf`;
const external = { target: '_blank', rel: 'noreferrer' };

function CvMenu({ cvs }) {
  const menu = useRef(null);

  useEffect(() => {
    const close = (event) => {
      if (event.key === 'Escape' || (event.type === 'pointerdown' && !menu.current.contains(event.target))) menu.current.open = false;
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, []);

  return (
    <details className="cv-menu" ref={menu}>
      <summary className="button">Download CV <span className="cv-caret" aria-hidden="true" /></summary>
      <div className="cv-options">
        {cvs.map((cv) => (
          <a key={cv.file} href={cvUrl(cv)} download>
            <strong>{cv.label}</strong>
            <span>{cv.note} (PDF)</span>
          </a>
        ))}
      </div>
    </details>
  );
}

function Post({ item }) {
  return (
    <article className="row">
      <p className="row-meta">{item.period}</p>
      <div>
        <h3>{item.title}</h3>
        {item.organization && <p className="row-org">{item.organization}</p>}
        <p className="post-text">{item.description}</p>
        <WorkLinks item={item} />
      </div>
    </article>
  );
}

function App() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const [menuOpen, setMenuOpen] = useState(false);
  const { site, github, navigation, about, education, inquiryAreas, focusAreas, research, projects, achievements, updates, skills, experience, contact, vision, faq, footer, cvs, syncedAt } = portfolio;
  const [greeting, ...paragraphs] = about.paragraphs;
  const stats = [
    [research.length, 'Research studies'],
    [projects.length, 'Projects to explore'],
    [new Set(experience.map((item) => item.organization.split(' · ')[0])).size, 'Organisations'],
  ];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('km-mubin-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0e1116' : '#d3def5');
  }, [theme]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell min-h-screen">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top" onClick={closeMenu} aria-label="KM Mubin home">
            <span className="brand-mark" aria-hidden="true">KM</span> {site.shortName}
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
          <nav id="site-navigation" className={`site-nav ${menuOpen ? 'site-nav-open' : ''}`} aria-label="Primary navigation">
            {navigation.map((item) => <a key={item.href} href={item.href} onClick={closeMenu}>{item.label}</a>)}
            <ThemeToggle theme={theme} onToggle={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))} />
          </nav>
        </div>
      </header>

      <main id="main-content">
        <section id="top" className="container hero">
          <div className="hero-id">
            <div className="hero-photo"><img src="/KM%20MUBIN%20photo.jpeg" alt="KM Mubin smiling" width="960" height="1280" /></div>
            <div>
              <h1>{site.name}</h1>
              <p className="hero-role">{site.role}</p>
              <p className="hero-status"><span className="status-dot" aria-hidden="true" /> {site.availability} · {site.location}</p>
            </div>
          </div>
          <div className="hero-actions">
            <a className="button button-primary" href={`mailto:${site.email}`}>Say hello</a>
            <CvMenu cvs={cvs} />
            <a className="button" href={github.profileUrl} {...external}>GitHub ↗</a>
          </div>
          <dl className="stats">
            {stats.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </section>

        <section id="about" className="container section about">
          <p className="statement">{site.tagline}</p>
          <div className="prose">
            <p className="greeting">{greeting}</p>
            {paragraphs.slice(0, 2).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <details className="more">
              <summary>Read more about me</summary>
              {paragraphs.slice(2).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </details>
          </div>
        </section>

        {updates.length > 0 && (
          <section id="updates" className="container section">
            <SectionHeader title="Latest" aside="From LinkedIn" />
            {updates.map((item) => <Post key={item.title} item={item} />)}
          </section>
        )}

        <section id="research" className="container section">
          <SectionHeader title="Research" aside={`${research.length} studies`} />
          {research.map((item) => (
            <article className="row" key={item.title}>
              <p className="row-meta">{item.period}</p>
              <div>
                <h3>{item.title}</h3>
                <p className="row-org">{item.organization || item.category.replace('Research / ', '')}</p>
                <p className="post-text">{item.description}</p>
                {item.details?.length > 0 && <ul>{item.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>}
                <WorkLinks item={item} />
              </div>
            </article>
          ))}
          <h3 className="sub-heading">Areas of inquiry</h3>
          <ul className="chips">{inquiryAreas.map((area) => <li key={area}>{area}</li>)}</ul>
        </section>

        <section id="projects" className="container section">
          <SectionHeader title="Selected work" aside={`${projects.length} projects`} />
          <div className="project-grid">
            {projects.map((project, index) => <ProjectCard key={project.title} project={project} tint={index % 6} />)}
          </div>
        </section>

        <section id="experience" className="container section">
          <SectionHeader title="Experience" />
          {experience.map((item) => (
            <article className="row" key={`${item.role}-${item.period}`}>
              <p className="row-meta">{item.period}</p>
              <div>
                <h3>{item.role}</h3>
                <p className="row-org">
                  {item.url && !item.title ? <a href={item.url} {...external}>{item.organization}</a> : item.organization}
                  {item.location && ` · ${item.location}`}
                </p>
                <p className="post-text">{item.description}</p>
                {item.details?.length > 0 && (
                  <details className="more">
                    <summary>What I did</summary>
                    <ul>{item.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                  </details>
                )}
                {item.title && <WorkLinks item={item} />}
              </div>
            </article>
          ))}
          <div className="education">
            {education.map((item) => (
              <a key={item.institution} href={item.url} {...external}>
                <span className="row-meta">{item.period}</span>
                <strong>{item.program}</strong>
                <span>{item.institution}</span>
              </a>
            ))}
          </div>
        </section>

        {achievements.length > 0 && (
          <section id="achievements" className="container section">
            <SectionHeader title="Achievements" />
            {achievements.map((item) => <Post key={item.title} item={item} />)}
          </section>
        )}

        <section id="skills" className="container section">
          <SectionHeader title="Skills" />
          <div className="skills-grid">
            {skills.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul className="chips">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section id="principles" className="container section">
          <SectionHeader title="How I work" />
          <div className="accordion">
            {focusAreas.map((area) => <details key={area.title}><summary>{area.title}</summary><p>{area.description}</p></details>)}
          </div>
          <h3 className="sub-heading">{vision.title}</h3>
          <p className="vision">{vision.description}</p>
        </section>

        <section id="faq" className="container section">
          <SectionHeader title="FAQ" />
          <div className="accordion">
            {faq.items.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
          </div>
        </section>

        <section id="contact" className="container section">
          <SectionHeader title="Contact" />
          <p className="contact-title">{contact.title}</p>
          <p className="contact-description">{contact.description} {contact.closing}</p>
          <div className="hero-actions">
            <a className="button button-primary" href={`mailto:${site.email}`}>{site.email}</a>
            {site.socials.map((social) => <a className="button" key={social.label} href={social.url} {...external}>{social.label} ↗</a>)}
          </div>
        </section>
      </main>

      <footer className="container site-footer">
        <span>© {new Date().getFullYear()} {footer.copyright} · Updated {new Date(syncedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        <span>{footer.note}</span>
        <span className="footer-cvs">{cvs.map((cv) => <a key={cv.file} href={cvUrl(cv)} download>{cv.label}</a>)}</span>
      </footer>
    </div>
  );
}

export default App;
