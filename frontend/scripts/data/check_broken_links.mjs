import fs from 'fs';
import path from 'path';

const distDir = 'frontend/dist';

// Collect all html files
function getHtmlFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getHtmlFiles(fullPath));
    } else if (file.endsWith('.html')) {
      results.push(fullPath);
    }
  });
  return results;
}

const htmlFiles = getHtmlFiles(distDir);
console.log('Total HTML files in dist:', htmlFiles.length);

const allExistingRoutes = new Set();
htmlFiles.forEach(file => {
  let rel = path.relative(distDir, file).replace(/\\/g, '/');
  if (rel === 'index.html') {
    allExistingRoutes.add('/');
  } else if (rel.endsWith('/index.html')) {
    allExistingRoutes.add('/' + rel.replace('/index.html', ''));
  } else if (rel.endsWith('.html')) {
    allExistingRoutes.add('/' + rel.replace('.html', ''));
  }
});

console.log('Total routes registered in dist:', allExistingRoutes.size);

// Scan all files for href
const brokenLinksMap = new Map(); // target -> [source files]
const pagesWithBrokenLinks = new Map(); // source -> [target links]

const hrefRegex = /href=["']([^"'#?]+)(?:[#?][^"']*)?["']/g;

htmlFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  let match;
  const relSource = '/' + path.relative(distDir, file).replace(/\\/g, '/').replace(/\/index\.html$/, '').replace(/^index\.html$/, '');

  while ((match = hrefRegex.exec(content)) !== null) {
    const target = match[1];
    // check if internal
    if (target.startsWith('http://') || target.startsWith('https://')) {
      if (target.startsWith('https://miraitechnologies.net') || target.startsWith('http://miraitechnologies.net')) {
        const u = new URL(target);
        checkTarget(u.pathname, relSource);
      }
    } else if (target.startsWith('/')) {
      checkTarget(target, relSource);
    }
  }
});

function checkTarget(target, source) {
  if (target.startsWith('/cdn-cgi/')) {
    recordBroken(target, source);
    return;
  }
  // Ignore static assets like images, js, css
  if (target.match(/\.(webp|jpg|jpeg|png|svg|ico|css|js|json|xml|txt|pdf|zip)$/i)) {
    return;
  }
  // Clean target
  let cleanTarget = target.trim();
  if (cleanTarget.length > 1 && cleanTarget.endsWith('/')) {
    cleanTarget = cleanTarget.slice(0, -1);
  }
  if (!allExistingRoutes.has(cleanTarget) && !allExistingRoutes.has(cleanTarget + '/')) {
    recordBroken(cleanTarget, source);
  }
}

function recordBroken(target, source) {
  if (!brokenLinksMap.has(target)) {
    brokenLinksMap.set(target, new Set());
  }
  brokenLinksMap.get(target).add(source);

  if (!pagesWithBrokenLinks.has(source)) {
    pagesWithBrokenLinks.set(source, new Set());
  }
  pagesWithBrokenLinks.get(source).add(target);
}

console.log('Total broken targets:', brokenLinksMap.size);
for (const [target, sources] of brokenLinksMap.entries()) {
  console.log(`Broken target: ${target} (linked by ${sources.size} pages: ${[...sources].slice(0, 5).join(', ')})`);
}

console.log('\nTotal pages containing broken internal links:', pagesWithBrokenLinks.size);
for (const [src, targets] of pagesWithBrokenLinks.entries()) {
  console.log(`Page: ${src} links to: ${[...targets].join(', ')}`);
}

