// ============================================
// three-bg.js — Flowing Wireframe Terrain
// Clean grid mesh that undulates like a digital ocean
// ============================================

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById('bg-canvas'),
    antialias: true,
    alpha: false
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x050608, 1);

// ================================================
// WAVE GRID — Wireframe plane
// ================================================
const gridW = 80;
const gridH = 50;
const planeGeo = new THREE.PlaneGeometry(40, 25, gridW, gridH);

// Rotate plane to lie flat (XZ plane)
planeGeo.rotateX(-Math.PI / 2);

// Store original positions
const planePos = planeGeo.attributes.position;
const baseY = new Float32Array(planePos.count);
const baseX = new Float32Array(planePos.count);
const baseZ = new Float32Array(planePos.count);

for (let i = 0; i < planePos.count; i++) {
    baseX[i] = planePos.getX(i);
    baseY[i] = planePos.getY(i);
    baseZ[i] = planePos.getZ(i);
}

// Wireframe material — the main visible grid
const wireMat = new THREE.MeshBasicMaterial({
    color: 0x1a6aa5,
    wireframe: true,
    transparent: true,
    opacity: 0.35,
});

const wireMesh = new THREE.Mesh(planeGeo, wireMat);
scene.add(wireMesh);

// ================================================
// SECOND LAYER — Slightly offset grid for depth
// ================================================
const planeGeo2 = new THREE.PlaneGeometry(50, 30, 50, 30);
planeGeo2.rotateX(-Math.PI / 2);

const planePos2 = planeGeo2.attributes.position;
const baseX2 = new Float32Array(planePos2.count);
const baseZ2 = new Float32Array(planePos2.count);

for (let i = 0; i < planePos2.count; i++) {
    baseX2[i] = planePos2.getX(i);
    baseZ2[i] = planePos2.getZ(i);
}

const wireMat2 = new THREE.MeshBasicMaterial({
    color: 0x0e3460,
    wireframe: true,
    transparent: true,
    opacity: 0.15,
});

const wireMesh2 = new THREE.Mesh(planeGeo2, wireMat2);
wireMesh2.position.y = -1.5;
scene.add(wireMesh2);

// ================================================
// ACCENT LINES — Bright horizontal scan lines
// ================================================
const lineCount = 5;
const lineGroup = new THREE.Group();

for (let l = 0; l < lineCount; l++) {
    const linePoints = [];
    const segments = 200;
    for (let s = 0; s <= segments; s++) {
        const x = (s / segments) * 40 - 20;
        linePoints.push(new THREE.Vector3(x, 0, 0));
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
    const lineMat = new THREE.LineBasicMaterial({
        color: 0x3daee9,
        transparent: true,
        opacity: 0.6,
    });
    const line = new THREE.Line(lineGeo, lineMat);
    line.userData = {
        baseZ: (l - (lineCount - 1) / 2) * 5,
        segments: segments,
    };
    lineGroup.add(line);
}
scene.add(lineGroup);

// ================================================
// GLOW POINTS — Bright dots at wave peaks
// ================================================
const glowCount = 200;
const glowGeo = new THREE.BufferGeometry();
const glowPositions = new Float32Array(glowCount * 3);

// Randomly sample positions on the grid
for (let i = 0; i < glowCount; i++) {
    const i3 = i * 3;
    glowPositions[i3] = (Math.random() - 0.5) * 36;
    glowPositions[i3 + 1] = 0;
    glowPositions[i3 + 2] = (Math.random() - 0.5) * 22;
}

glowGeo.setAttribute('position', new THREE.BufferAttribute(glowPositions, 3));

const glowMat = new THREE.PointsMaterial({
    size: 0.12,
    color: 0x6ee7ef,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
});

const glowMesh = new THREE.Points(glowGeo, glowMat);
scene.add(glowMesh);

// ================================================
// DISTANT STARS
// ================================================
const starsCount = 300;
const starsGeo = new THREE.BufferGeometry();
const starsPositions = new Float32Array(starsCount * 3);

for (let i = 0; i < starsCount; i++) {
    starsPositions[i * 3] = (Math.random() - 0.5) * 80;
    starsPositions[i * 3 + 1] = Math.random() * 20 + 5;
    starsPositions[i * 3 + 2] = (Math.random() - 0.5) * 80;
}

starsGeo.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3));

