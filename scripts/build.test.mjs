import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeSite, parsePost, selectRepos } from './build-data.mjs';
import { renderCv, tex } from './build-cv.mjs';

const body = (overrides = {}) => Object.entries({
  Section: 'Achievement', Headline: 'Won 100% & more_$', Organisation: '_No response_', Date: 'Dec 2026',
  'What to show': 'Line one\n### not a field\n🎉 বাংলা {x} \\input{evil} #1', 'LinkedIn post link': 'https://www.linkedin.com/posts/a_b?x=1&y={z}',
  'Include in CVs': 'Yes', ...overrides,
}).map(([label, value]) => `### ${label}\r\n\r\n${value}`).join('\r\n\r\n');
const issue = (overrides, login = 'Owner') => ({ user: { login }, body: body(overrides) });

test('reads a LinkedIn form issue', () => {
  const post = parsePost(issue(), 'owner');
  assert.equal(post.section, 'Achievement');
  assert.equal(post.organization, undefined);
  assert.match(post.description, /not a field/);
  assert.equal(post.inCv, true);
});

test('ignores strangers, ordinary issues and unsafe links', () => {
  assert.equal(parsePost(issue({}, 'stranger'), 'owner'), null);
  assert.equal(parsePost({ user: { login: 'owner' }, body: 'site is broken' }, 'owner'), null);
  assert.equal(parsePost({ user: { login: 'owner' }, body: null }, 'owner'), null);
  assert.equal(parsePost(issue({ 'LinkedIn post link': 'javascript:alert(1)' }), 'owner').url, undefined);
});

test('shows only curated or tagged repos', () => {
  const repo = (name, topics = []) => ({ name, topics, pushed_at: '2026-12-01T00:00:00Z', html_url: 'x', description: null });
  const shown = selectRepos([repo('labs'), repo('picked'), repo('tagged', ['portfolio'])], { siteUrl: 's', repos: { picked: { title: 'P' } } });
  assert.deepEqual(shown.map(({ title }) => title), ['P', 'Tagged']);
});

test('escapes text for LaTeX', () => {
  assert.equal(tex('a_b & 50% #1 $x {y} \\z 🎉 বাংলা'), 'a\\_b \\& 50\\% \\#1 \\$x \\{y\\} \\textbackslash{}z');
});

test('posts reach the CV only when allowed', () => {
  const config = {
    site: { name: 'N', role: 'R', location: 'L', email: 'e@x.y', phone: '1', url: 'https://x.y', socials: [] },
    github: { username: 'owner', repos: {} }, projects: [], experience: [], achievements: [], education: [], inquiryAreas: [], skills: [],
  };
  const cv = { file: 'f', label: 'l', summary: 's', sections: ['achievements'] };
  const render = (overrides) => renderCv(mergeSite(config, [], [issue(overrides)]), cv);
  const output = render();
  assert.match(output, /Won 100\\% \\& more\\_\\\$/);
  assert.doesNotMatch(output, /\\input\{evil\}/);
  assert.doesNotMatch(render({ 'Include in CVs': 'No' }), /Won 100/);
});
