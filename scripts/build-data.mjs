// Merges portfolio.config.json + GitHub repos + LinkedIn posts (GitHub issues) into src/data/site.json.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);

// Must match the labels in .github/ISSUE_TEMPLATE/linkedin-post.yml
const FIELDS = {
  Section: 'section',
  Headline: 'title',
  Organisation: 'organization',
  Date: 'period',
  'What to show': 'description',
  'LinkedIn post link': 'url',
  'Include in CVs': 'inCv',
};

function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** Returns null for issues that were not made with the LinkedIn form by the owner. */
export function parsePost(issue, owner) {
  if (issue.pull_request || issue.user?.login?.toLowerCase() !== owner.toLowerCase()) return null;
  const labels = Object.keys(FIELDS).join('|');
  const parts = (issue.body || '').replace(/\r\n/g, '\n').split(new RegExp(`^### (${labels})\\n`, 'm'));
  const post = {};
  for (let i = 1; i < parts.length; i += 2) {
    const value = parts[i + 1].trim();
    if (value && value !== '_No response_') post[FIELDS[parts[i]]] = value;
  }
  if (!post.section || !post.title || !post.description) return null;
  return { ...post, url: safeUrl(post.url), inCv: post.inCv !== 'No', cta: 'LinkedIn post' };
}

export function selectRepos(repos, { siteUrl, repos: curated }) {
  const month = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  return repos
    .filter((repo) => !repo.private && (curated[repo.name] || repo.topics?.includes('portfolio')))
    .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at))
    .map((repo) => ({
      title: repo.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      category: 'Open source',
      description: repo.description || '',
      skills: [repo.language, ...(repo.topics || []).filter((topic) => topic !== 'portfolio')].filter(Boolean).slice(0, 6),
      url: safeUrl(repo.homepage) || (repo.has_pages ? `${siteUrl}/${repo.name}/` : undefined),
      cta: 'Live',
      ...curated[repo.name],
      period: `Updated ${month.format(new Date(repo.pushed_at))}`,
      repositoryUrl: repo.html_url,
    }));
}

export function mergeSite(config, repos, issues) {
  const posts = issues.map((issue) => parsePost(issue, config.github.username)).filter(Boolean);
  const from = (section) => posts.filter((post) => post.section === section);
  const isResearch = (project) => project.category.startsWith('Research');
  const projects = [...config.projects, ...selectRepos(repos, { siteUrl: config.site.url, repos: config.github.repos })];
  const asWork = (category) => (post) => ({ category, skills: [], ...post });

  return {
    ...config,
    research: [...from('Research').map(asWork('Research')), ...projects.filter(isResearch)],
    projects: [...from('Project').map(asWork('Project')), ...projects.filter((project) => !isResearch(project))],
    experience: [...from('Experience').map((post) => ({ ...post, role: post.title })), ...config.experience],
    achievements: [...from('Achievement'), ...config.achievements],
    updates: from('General update'),
    syncedAt: new Date().toISOString(),
  };
}

async function fetchAll(path) {
  const token = process.env.GITHUB_TOKEN;
  const results = [];
  for (let page = 1; ; page += 1) {
    const response = await fetch(`https://api.github.com/${path}&per_page=100&page=${page}`, {
      headers: { Accept: 'application/vnd.github+json', ...(token && { Authorization: `Bearer ${token}` }) },
    });
    // Failing the build keeps the last good version of the site online.
    if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${path}`);
    const batch = await response.json();
    results.push(...batch);
    if (batch.length < 100) return results;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const config = JSON.parse(await readFile(new URL('portfolio.config.json', root), 'utf8'));
  const { username, repository } = config.github;
  const [repos, issues] = await Promise.all([
    fetchAll(`users/${username}/repos?type=owner`),
    fetchAll(`repos/${username}/${repository}/issues?state=open&creator=${username}`),
  ]);
  const site = mergeSite(config, repos, issues);
  // src/data holds only generated files, so it is missing from a fresh clone.
  await mkdir(new URL('src/data/', root), { recursive: true });
  await writeFile(new URL('src/data/site.json', root), JSON.stringify(site, null, 2));
  console.log(`Synced: ${site.projects.length} projects, ${site.research.length} research, ${issues.length} open issue(s) read`);
}
