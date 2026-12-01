#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const root = process.cwd();
const read = (filePath) => {
  const fullPath = path.join(root, filePath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(
      `${filePath} does not exist. Run npm run docs before npm run docs:verify.`
    );
  }

  return fs.readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n');
};

const checks = [];
const addCheck = (filePath, description, pattern) => {
  const content = read(filePath);
  const passed =
    pattern instanceof RegExp
      ? pattern.test(content)
      : content.includes(pattern);
  checks.push({filePath, description, passed});
};

const requiredCssSelectors = [
  "@import url('./foundation/theme.css')",
  'body',
  '.docs-content code:not([class])',
  ".docs-content pre[class*='language-']",
  '.demo-panel',
  '.button-row',
  '.token-grid',
  '.shape-swatch',
  '.color-swatch',
  'table',
  '.site-nav',
  '.site-logo',
  '.home-title',
  '.theme-switch',
  '.examples',
  '.collection',
  '.example-content',
  '.example-toc',
  '.card-grid',
  '.component-demo',
  '.tabs-demo-grid',
  '.lit-link',
  '.site-github',
  '.changelog',
  '.release-nav',
  '--ws-color-code-background',
  '@media (max-width: 760px)',
];

for (const selector of requiredCssSelectors) {
  addCheck('docs-src/docs.css', `docs CSS contains ${selector}`, selector);
}

// The palette lives in the foundation only; the docs must not fork it.
const requiredSchemeSelectors = [
  ':root[data-ws-theme',
  '@media (prefers-color-scheme: dark)',
  '--ws-accent',
  '--ws-color-code-background',
  '[data-ws-accent-scope]',
];

for (const selector of requiredSchemeSelectors) {
  addCheck(
    'src/foundation/schemes.css',
    `foundation schemes contain ${selector}`,
    selector
  );
}

addCheck(
  'src/foundation/theme.css',
  'aggregate theme imports the scheme overrides',
  "@import url('./schemes.css')"
);

addCheck(
  'src/foundation/colors.css',
  'every primary role derives from the accent seed',
  '--ws-color-primary: var(--ws-accent)'
);

addCheck(
  'src/foundation/colors.css',
  'a scoped subtree re-derives the accent roles',
  '[data-ws-accent-scope]'
);

const requiredHomeSource = [
  '<h1 class="home-title">',
  '<span class="home-title-shop">Shop</span>',
  '<span class="home-title-components">Web Components</span>',
  '## Install',
  '## What is included',
  '> **Configuration:** Import the foundation theme stylesheet',
  '## Local documentation workflow',
  '```bash',
  '```ts',
];

for (const snippet of requiredHomeSource) {
  addCheck('docs-src/index.md', `home source contains ${snippet}`, snippet);
}

const requiredPageTemplate = [
  '<ws-docs-shell>',
  '<ws-page>',
  '<div class="docs-content">',
  'data-theme-toggle',
  "localStorage.getItem('ws-docs-theme')",
  "localStorage.setItem('ws-docs-theme'",
  "localStorage.getItem('ws-docs-accent')",
  'footer(data)',
];

for (const snippet of requiredPageTemplate) {
  addCheck(
    'docs-src/_includes/page.11ty.cjs',
    `page template contains ${snippet}`,
    snippet
  );
}

const requiredNavTemplate = [
  '<ws-app-bar class="site-nav"',
  '<ws-tabs class="site-tabs"',
  '<a class="site-logo" slot="leading"',
  '<ws-brand-mark mark-only size="40px"',
  '<ws-switch slot="trailing" class="theme-switch"',
  '<ws-color-picker',
  'storage-key="ws-docs-accent"',
  'class="site-github"',
  'https://github.com/Atlas-Tutoring/workshop-expressive-web-components',
  "label: 'Changelog'",
  'https://atlas-tutoring.github.io/workshop-expressive-web-components/',
  "{url: siteUrl, route: '/', label: 'Home'",
  "url: new URL('examples/', siteUrl).href",
];

for (const snippet of requiredNavTemplate) {
  addCheck(
    'docs-src/_includes/nav.11ty.cjs',
    `nav template contains ${snippet}`,
    snippet
  );
}

const requiredExampleTemplate = [
  'const deploymentUrl = (route)',
  '<section class="examples">',
  '<nav class="collection"',
  '<div class="example-content">',
  '<aside class="example-toc"',
  'Table of contents',
  'IntersectionObserver',
];

for (const snippet of requiredExampleTemplate) {
  addCheck(
    'docs-src/_includes/example.11ty.cjs',
    `example template contains ${snippet}`,
    snippet
  );
}

addCheck(
  'docs-src/_includes/footer.11ty.cjs',
  'footer template renders ws-footer',
  '<ws-footer>'
);

const requiredGeneratedExamplesIndex = [
  '<link rel="stylesheet" href="../docs.css">',
  '<script type="module" src="../ws-button.bundled.js"></script>',
  '<ws-docs-shell>',
  '<ws-app-bar class="site-nav"',
  '<ws-tabs class="site-tabs"',
  '<a class="site-logo" slot="leading"',
  '<ws-brand-mark mark-only size="40px"',
  '<ws-switch slot="trailing" class="theme-switch"',
  '<ws-page>',
  '<div class="docs-content">',
  '<section class="examples">',
  '<nav class="collection"',
  '<div class="example-content">',
  '<aside class="example-toc"',
  '<ws-footer>',
  "localStorage.setItem('ws-docs-theme'",
];

