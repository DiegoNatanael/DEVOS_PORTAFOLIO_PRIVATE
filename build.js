#!/usr/bin/env node
/**
 * BUILD SCRIPT — Minify + Obfuscate for Production
 * 
 * Usage: node build.js
 * Output: dist/ folder (ready to deploy)
 * 
 * What it does:
 *   1. Minifies all CSS (clean-css)
 *   2. Minifies + obfuscates all JS (terser + javascript-obfuscator)
 *   3. Minifies all HTML (html-minifier-terser)
 *   4. Injects anti-devtools script into HTML files
 *   5. Copies public assets as-is
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DIST = path.join(__dirname, 'dist');
const SRC_OS = path.join(__dirname, 'os');
const SRC_PORTFOLIO = path.join(__dirname, 'portfolio');
const SRC_PUBLIC = path.join(__dirname, 'public');

// ---- Anti-devtools script (injected into HTML) ----
const ANTI_DEVTOOLS = `<script>
(function(){
  // Disable right-click context menu
  document.addEventListener('contextmenu',function(e){e.preventDefault();});
  // Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
  document.addEventListener('keydown',function(e){
    if(e.key==='F12')e.preventDefault();
    if(e.ctrlKey&&e.shiftKey&&['I','J','C'].includes(e.key))e.preventDefault();
    if(e.ctrlKey&&e.key==='u')e.preventDefault();
  });
  // Detect devtools open (debugger trap)
  (function loop(){
    const start=performance.now();
    debugger;
    if(performance.now()-start>100){
      document.body.innerHTML='<div style="display:flex;height:100vh;align-items:center;justify-content:center;background:#000;color:#ff0040;font-family:monospace;font-size:1.2rem;">Access Denied</div>';
    }
    setTimeout(loop,1000);
  })();
})();
</script>`;

// ---- Helpers ----
function ensureDir(dir) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src, dest) {
    ensureDir(dest);
    for (const entry of fs.readdirSync(src)) {
        const srcPath = path.join(src, entry);
        const destPath = path.join(dest, entry);
        if (fs.statSync(srcPath).isDirectory()) {
            copyDir(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

function minifyCSS(inputPath, outputPath) {
    const cmd = `npx cleancss -o "${outputPath}" "${inputPath}"`;
    execSync(cmd, { cwd: __dirname, stdio: 'pipe' });
    const orig = fs.statSync(inputPath).size;
    const mini = fs.statSync(outputPath).size;
    const pct = ((1 - mini / orig) * 100).toFixed(1);
    console.log(`  CSS: ${path.basename(inputPath)} → ${orig} → ${mini} bytes (${pct}% smaller)`);
}

function minifyJS(inputPath, outputPath) {
    // Step 1: Minify with terser
    const tempPath = outputPath.replace('.js', '.terser.js');
    const terserCmd = `npx terser "${inputPath}" --compress --mangle --output "${tempPath}"`;
    execSync(terserCmd, { cwd: __dirname, stdio: 'pipe' });

    // Step 2: Obfuscate with javascript-obfuscator
    const obfCmd = `npx javascript-obfuscator "${tempPath}" --output "${outputPath}" --compact true --control-flow-flattening true --control-flow-flattening-threshold 0.4 --dead-code-injection false --string-array true --string-array-encoding rc4 --string-array-threshold 0.5 --self-defending false --disable-console-output true`;
    execSync(obfCmd, { cwd: __dirname, stdio: 'pipe' });

    // Clean up temp
    if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);

    const orig = fs.statSync(inputPath).size;
    const final = fs.statSync(outputPath).size;
    console.log(`  JS:  ${path.basename(inputPath)} → ${orig} → ${final} bytes (obfuscated)`);
}

function minifyHTML(inputPath, outputPath) {
    // Read, inject anti-devtools before </body>
    let html = fs.readFileSync(inputPath, 'utf-8');
    html = html.replace('</body>', ANTI_DEVTOOLS + '\n</body>');

    // Preserve <pre> content, collapse everything else
    const preBlocks = [];
    html = html.replace(/<pre[\s\S]*?<\/pre>/gi, (match) => {
        preBlocks.push(match);
        return `__PRE_BLOCK_${preBlocks.length - 1}__`;
    });

    // Collapse whitespace and remove comments
    html = html
        .replace(/<!--[\s\S]*?-->/g, '')  // remove HTML comments
        .replace(/\s+/g, ' ')             // collapse whitespace
        .replace(/>\s+</g, '><')          // remove space between tags
        .trim();

    // Restore <pre> blocks
    preBlocks.forEach((block, i) => {
        html = html.replace(`__PRE_BLOCK_${i}__`, block);
    });

    fs.writeFileSync(outputPath, html, 'utf-8');

    const orig = fs.statSync(inputPath).size;
    const mini = fs.statSync(outputPath).size;
    const pct = ((1 - mini / orig) * 100).toFixed(1);
    console.log(`  HTML: ${path.basename(inputPath)} → ${orig} → ${mini} bytes (${pct}% smaller)`);
}

// ---- Main ----
console.log('\n🔨 Building production bundle...\n');

// Clean dist
if (fs.existsSync(DIST)) fs.rmSync(DIST, { recursive: true });
ensureDir(DIST);
ensureDir(path.join(DIST, 'os'));
ensureDir(path.join(DIST, 'portfolio'));
ensureDir(path.join(DIST, 'public'));

// ---- Root Redirect ----
fs.copyFileSync(path.join(__dirname, 'index.html'), path.join(DIST, 'index.html'));
console.log('📄 Root: Redirect index.html copied to dist/');

// ---- OS folder ----
console.log('📁 os/');
minifyCSS(path.join(SRC_OS, 'style.css'), path.join(DIST, 'os', 'style.css'));
minifyJS(path.join(SRC_OS, 'os_logic.js'), path.join(DIST, 'os', 'os_logic.js'));
minifyJS(path.join(SRC_OS, 'three-bg.js'), path.join(DIST, 'os', 'three-bg.js'));
minifyJS(path.join(SRC_OS, 'terminal.js'), path.join(DIST, 'os', 'terminal.js'));
minifyHTML(path.join(SRC_OS, 'index.html'), path.join(DIST, 'os', 'index.html'));

// ---- Portfolio folder ----
console.log('\n📁 portfolio/');
ensureDir(path.join(DIST, 'portfolio', 'css'));
ensureDir(path.join(DIST, 'portfolio', 'js'));

// Minify all modular CSS
const portfolioStyles = fs.readdirSync(path.join(SRC_PORTFOLIO, 'css'));
for (const f of portfolioStyles) {
    if (f.endsWith('.css')) {
        minifyCSS(path.join(SRC_PORTFOLIO, 'css', f), path.join(DIST, 'portfolio', 'css', f));
    }
}

// Copy/Minify JS (main.js and components folder)
minifyJS(path.join(SRC_PORTFOLIO, 'js', 'main.js'), path.join(DIST, 'portfolio', 'js', 'main.js'));
copyDir(path.join(SRC_PORTFOLIO, 'js', 'components'), path.join(DIST, 'portfolio', 'js', 'components'));

// Minify HTML
minifyHTML(path.join(SRC_PORTFOLIO, 'index.html'), path.join(DIST, 'portfolio', 'index.html'));

// Copy fonts
if (fs.existsSync(path.join(SRC_PORTFOLIO, 'fonts'))) {
    copyDir(path.join(SRC_PORTFOLIO, 'fonts'), path.join(DIST, 'portfolio', 'fonts'));
}

// ---- Public folder (just copy) ----
console.log('\n📁 public/');
copyDir(SRC_PUBLIC, path.join(DIST, 'public'));
console.log('  Copied all assets');

// ---- Summary ----
const srcSize = [SRC_OS, SRC_PORTFOLIO, SRC_PUBLIC]
    .flatMap(dir => fs.readdirSync(dir).map(f => path.join(dir, f)))
    .filter(f => fs.statSync(f).isFile())
    .reduce((sum, f) => sum + fs.statSync(f).size, 0);

const distSize = [path.join(DIST, 'os'), path.join(DIST, 'portfolio'), path.join(DIST, 'public')]
    .flatMap(dir => fs.readdirSync(dir).map(f => path.join(dir, f)))
    .filter(f => fs.statSync(f).isFile())
    .reduce((sum, f) => sum + fs.statSync(f).size, 0);

console.log(`\n✅ Build complete!`);
console.log(`   Source: ${(srcSize / 1024).toFixed(1)} KB`);
console.log(`   Dist:   ${(distSize / 1024).toFixed(1)} KB`);
console.log(`   Deploy the dist/ folder to your hosting.\n`);
