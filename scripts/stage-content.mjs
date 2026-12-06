import { createHash } from 'node:crypto';
import { cp, lstat, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [cmsPath, assetsPath] = process.argv.slice(2);
if (!cmsPath || !assetsPath) throw new Error('Usage: node scripts/stage-content.mjs <CMS checkout> <asset checkout>');
const published = resolve(cmsPath, 'published');
const assets = resolve(assetsPath);
const site = fileURLToPath(new URL('../', import.meta.url));
const images = new Set();

async function regularFile(path) {
  if (!(await lstat(path)).isFile()) throw new Error('Expected a regular file: ' + path);
  return readFile(path);
}
async function place(relative, bytes) {
  const destination = join(site, relative);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, bytes, { flag: 'wx' });
}
function readReferences(text) {
  // Match relative media references, including Markdown links and JSON values.
  // A path segment inside a profile or other external URL is not an asset.
  for (const [, path] of text.matchAll(/(?:^|[\s"'(<])(?:\.\/)?(media\/[^\s"'()<>\]]+)/g)) {
    if (!/^media\/[a-f0-9]{64}\.(png|jpg|webp)$/.test(path)) {
      throw new Error('Invalid asset reference: ' + path);
    }
    images.add(path);
  }
}
function checkDisplayedText(post) {
  // The existing reader interpolates these text fields into fixed HTML templates.
  for (const value of [post.title, post.summary]) {
    if (typeof value !== 'string' || /[<>]/.test(value))
      throw new Error('Use plain text in the reader metadata for ' + post.id);
  }
}

const postIds = new Set();
const stagedPosts = { articles: [], tutorials: [] };
for (const year of await readdir(published, { withFileTypes: true })) {
  if (year.name === 'data') continue;
  if (!year.isDirectory() || !/^\d{4}$/.test(year.name)) throw new Error('Expected a publication year folder: ' + year.name);
  for (const name of (await readdir(join(published, year.name))).sort()) {
    if (!/^[a-z0-9][a-z0-9-]*\.md$/.test(name)) throw new Error('Unexpected entry: ' + name);
    const bytes = await regularFile(join(published, year.name, name));
    const text = bytes.toString('utf8');
    const header = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!header) throw new Error('Missing post metadata: ' + name);
    let post = JSON.parse(header[1]);
    if (post.id + '.md' !== name) throw new Error('Post ID must match filename: ' + name);
    if (postIds.has(post.id)) throw new Error('Duplicate post ID: ' + post.id);
    postIds.add(post.id);
    if (typeof post.published !== 'string' || post.published.slice(0, 4) !== year.name)
      throw new Error('Publication date does not match folder ' + year.name + ': ' + name);
    const collection = post.format === 'article' ? 'articles' : post.format === 'tutorial' ? 'tutorials' : null;
    if (!collection) throw new Error('Expected article or tutorial format: ' + name);
    if (Array.isArray(post.products) && !Array.isArray(post.category)) {
      // Older review branches still store product tags under products.
      const { category, products, kind, ...rest } = post;
      post = { ...rest, category: products, section: category && category !== 'editorial' ? [category] : [] };
    }
    checkDisplayedText(post);
    readReferences(text);
    stagedPosts[collection].push({ ...post, body: text.slice(header[0].length) });
  }
}
for (const [collection, posts] of Object.entries(stagedPosts)) {
  await place('src/data/' + collection + '.json', JSON.stringify(posts));
}
for (const filename of ['products.md', 'learning-paths.json', 'listing.json', 'authors.json']) {
  const bytes = await regularFile(join(published, 'data', filename));
  if (filename.endsWith('.json')) readReferences(bytes.toString('utf8'));
  await place('src/data/' + filename, bytes);
}

for (const path of images) {
  const bytes = await regularFile(join(assets, path));
  const expected = path.slice('media/'.length).split('.')[0];
  if (createHash('sha256').update(bytes).digest('hex') !== expected)
    throw new Error('Asset checksum does not match the reference: ' + path);
  await place('public/' + path, bytes);
}

const tools = JSON.parse(await regularFile(join(published, 'data/tools.json')));
if (!Array.isArray(tools) || new Set(tools).size !== tools.length) throw new Error('tools.json must hold unique tool slugs.');
async function checkTool(directory) {
  if (!(await lstat(directory)).isDirectory()) throw new Error('Expected a tool directory: ' + directory);
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (!/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(entry.name)) throw new Error('Invalid tool entry: ' + path);
    if (entry.isDirectory()) await checkTool(path);
    else if (!entry.isFile() || !/\.(html|js|mjs|css|json|png|jpg|jpeg|webp|svg|ico|woff2|wasm|txt)$/i.test(entry.name))
      throw new Error('Unsupported tool file: ' + path);
  }
}
for (const slug of tools) {
  if (typeof slug !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) throw new Error('Invalid tool slug');
  const source = join(assets, 'tools', slug);
  await checkTool(source);
  await regularFile(join(source, 'index.html'));
  await cp(source, join(site, 'public/tools', slug), { recursive: true, force: false, errorOnExist: true });
}
console.log('Staged approved posts, ' + images.size + ' referenced images and ' + tools.length + ' approved tools.');