const starsMat = new THREE.PointsMaterial({
    size: 0.06,
    color: 0x445577,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
});

scene.add(new THREE.Points(starsGeo, starsMat));

// ================================================
// FOG — depth fade
// ================================================
scene.fog = new THREE.FogExp2(0x050608, 0.04);

// ================================================
// CAMERA POSITION
// ================================================
camera.position.set(0, 5.5, 14);
camera.lookAt(0, 0, -2);

// ================================================
// MOUSE
// ================================================
let mouseX = 0;
let mouseY = 0;
let smoothMX = 0;
let smoothMY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) - 0.5;
    mouseY = (e.clientY / window.innerHeight) - 0.5;
});

// ================================================
// WAVE FUNCTION
// ================================================
function waveHeight(x, z, t) {
    let h = 0;
    // Broad swell
    h += Math.sin(x * 0.25 + t * 0.35) * Math.cos(z * 0.2 + t * 0.25) * 1.2;
    // Medium waves
    h += Math.sin(x * 0.6 - t * 0.5 + z * 0.4) * 0.5;
    // Fine ripple
    h += Math.sin(x * 1.2 + t * 0.9) * Math.sin(z * 0.9 - t * 0.6) * 0.2;
    // Diagonal
    h += Math.cos((x + z) * 0.35 + t * 0.4) * 0.6;
    return h;
}

// ================================================
// ANIMATION
// ================================================
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smooth mouse
    smoothMX += (mouseX - smoothMX) * 0.03;
    smoothMY += (mouseY - smoothMY) * 0.03;

    // Camera parallax
    camera.position.x = smoothMX * 4;
    camera.position.y = 5.5 + smoothMY * -2;
    camera.lookAt(smoothMX * 1.5, 0, -2);

    // --- Update main grid ---
    for (let i = 0; i < planePos.count; i++) {
        const x = baseX[i];
        const z = baseZ[i];
        const h = waveHeight(x, z, t);
        planePos.setY(i, h);
    }
    planePos.needsUpdate = true;
    planeGeo.computeVertexNormals();

    // --- Update background grid ---
    for (let i = 0; i < planePos2.count; i++) {
        const x = baseX2[i];
        const z = baseZ2[i];
        const h = waveHeight(x * 0.8, z * 0.8, t * 0.6) * 0.6;
        planePos2.setY(i, h);
    }
    planePos2.needsUpdate = true;

    // --- Update accent lines ---
    lineGroup.children.forEach((line) => {
        const posArr = line.geometry.attributes.position.array;
        const segs = line.userData.segments;
        const bz = line.userData.baseZ;

        for (let s = 0; s <= segs; s++) {
            const x = (s / segs) * 40 - 20;
            const z = bz;
            const h = waveHeight(x, z, t);
            posArr[s * 3] = x;
            posArr[s * 3 + 1] = h + 0.05;
            posArr[s * 3 + 2] = z;
        }
        line.geometry.attributes.position.needsUpdate = true;
    });

    // --- Update glow points ---
    const glowPos = glowGeo.attributes.position;
    for (let i = 0; i < glowCount; i++) {
        const x = glowPositions[i * 3];
        const z = glowPositions[i * 3 + 2];
        const h = waveHeight(x, z, t);
        glowPos.setY(i, h + 0.1);
    }
    glowPos.needsUpdate = true;

    // Pulse glow brightness
    glowMat.opacity = 0.5 + Math.sin(t * 2) * 0.3;

    // Subtle wire color shift
    const hue = (Math.sin(t * 0.1) * 0.02) + 0.57; // stays in blue range
    wireMat.color.setHSL(hue, 0.65, 0.35);

    renderer.render(scene, camera);
}

animate();

// ================================================
// RESIZE
// ================================================
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});