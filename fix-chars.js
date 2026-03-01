const fs = require('fs');
const path = require('path');

const files = [
    'os/index.html', 'os/style.css', 'os/terminal.js',
    'portfolio/index.html', 'portfolio/style.css', 'portfolio/script.js'
];

let fixedCount = 0;

for (const f of files) {
    if (!fs.existsSync(f)) continue;

    let text = fs.readFileSync(f, 'utf-8');
    const original = text;
    const ext = path.extname(f);

    // 1. FIX MOJIBAKE (Double-encoded UTF-8)
    // Common pattern: â€” (â€”) -> —
    // We target the literal string patterns seen in the error
    text = text.replace(/â€”/g, '—');
    text = text.replace(/\u00E2\u20AC\u201D/g, '—'); // Exact hex for â€”
    text = text.replace(/â€™/g, '’');
    text = text.replace(/\u00E2\u20AC\u2122/g, '’'); // Exact hex for â€™
    text = text.replace(/â€œ/g, '“');
    text = text.replace(/â€/g, '”');

    // 2. CONVERT TO SAFE ENTITIES (Encoding-proof)
    if (ext === '.html') {
        text = text.replace(/—/g, '&mdash;');
        text = text.replace(/–/g, '&ndash;');
        text = text.replace(/’/g, '&rsquo;');
        text = text.replace(/‘/g, '&lsquo;');
        text = text.replace(/“/g, '&ldquo;');
        text = text.replace(/”/g, '&rdquo;');
        text = text.replace(/•/g, '&bull;');
        text = text.replace(/©/g, '&copy;');
        text = text.replace(/…/g, '&hellip;');
    } else if (ext === '.js') {
        // Use Javascript unicode escapes
        text = text.replace(/—/g, '\\u2014');
        text = text.replace(/–/g, '\\u2013');
        text = text.replace(/’/g, '\\u2019');
        text = text.replace(/‘/g, '\\u2018');
        text = text.replace(/“/g, '\\u201C');
        text = text.replace(/”/g, '\\u201D');
        text = text.replace(/•/g, '\\u2022');
        text = text.replace(/©/g, '\\u00A9');
        text = text.replace(/…/g, '\\u2026');
    } else if (ext === '.css') {
        // Use CSS escapes (backslash + hex + space)
        text = text.replace(/—/g, '\\2014 ');
        text = text.replace(/–/g, '\\2013 ');
        text = text.replace(/’/g, '\\2019 ');
        text = text.replace(/“/g, '\\201C ');
        text = text.replace(/”/g, '\\201D ');
        text = text.replace(/•/g, '\\2022 ');
    }

    if (text !== original) {
        fs.writeFileSync(f, text, 'utf-8');
        console.log(`FIXED: ${f}`);
        fixedCount++;
    } else {
        console.log(`Clean: ${f}`);
    }
}

console.log(`\nScript finished. Updated ${fixedCount} files.`);
