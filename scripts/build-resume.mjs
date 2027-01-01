// Renders resume/resume.md to public/PGMresume.pdf using an installed Chrome.
// Set CHROME_PATH if Chrome is not in the default macOS location.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marked } from 'marked';

const root = fileURLToPath(new URL('..', import.meta.url));
const chrome =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const output = join(root, 'public/PGMresume.pdf');

const markdown = readFileSync(join(root, 'resume/resume.md'), 'utf8');
// "### Role | dates" puts the dates in their own right-aligned column.
marked.use({
  renderer: {
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens);
      const split = depth > 2 ? html.lastIndexOf(' | ') : -1;
      if (split === -1) return `<h${depth}>${html}</h${depth}>\n`;
      return `<h${depth}><span>${html.slice(0, split)}</span> <span class="dates">${html.slice(split + 3)}</span></h${depth}>\n`;
    },
  },
});

const css = readFileSync(join(root, 'resume/resume.css'), 'utf8');
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Peter Mayor - Resume</title>
    <style>${css}</style>
  </head>
  <body>${marked.parse(markdown)}</body>
</html>`;

const tmp = mkdtempSync(join(tmpdir(), 'resume-'));
try {
  const htmlPath = join(tmp, 'resume.html');
  const pdfPath = join(tmp, 'resume.pdf');
  writeFileSync(htmlPath, html);
  execFileSync(
    chrome,
    [
      '--headless',
      '--disable-gpu',
      '--no-first-run',
      `--user-data-dir=${join(tmp, 'profile')}`,
      '--no-pdf-header-footer',
      `--print-to-pdf=${pdfPath}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: 'pipe', timeout: 60_000 }
  );

  // Copy only after Chrome succeeds, so a failure leaves the old PDF alone.
  const pages = readFileSync(pdfPath, 'latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
  copyFileSync(pdfPath, output);
  console.log(`Wrote public/PGMresume.pdf (${pages} page${pages === 1 ? '' : 's'})`);
  if (pages !== 1) console.warn('Warning: expected a one-page resume.');
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
