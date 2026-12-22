// Turns src/data/site.json into one LaTeX file per entry in "cvs", then compiles each to public/cv/*.pdf.
import { execFile } from 'node:child_process';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const root = new URL('../', import.meta.url);
const LATEX = {
  '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '$': '\\$', '&': '\\&', '#': '\\#', '%': '\\%', _: '\\_',
  '~': '\\textasciitilde{}', '^': '\\textasciicircum{}', '–': '--', '—': '---', '‘': '`', '’': "'", '“': '``', '”': "''",
  '…': '...', '·': '\\textperiodcentered{}', '•': '\\textperiodcentered{}', '→': '$\\rightarrow$',
};

// shortcut: pdfLaTeX drops emoji and non-Latin scripts such as Bangla, switch to XeLaTeX + a Bangla font if CVs need them.
export function tex(value = '') {
  return value
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .replace(/[^\x20-\x7E\u00C0-\u00FF–—‘’“”…·•→]/gu, '')
    .replace(/[\\{}$&#%_~^–—‘’“”…·•→]/g, (character) => LATEX[character])
    .trim();
}

const texUrl = (url) => url
  .replace(/[\\{}^]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
  .replace(/[%#&]/g, '\\$&');
const link = (url, label) => (url ? `\\href{${texUrl(url)}}{${label}}` : label);

function shorten(text = '', limit = 320) {
  if (text.length <= limit) return text;
  return `${text.slice(0, limit).replace(/\s+\S*$/, '')}…`;
}

function entry({ title, right, sub, url, description, details = [] }) {
  if (!tex(title)) return '';
  const lines = [shorten(description), ...details].map(tex).filter(Boolean);
  return [
    `\\entry{${link(url, tex(title))}}{${tex(right)}}{${tex(sub)}}`,
    lines.length && `\\begin{itemize}\n${lines.map((line) => `\\item ${line}`).join('\n')}\n\\end{itemize}`,
  ].filter(Boolean).join('\n');
}

function sections(site, brief) {
  const inCv = (items) => items.filter((item) => item.inCv !== false);
  const details = (name, item) => (brief.includes(name) ? [] : item.details);
  const work = (name, items) => inCv(items).map((item) => entry({
    ...item,
    right: item.period,
    sub: item.skills.join(', ') || item.organization,
    url: item.url || item.repositoryUrl,
    details: details(name, item),
  }));

  return {
    education: ['Education', site.education.map((item) => entry({ title: item.institution, right: item.period, sub: item.program, url: item.url }))],
    interests: ['Research Interests', [tex(site.inquiryAreas.join(', '))]],
    research: ['Research', work('research', site.research)],
    projects: ['Projects', work('projects', site.projects)],
    experience: ['Experience and Leadership', inCv(site.experience).map((item) => entry({
      ...item, title: item.role, right: item.period, sub: [item.organization, item.location].filter(Boolean).join(', '), details: details('experience', item), description: brief.includes('experience') ? '' : item.description,
    }))],
    achievements: ['Achievements', inCv(site.achievements).map((item) => entry({ ...item, right: item.period, sub: item.organization }))],
    skills: ['Skills', [site.skills.map((group) => `\\textbf{${tex(group.title)}:} ${tex(group.items.join(', '))}`).join('\\\\[2pt]\n')]],
  };
}

export function renderCv(site, cv) {
  const { site: me } = site;
  const all = sections(site, cv.brief || []);
  const body = cv.sections
    .map((name) => {
      if (!all[name]) throw new Error(`Unknown CV section "${name}" in ${cv.file}`);
      const [title, blocks] = all[name];
      const content = blocks.filter(Boolean).join('\n');
      return content && `\\cvsection{${title}}\n${content}`;
    })
    .filter(Boolean)
    .join('\n\n');
  const plain = (url) => tex(url.replace(/^https?:\/\/(www\.)?/, ''));
  const contacts = [
    link(`mailto:${me.email}`, tex(me.email)),
    tex(me.phone),
    link(me.url, plain(me.url)),
    ...me.socials.filter(({ label }) => label !== 'WhatsApp').map(({ url }) => link(url, plain(url))),
  ];

  return `\\documentclass[10pt,a4paper]{article}
\\usepackage[T1]{fontenc}
\\usepackage[utf8]{inputenc}
\\usepackage{lmodern}
\\usepackage[margin=1.4cm]{geometry}
\\usepackage{microtype}
\\input{glyphtounicode}
\\pdfgentounicode=1
\\usepackage[hidelinks,bookmarks=false,pdftitle={${tex(me.name)} - ${tex(cv.label)}},pdfauthor={${tex(me.name)}}]{hyperref}
\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\raggedright
\\raggedbottom
\\makeatletter
\\setlength{\\leftmargini}{1.2em}
\\def\\@listi{\\leftmargin\\leftmargini \\topsep 1pt \\parsep 0pt \\itemsep 1pt}
\\let\\@listI\\@listi
\\@listi
\\makeatother
\\newcommand{\\cvsection}[1]{\\par\\ifdim\\dimexpr\\pagegoal-\\pagetotal\\relax<90pt\\newpage\\fi\\vspace{6pt}{\\large\\bfseries #1}\\par\\nopagebreak\\vspace{-7pt}\\rule{\\linewidth}{0.4pt}\\par\\nopagebreak\\vspace{2pt}}
\\newcommand{\\entry}[3]{\\par\\pagebreak[2]\\vspace{2pt}\\begin{minipage}[t]{0.74\\linewidth}\\raggedright\\textbf{#1}\\end{minipage}\\hfill\\begin{minipage}[t]{0.25\\linewidth}\\raggedleft\\small #2\\end{minipage}\\par\\nopagebreak\\if\\relax\\detokenize{#3}\\relax\\else{\\small\\itshape #3}\\par\\nopagebreak\\fi}
\\begin{document}
\\begin{center}
{\\LARGE\\bfseries ${tex(me.name)}}\\\\[4pt]
${tex(me.role)}, ${tex(me.location)}\\\\[2pt]
{\\small ${contacts.join(' $|$ ')}}
\\end{center}
\\cvsection{Summary}
${tex(cv.summary)}

${body}
\\end{document}
`;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const site = JSON.parse(await readFile(new URL('src/data/site.json', root), 'utf8'));
  const work = fileURLToPath(new URL('build/', root));
  const out = new URL('public/cv/', root);
  await Promise.all([mkdir(work, { recursive: true }), mkdir(out, { recursive: true })]);
  // One at a time: parallel first runs can clash while LaTeX sets up its caches.
  for (const cv of site.cvs) {
    await writeFile(`${work}${cv.file}.tex`, renderCv(site, cv));
    try {
      await promisify(execFile)('pdflatex', ['-interaction=nonstopmode', '-halt-on-error', '-no-shell-escape', `${cv.file}.tex`], { cwd: work });
    } catch (error) {
      throw new Error(`pdflatex failed for ${cv.file}: ${error.stdout?.slice(-1500) || error.message}`);
    }
    await copyFile(`${work}${cv.file}.pdf`, new URL(`${cv.file}.pdf`, out));
    console.log(`Built public/cv/${cv.file}.pdf`);
  }
}