for (const snippet of requiredGeneratedExamplesIndex) {
  addCheck(
    'docs/examples/index.html',
    `generated examples index contains ${snippet}`,
    snippet
  );
}

const generatedDialogPath = 'docs/examples/dialog/index.html';
const generatedDialog = read(generatedDialogPath);
checks.push({
  filePath: generatedDialogPath,
  description: 'dialog live demo emits a real ws-dialog custom element',
  passed:
    generatedDialog.includes('<ws-dialog id="dialog-demo"') &&
    !generatedDialog.includes('&lt;ws-dialog id="dialog-demo"'),
});

const siteUrl =
  'https://atlas-tutoring.github.io/workshop-expressive-web-components/';
const examplesUrl = new URL('examples/', siteUrl).href;
for (const filePath of [
  'docs/index.html',
  'docs/examples/index.html',
  'docs/examples/drawer/index.html',
]) {
  addCheck(
    filePath,
    'top navigation has a stable Home URL',
    `href="${siteUrl}"`
  );
  addCheck(
    filePath,
    'top navigation has a stable Examples URL',
    `href="${examplesUrl}"`
  );
}

addCheck(
  'docs/examples/drawer/index.html',
  'nested examples page selects the Examples tab',
  `<ws-tab selected href="${examplesUrl}" aria-current="page">`
);

for (const filePath of [
  'docs/examples/index.html',
  'docs/examples/text-field/index.html',
  'docs/examples/breadcrumbs/index.html',
]) {
  addCheck(
    filePath,
    'component navigation has a stable Text field URL',
    `href="${new URL('examples/text-field/', siteUrl).href}"`
  );
  addCheck(
    filePath,
    'component navigation has a stable Breadcrumbs URL',
    `href="${new URL('examples/breadcrumbs/', siteUrl).href}"`
  );
}

const requiredBundledElements = [
  'ws-app-bar',
  'ws-brand-mark',
  'ws-breadcrumbs',
  'ws-button',
  'ws-card',
  'ws-chip',
  'ws-code-block',
  'ws-date-picker',
  'ws-dialog',
  'ws-time-picker',
  'ws-docs-shell',
  'ws-drawer',
  'ws-drawer-category',
  'ws-drawer-item',
  'ws-dropdown',
  'ws-footer',
  'ws-hero',
  'ws-page',
  'ws-switch',
  'ws-tab',
  'ws-tabs',
  'ws-text-field',
  'ws-badge',
  'ws-timeline',
  'ws-timeline-item',
  'ws-color-picker',
];

for (const elementName of requiredBundledElements) {
  addCheck(
    'docs/ws-button.bundled.js',
    `docs bundle registers ${elementName}`,
    elementName
  );
}

addCheck(
  'src/docs-entry.ts',
  'docs entry imports ws-dialog',
  "import './components/dialog/ws-dialog.js';"
);

// The changelog page is generated from the repo-root file, not a docs copy.
addCheck(
  'docs-src/changelog.11ty.cjs',
  'changelog reads the repo-root CHANGELOG.md',
  "path.join(__dirname, '..', 'CHANGELOG.md')"
);

const requiredChangelogPage = [
  '<ws-app-bar class="site-nav"',
  '<section class="changelog">',
  '<aside class="release-nav"',
  '<h1>Changelog</h1>',
  'id="unreleased"',
  '<ws-footer>',
];

for (const snippet of requiredChangelogPage) {
  addCheck(
    'docs/changelog/index.html',
    `generated changelog contains ${snippet}`,
    snippet
  );
}

addCheck(
  'CHANGELOG.md',
  'changelog keeps an Unreleased section for in-flight work',
  '## Unreleased'
);

addCheck(
  'docs/foundation/theme.css',
  'generated docs include the imported foundation theme',
  "@import url('./colors.css')"
);

const exampleFiles = fs
  .readdirSync(path.join(root, 'docs-src/examples'))
  .filter((file) => file.endsWith('.md'))
  .sort();

const requiredSections = [
  '## Live demo',
  '## Code',
  '## API',
  '## Slots',
  '## Events',
  '## Accessibility notes',
  '## Design notes',
];

for (const file of exampleFiles) {
  const filePath = `docs-src/examples/${file}`;
  addCheck(filePath, 'example source has a title', /^title: /m);
  addCheck(filePath, 'example source has an intro paragraph', /---\n\n<p>/);
  for (const section of requiredSections) {
    addCheck(filePath, `example source contains ${section}`, section);
  }
}

const failures = checks.filter((check) => !check.passed);

if (failures.length) {
  console.error('Documentation structure verification failed:');
  for (const failure of failures) {
    console.error(`- ${failure.filePath}: ${failure.description}`);
  }
  process.exit(1);
}

console.log(
  `Documentation structure verification passed (${checks.length} checks).`
);
