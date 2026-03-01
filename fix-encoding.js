const fs = require('fs');

const files = [
    'os/index.html', 'os/style.css', 'os/terminal.js',
    'portfolio/index.html', 'portfolio/style.css', 'portfolio/script.js'
];

// UTF-8 bytes for common chars:
// — (em dash): E2 80 94
// ’ (right quote): E2 80 99
// “ (left quote): E2 80 9C
// ” (right quote): E2 80 9D
// • (bullet): E2 80 A2

// When these bytes are misinterpreted as Windows-1252 and re-saved as UTF-8:
// E2 -> â (\u00E2)
// 80 -> € (\u20AC)
// 94 -> ” (\u201D)
// 99 -> ™ (\u2122)
// 9C -> œ (\u0153)
// 9D ->  (\u009D - often control char or replacement)
// A2 -> ¢ (\u00A2)

const replacements = [
    // â€” -> —
    [/\u00E2\u20AC\u201D/g, '\u2014'],
    // â€™ -> ’
    [/\u00E2\u20AC\u2122/g, '\u2019'],
    // â€œ -> “
    [/\u00E2\u20AC\u0153/g, '\u201C'],
    // â€ -> ” (This one is tricky, 0x9D might be \u009D)
    [/\u00E2\u20AC\u009D/g, '\u201D'],
    // â€¢ -> •
    [/\u00E2\u20AC\u00A2/g, '\u2022'],
];

let count = 0;

for (const f of files) {
    if (!fs.existsSync(f)) continue;
    let text = fs.readFileSync(f, 'utf-8');
    let original = text;

    for (const [pattern, replacement] of replacements) {
        text = text.replace(pattern, replacement);
    }

    // Fallback: Fix specific broken strings I saw in logs
    text = text.replace(/â€”/g, '—');
    text = text.replace(/â€™/g, '’');

    if (text !== original) {
        fs.writeFileSync(f, text, 'utf-8');
        console.log(`FIXED: ${f}`);
        count++;
    } else {
        console.log(`Clean: ${f}`);
    }
}
console.log(`Modified ${count} files.`);
