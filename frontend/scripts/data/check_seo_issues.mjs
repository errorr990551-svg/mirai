import fs from 'fs';
import path from 'path';

const distDir = 'frontend/dist';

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

const files = getHtmlFiles(distDir);
let titleOver60 = [];
let descOver160 = [];

files.forEach(file => {
  // Only check canonical directory html (exclude .html duplicates if any)
  let rel = path.relative(distDir, file).replace(/\\/g, '/');
  if (rel.endsWith('.html') && rel !== 'index.html' && !rel.endsWith('/index.html')) {
    return; // skip duplicate .html files
  }

  const content = fs.readFileSync(file, 'utf8');
  const tm = content.match(/<title>(.*?)<\/title>/i);
  if (tm) {
    const title = tm[1].trim();
    if (title.length > 60) {
      titleOver60.push({ rel, len: title.length, title });
    }
  }

  const dm = content.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (dm) {
    const desc = dm[1].trim();
    if (desc.length > 160) {
      descOver160.push({ rel, len: desc.length, desc });
    }
  }
});

console.log(`Total pages with title > 60: ${titleOver60.length}`);
console.log('Sample titles > 60:');
titleOver60.slice(0, 10).forEach(x => console.log(`[${x.len} chars] ${x.rel}: "${x.title}"`));

console.log(`\nTotal pages with description > 160: ${descOver160.length}`);
console.log('Sample descriptions > 160:');
descOver160.slice(0, 10).forEach(x => console.log(`[${x.len} chars] ${x.rel}: "${x.desc}"`));

