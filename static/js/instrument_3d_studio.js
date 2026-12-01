/**
 * SoundCraft 3D Studio Engine — Photorealistic Luthier & Precision Hardware Edition
 * Built with Three.js PBR Materials, Procedural Wood/Metal/Skin Bump & Roughness Maps,
 * Sculpted Lathe & Bezier Geometries, Studio Lighting & Scroll-Scrubbed Exploded Views.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function smoothStepRange(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
}

/* ============================================================================
 * PROCEDURAL HIGH-RES PBR TEXTURE GENERATORS (Wood Grain, Sunburst, Metal, Skin)
 * ============================================================================ */

function createWoodTextures(baseRgb, grainRgb, { vertical = true, ringContrast = 0.25, glossiness = 0.22 } = {}) {
    const size = 512;
    const diffCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    diffCanvas.width = bumpCanvas.width = size;
    diffCanvas.height = bumpCanvas.height = size;
    const dCtx = diffCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    dCtx.fillStyle = baseRgb;
    dCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Subtle organic wood fibers & cathedral grain
    for (let i = 0; i < 420; i++) {
        const pos = Math.random() * size;
        const width = 0.6 + Math.random() * 2.4;
        const alpha = (0.04 + Math.random() * ringContrast).toFixed(3);
        dCtx.strokeStyle = grainRgb.replace('ALPHA', alpha);
        dCtx.lineWidth = width;

        const bVal = Math.floor(110 + Math.random() * 40);
        bCtx.strokeStyle = `rgba(${bVal},${bVal},${bVal},0.35)`;
        bCtx.lineWidth = width;

        dCtx.beginPath();
        bCtx.beginPath();
        if (vertical) {
            dCtx.moveTo(pos, 0);
            bCtx.moveTo(pos, 0);
            const curve = (Math.random() - 0.5) * 18;
            dCtx.bezierCurveTo(pos + curve, size * 0.33, pos - curve, size * 0.66, pos + (Math.random() - 0.5) * 6, size);
            bCtx.bezierCurveTo(pos + curve, size * 0.33, pos - curve, size * 0.66, pos + (Math.random() - 0.5) * 6, size);
        } else {
            dCtx.moveTo(0, pos);
            bCtx.moveTo(0, pos);
            const curve = (Math.random() - 0.5) * 18;
            dCtx.bezierCurveTo(size * 0.33, pos + curve, size * 0.66, pos - curve, size, pos);
            bCtx.bezierCurveTo(size * 0.33, pos + curve, size * 0.66, pos - curve, size, pos);
        }
        dCtx.stroke();
        bCtx.stroke();
    }

    const map = new THREE.CanvasTexture(diffCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

    return { map, bumpMap, roughness: glossiness };
}

function createSunburstTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(size * 0.5, size * 0.55, 35, size * 0.5, size * 0.52, size * 0.54);
    grad.addColorStop(0.0, '#f59e0b');
    grad.addColorStop(0.36, '#d97706');
    grad.addColorStop(0.62, '#991b1b');
    grad.addColorStop(0.84, '#2a0905');
    grad.addColorStop(1.0, '#0c0503');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Fine alder wood grain underneath lacquer
    ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 260; i++) {
        const x = Math.random() * size;
        ctx.strokeStyle = `rgba(120, 60, 20, ${(0.06 + Math.random() * 0.14).toFixed(2)})`;
        ctx.lineWidth = 1 + Math.random() * 2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 12, size * 0.3, x - 12, size * 0.7, x, size);
        ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createHammeredMetalTexture(baseHex, highlightHex) {
    const size = 512;
    const dCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    dCanvas.width = bCanvas.width = size;
    dCanvas.height = bCanvas.height = size;
    const dCtx = dCanvas.getContext('2d');
    const bCtx = bCanvas.getContext('2d');

    dCtx.fillStyle = baseHex;
    dCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 950; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 4 + Math.random() * 11;
        const g = bCtx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(30,30,30,0.65)');
        g.addColorStop(0.8, 'rgba(170,170,170,0.4)');
        g.addColorStop(1, 'rgba(128,128,128,0)');
        bCtx.fillStyle = g;
        bCtx.beginPath();
        bCtx.arc(x, y, r, 0, Math.PI * 2);
        bCtx.fill();

        dCtx.fillStyle = highlightHex;
        dCtx.beginPath();
        dCtx.arc(x - 1, y - 1, r * 0.55, 0, Math.PI * 2);
        dCtx.fill();
    }

    const map = new THREE.CanvasTexture(dCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;

    const bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    return { map, bumpMap };
}

function createCymbalLatheTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    const bump = document.createElement('canvas');
    canvas.width = bump.width = size;
    canvas.height = bump.height = size;
    const ctx = canvas.getContext('2d');
    const bCtx = bump.getContext('2d');

    const grad = ctx.createRadialGradient(256, 256, 15, 256, 256, 256);
    grad.addColorStop(0, '#fde68a');
    grad.addColorStop(0.25, '#d97706');
    grad.addColorStop(0.7, '#b45309');
    grad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Fine tonal lathe grooves
    for (let r = 18; r < 252; r += 3) {
        ctx.strokeStyle = `rgba(255, 235, 175, ${(0.05 + (r % 6 === 0 ? 0.14 : 0.04)).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(256, 256, r, 0, Math.PI * 2);
        ctx.stroke();

        bCtx.strokeStyle = r % 6 === 0 ? '#a8a8a8' : '#585858';
        bCtx.lineWidth = 1.2;
        bCtx.beginPath();
        bCtx.arc(256, 256, r, 0, Math.PI * 2);
        bCtx.stroke();
    }

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(bump);
    return { map, bumpMap };
}

function createTablaPudiTexture(offsetX = 0, syahiRadiusRatio = 0.38) {
    const size = 512;
    const canvas = document.createElement('canvas');
    const bump = document.createElement('canvas');
    canvas.width = bump.width = size;
    canvas.height = bump.height = size;
    const ctx = canvas.getContext('2d');
    const bCtx = bump.getContext('2d');

    // Warm natural goat-skin gradient
    const skinGrad = ctx.createRadialGradient(256, 256, 40, 256, 256, 256);
    skinGrad.addColorStop(0, '#f4ebd9');
    skinGrad.addColorStop(0.78, '#e6d8bd');
    skinGrad.addColorStop(0.86, '#cbb793');
    skinGrad.addColorStop(1, '#a9916d');
    ctx.fillStyle = skinGrad;
    ctx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#858585';
    bCtx.fillRect(0, 0, size, size);

    // Chanti outer rim ring
    ctx.strokeStyle = 'rgba(130, 95, 58, 0.45)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 256, 206, 0, Math.PI * 2);
    ctx.stroke();

    // Syahi layered iron-paste concentric center
    const sx = 256 + offsetX * 256;
    const sy = 256;
    const sr = syahiRadiusRatio * 256;
    const syahiGrad = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
    syahiGrad.addColorStop(0, '#0a0a0c');
    syahiGrad.addColorStop(0.82, '#16161a');
    syahiGrad.addColorStop(0.95, '#252329');
    syahiGrad.addColorStop(1, 'rgba(30,28,32,0)');
    ctx.fillStyle = syahiGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();

    // Subtle concentric paste rings in bump & diffuse
    for (let ring = 0.25; ring < 0.95; ring += 0.14) {
        ctx.strokeStyle = 'rgba(255,255,255,0.035)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, sr * ring, 0, Math.PI * 2);
        ctx.stroke();

        bCtx.strokeStyle = '#999';
        bCtx.lineWidth = 3;
        bCtx.beginPath();
        bCtx.arc(sx, sy, sr * ring, 0, Math.PI * 2);
        bCtx.stroke();
    }

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(bump);
    return { map, bumpMap };
}

function createDrumResonantHeadTexture(title, subtitle) {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(256, 256, 15, 256, 256, 256);
    grad.addColorStop(0, '#18181b');
    grad.addColorStop(0.85, '#09090b');
    grad.addColorStop(1, '#020203');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, 185, 0, Math.PI * 2);
    ctx.stroke();

    // Port hole graphic (mic hole)
    ctx.fillStyle = '#000';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(348, 336, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText(title, 256, 232);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 19px monospace';
    ctx.fillText(subtitle, 256, 274);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/* ============================================================================
 * 1. ACOUSTIC GUITAR (INS001 — Yamaha Master Luthier Dreadnought)
 * ============================================================================ */
function buildAcousticGuitar() {
    const root = new THREE.Group();

    const spruceTex = createWoodTextures('#dfb070', 'rgba(135, 78, 28, ALPHA)', { vertical: true, ringContrast: 0.16, glossiness: 0.18 });
    const mahoganyTex = createWoodTextures('#4e1b0f', 'rgba(24, 6, 3, ALPHA)', { vertical: true, ringContrast: 0.35, glossiness: 0.16 });
    const rosewoodTex = createWoodTextures('#24120c', 'rgba(10, 4, 2, ALPHA)', { vertical: true, ringContrast: 0.3, glossiness: 0.38 });

    const spruceMat = new THREE.MeshPhysicalMaterial({
        map: spruceTex.map, bumpMap: spruceTex.bumpMap, bumpScale: 0.008,
        roughness: 0.20, metalness: 0.02, clearcoat: 0.92, clearcoatRoughness: 0.08
    });
    const mahoganyMat = new THREE.MeshPhysicalMaterial({
        map: mahoganyTex.map, bumpMap: mahoganyTex.bumpMap, bumpScale: 0.012,
        roughness: 0.22, metalness: 0.03, clearcoat: 0.88, clearcoatRoughness: 0.10
    });
    const rosewoodMat = new THREE.MeshStandardMaterial({
        map: rosewoodTex.map, bumpMap: rosewoodTex.bumpMap, bumpScale: 0.01, roughness: 0.44
    });
    const bindingMat = new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.22, clearcoat: 0.7 });
    const tortoiseMat = new THREE.MeshPhysicalMaterial({ color: 0x3b0b07, roughness: 0.14, clearcoat: 1.0, reflectivity: 0.9 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.14, metalness: 0.96 });
    const brassStringMat = new THREE.MeshStandardMaterial({ color: 0xd9a05b, roughness: 0.18, metalness: 0.94 });
    const steelStringMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.96 });
    const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xfafafa, roughness: 0.12, iridescence: 0.8, clearcoat: 1.0 });

    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(0, -1.26);
    bodyShape.bezierCurveTo(0.86, -1.26, 1.04, -0.66, 0.78, -0.22);
    bodyShape.bezierCurveTo(0.58, 0.08, 0.42, 0.16, 0.56, 0.44);
    bodyShape.bezierCurveTo(0.73, 0.80, 0.50, 1.16, 0.14, 1.22);
    bodyShape.lineTo(-0.14, 1.22);
    bodyShape.bezierCurveTo(-0.50, 1.16, -0.73, 0.80, -0.56, 0.44);
    bodyShape.bezierCurveTo(-0.42, 0.16, -0.58, 0.08, -0.78, -0.22);
    bodyShape.bezierCurveTo(-1.04, -0.66, -0.86, -1.26, 0, -1.26);

    // Resonator Back & Sides
    const bodyBackGroup = new THREE.Group();
    const backGeo = new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.38, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 5, curveSegments: 48
    });
    backGeo.center();
    const backMesh = new THREE.Mesh(backGeo, mahoganyMat);
    backMesh.position.z = -0.06;
    bodyBackGroup.add(backMesh);

    // Rear cream binding trim + endpin strap button
    const endPin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.06, 16), chromeMat);
    endPin.position.set(0, -1.29, -0.05);
    bodyBackGroup.add(endPin);
    root.add(bodyBackGroup);

    // Spruce Soundboard + Binding + Rosette + Bridge
    const soundboardGroup = new THREE.Group();
    const topGeo = new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.045, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.018, bevelSegments: 4, curveSegments: 48
    });
    topGeo.center();
    const topMesh = new THREE.Mesh(topGeo, spruceMat);
    topMesh.position.z = 0.17;
    soundboardGroup.add(topMesh);

    // Cream ABS Body Purfling Edge Outline
    const edgePts = bodyShape.getPoints(96).map(p => new THREE.Vector3(p.x, p.y, 0.205));
    const edgeCurve = new THREE.CatmullRomCurve3(edgePts, true);
    const bindingTube = new THREE.Mesh(new THREE.TubeGeometry(edgeCurve, 120, 0.018, 8, true), bindingMat);
    soundboardGroup.add(bindingTube);

    // Recessed Soundhole Cavity & Herringbone Rings
    const holeCavity = new THREE.Mesh(new THREE.CircleGeometry(0.285, 64), new THREE.MeshBasicMaterial({ color: 0x070402 }));
    holeCavity.position.set(0, 0.24, 0.207);
    soundboardGroup.add(holeCavity);

    const innerLabel = new THREE.Mesh(
        new THREE.CircleGeometry(0.18, 32),
        new THREE.MeshBasicMaterial({ color: 0x1a120b })
    );
    innerLabel.position.set(0, 0.24, 0.206);
    soundboardGroup.add(innerLabel);

    [0.295, 0.325, 0.35].forEach((r, idx) => {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(r, r + (idx === 1 ? 0.018 : 0.009), 64),
            idx === 1 ? pearlMat : bindingMat
        );
        ring.position.set(0, 0.24, 0.209);
        soundboardGroup.add(ring);
    });

    // Sculpted Teardrop Pickguard
    const pgShape = new THREE.Shape();
    pgShape.moveTo(0.22, 0.32);
    pgShape.bezierCurveTo(0.46, 0.24, 0.62, -0.05, 0.44, -0.36);
    pgShape.bezierCurveTo(0.32, -0.45, 0.21, -0.24, 0.27, -0.03);
    pgShape.bezierCurveTo(0.31, 0.12, 0.29, 0.25, 0.22, 0.32);
    const pgMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(pgShape, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004 }),
        tortoiseMat
    );
    pgMesh.position.z = 0.206;
    soundboardGroup.add(pgMesh);

    // Sculpted Rosewood Belly Bridge + Compensated Bone Saddle + 6 Bridge Pins
    const bridgeWing = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.048), rosewoodMat);
    bridgeWing.position.set(0, -0.58, 0.22);
    soundboardGroup.add(bridgeWing);

    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.038), bindingMat);
    saddle.position.set(0, -0.54, 0.245);
    saddle.rotation.z = -0.04;
    soundboardGroup.add(saddle);

    for (let i = 0; i < 6; i++) {
        const x = -0.14 + i * 0.056;
        const pin = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), pearlMat);
        pin.position.set(x, -0.60, 0.25);
        soundboardGroup.add(pin);
    }
    root.add(soundboardGroup);

    // Contoured Neck, Bound Fretboard, Inlays & Headstock
    const neckGroup = new THREE.Group();
    const neckGeo = new THREE.CylinderGeometry(0.115, 0.132, 1.85, 24, 1, false, 0, Math.PI);
    neckGeo.rotateY(Math.PI / 2);
    const neckBack = new THREE.Mesh(neckGeo, mahoganyMat);
    neckBack.rotation.y = Math.PI / 2;
    neckBack.position.set(0, 1.72, 0.15);
    neckGroup.add(neckBack);

    const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.245, 2.02, 0.032), rosewoodMat);
    fretboard.position.set(0, 1.65, 0.175);
    neckGroup.add(fretboard);

    const boneNut = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.026, 0.04), bindingMat);
    boneNut.position.set(0, 2.66, 0.185);
    neckGroup.add(boneNut);

    const dotFrets = [2, 4, 6, 8, 11, 14];
    for (let f = 0; f < 17; f++) {
        const yPos = 0.68 + f * 0.118;
        const fret = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.24, 10), chromeMat);
        fret.rotation.z = Math.PI / 2;
        fret.position.set(0, yPos, 0.193);
        neckGroup.add(fret);
        if (dotFrets.includes(f)) {
            if (f === 11) {
                [-0.055, 0.055].forEach(dx => {
                    const inlay = new THREE.Mesh(new THREE.CircleGeometry(0.014, 16), pearlMat);
                    inlay.position.set(dx, yPos - 0.058, 0.192);
                    neckGroup.add(inlay);
                });
            } else {
                const inlay = new THREE.Mesh(new THREE.CircleGeometry(0.015, 16), pearlMat);
                inlay.position.set(0, yPos - 0.058, 0.192);
                neckGroup.add(inlay);
            }
        }
    }

    // Slanted Luthier Headstock + Die-Cast Tuning Machines
    const headShape = new THREE.Shape();
    headShape.moveTo(-0.12, 0);
    headShape.lineTo(-0.17, 0.45);
    headShape.quadraticCurveTo(0, 0.50, 0.17, 0.45);
    headShape.lineTo(0.12, 0);
    headShape.closePath();
    const headstock = new THREE.Mesh(
        new THREE.ExtrudeGeometry(headShape, { depth: 0.055, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008 }),
        rosewoodMat
    );
    headstock.position.set(0, 2.65, 0.13);
    headstock.rotation.x = -0.18;
    neckGroup.add(headstock);

    for (let t = 0; t < 3; t++) {
        const yP = 2.75 + t * 0.135;
        [-1, 1].forEach(side => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 16), chromeMat);
            post.rotation.x = Math.PI / 2 - 0.18;
            post.position.set(side * 0.095, yP, 0.175 - t * 0.024);
            neckGroup.add(post);

            const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 16), chromeMat);
            washer.rotation.x = Math.PI / 2 - 0.18;
            washer.position.set(side * 0.095, yP, 0.185 - t * 0.024);
            neckGroup.add(washer);

            const button = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.044, 0.024), pearlMat);
            button.position.set(side * 0.21, yP, 0.13 - t * 0.024);
            neckGroup.add(button);
        });
    }
    root.add(neckGroup);

    // 6 Individual Gauge Strings
    const stringsGroup = new THREE.Group();
    for (let s = 0; s < 6; s++) {
        const xBot = -0.14 + s * 0.056;
        const xTop = -0.092 + s * 0.0368;
        const start = new THREE.Vector3(xBot, -0.54, 0.265);
        const end = new THREE.Vector3(xTop, 2.66, 0.205);
        const dist = start.distanceTo(end);
        const radius = 0.0068 - s * 0.0008;
        const mat = s < 4 ? brassStringMat : steelStringMat;
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dist, 10), mat);
        wire.position.copy(start).add(end).multiplyScalar(0.5);
        wire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
        stringsGroup.add(wire);
    }
    root.add(stringsGroup);

    const container = new THREE.Group();
    root.position.y = -0.78;
    root.scale.setScalar(0.95);
    container.add(root);

    return {
        group: container,
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            bodyBackGroup.position.z = -k * 0.65;
            soundboardGroup.position.z = k * 0.52;
            stringsGroup.position.z = k * 1.15;
            neckGroup.position.y = k * 0.56;
            neckGroup.position.z = -k * 0.14;
        },
        updateIdle: (elapsed) => {
            stringsGroup.position.x = Math.sin(elapsed * 3.0) * 0.002;
        }
    };
}

/* ============================================================================
 * 2. ELECTRIC GUITAR (INS017 — 3-Tone Sunburst Stratocaster Custom)
 * ============================================================================ */
function buildElectricGuitar() {
    const root = new THREE.Group();

    const sunburstTex = createSunburstTexture();
    const mapleTex = createWoodTextures('#e4be84', 'rgba(170, 118, 54, ALPHA)', { vertical: true, ringContrast: 0.15 });
    const rosewoodTex = createWoodTextures('#2c1610', 'rgba(12, 4, 2, ALPHA)', { vertical: true, ringContrast: 0.28 });

    const bodyGlossMat = new THREE.MeshPhysicalMaterial({
        map: sunburstTex, roughness: 0.09, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.03
    });
    const guardMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f1ea, roughness: 0.16, clearcoat: 0.85 });
    const mapleMat = new THREE.MeshPhysicalMaterial({ map: mapleTex.map, bumpMap: mapleTex.bumpMap, bumpScale: 0.006, roughness: 0.25, clearcoat: 0.65 });
    const roseMat = new THREE.MeshStandardMaterial({ map: rosewoodTex.map, bumpMap: rosewoodTex.bumpMap, bumpScale: 0.01, roughness: 0.42 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.12, metalness: 0.98 });
    const creamPlastic = new THREE.MeshStandardMaterial({ color: 0xfef9e7, roughness: 0.32 });
    const poleSteel = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.15, metalness: 0.96 });

    // Strat Double-Cutaway Body
    const s = new THREE.Shape();
    s.moveTo(0, -1.18);
    s.bezierCurveTo(0.75, -1.18, 0.86, -0.58, 0.66, -0.15);
    s.bezierCurveTo(0.56, 0.12, 0.72, 0.56, 0.50, 0.78);
    s.bezierCurveTo(0.36, 0.86, 0.26, 0.42, 0.16, 0.45);
    s.lineTo(-0.16, 0.45);
    s.bezierCurveTo(-0.24, 0.45, -0.35, 1.08, -0.56, 1.05);
    s.bezierCurveTo(-0.74, 1.00, -0.60, 0.35, -0.68, -0.12);
    s.bezierCurveTo(-0.88, -0.58, -0.75, -1.18, 0, -1.18);

    const bodyGroup = new THREE.Group();
    const bodyGeo = new THREE.ExtrudeGeometry(s, {
        depth: 0.23, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.04, bevelSegments: 6, curveSegments: 48
    });
    bodyGeo.center();
    bodyGroup.add(new THREE.Mesh(bodyGeo, bodyGlossMat));

    // Recessed Chrome Output Jack Boat
    const jackBoat = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 16), chromeMat);
    jackBoat.rotation.z = 0.75;
    jackBoat.position.set(0.45, -0.82, 0.15);
    bodyGroup.add(jackBoat);
    root.add(bodyGroup);

    // Sculpted Strat Pickguard + 3 Single Coils w/ Pole Pieces + Tremolo Bridge
    const electronicsGroup = new THREE.Group();
    const pgShape = new THREE.Shape();
    pgShape.moveTo(-0.22, 0.42);
    pgShape.bezierCurveTo(-0.36, 0.32, -0.35, -0.05, -0.25, -0.45);
    pgShape.bezierCurveTo(-0.08, -0.56, 0.36, -0.88, 0.52, -0.70);
    pgShape.bezierCurveTo(0.62, -0.50, 0.45, 0.10, 0.38, 0.42);
    pgShape.bezierCurveTo(0.28, 0.52, -0.05, 0.46, -0.22, 0.42);
    const guardMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(pgShape, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005 }),
        guardMat
    );
    guardMesh.position.z = 0.165;
    electronicsGroup.add(guardMesh);

    // 3 Single-Coil Pickups with 6 Alnico Pole Pieces each!
    const puOffsets = [0.22, -0.04, -0.30];
    puOffsets.forEach((yOff, idx) => {
        const puGrp = new THREE.Group();
        const cover = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.095, 0.042), creamPlastic);
        puGrp.add(cover);
        for (let p = 0; p < 6; p++) {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.048, 12), poleSteel);
            pole.rotation.x = Math.PI / 2;
            pole.position.set(-0.145 + p * 0.058, 0, 0.003);
            puGrp.add(pole);
        }
        puGrp.position.set(0, yOff, 0.195);
        if (idx === 2) puGrp.rotation.z = -0.18;
        electronicsGroup.add(puGrp);
    });

    // 6-Saddle Synchronized Chrome Tremolo Bridge + Whammy Bar
    const bridgePlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.025), chromeMat);
    bridgePlate.position.set(0, -0.60, 0.175);
    electronicsGroup.add(bridgePlate);

    for (let sd = 0; sd < 6; sd++) {
        const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.10, 0.035), chromeMat);
        saddle.position.set(-0.15 + sd * 0.06, -0.56, 0.20);
        electronicsGroup.add(saddle);
    }

    const whammy = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.56, 12), chromeMat);
    whammy.rotation.z = -0.52;
    whammy.rotation.x = 0.22;
    whammy.position.set(0.32, -0.75, 0.25);
    electronicsGroup.add(whammy);

    const whammyTip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.12, 12), creamPlastic);
    whammyTip.rotation.z = -0.52;
    whammyTip.rotation.x = 0.22;
    whammyTip.position.set(0.46, -0.98, 0.30);
    electronicsGroup.add(whammyTip);

    // 3 Strat Top-Hat Knobs + 5-Way Blade Switch
    for (let k = 0; k < 3; k++) {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.058, 24), creamPlastic);
        knob.rotation.x = Math.PI / 2;
        knob.position.set(0.28 + k * 0.068, -0.34 - k * 0.145, 0.20);
        electronicsGroup.add(knob);
    }
    const switchTip = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.06, 0.065), creamPlastic);
    switchTip.position.set(0.35, -0.66, 0.205);
    switchTip.rotation.z = 0.35;
    electronicsGroup.add(switchTip);
    root.add(electronicsGroup);

    // Neck & Contoured 6-Inline Strat Headstock
    const neckGroup = new THREE.Group();
    const neckBackGeo = new THREE.CylinderGeometry(0.11, 0.125, 2.02, 24, 1, false, 0, Math.PI);
    neckBackGeo.rotateY(Math.PI / 2);
    const neckBack = new THREE.Mesh(neckBackGeo, mapleMat);
    neckBack.rotation.y = Math.PI / 2;
    neckBack.position.set(0, 1.48, 0.12);
    neckGroup.add(neckBack);

    const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.238, 1.98, 0.032), roseMat);
    fretboard.position.set(0, 1.48, 0.145);
    neckGroup.add(fretboard);

    const dotFrets = [2, 4, 6, 8, 11, 14, 16];
    for (let f = 0; f < 19; f++) {
        const yP = 0.56 + f * 0.104;
        const fret = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.234, 10), chromeMat);
        fret.rotation.z = Math.PI / 2;
        fret.position.set(0, yP, 0.163);
        neckGroup.add(fret);
        if (dotFrets.includes(f)) {
            const dot = new THREE.Mesh(new THREE.CircleGeometry(0.013, 14), creamPlastic);
            dot.position.set(0, yP - 0.05, 0.162);
            neckGroup.add(dot);
        }
    }

    const headShape = new THREE.Shape();
    headShape.moveTo(-0.11, 0);
    headShape.lineTo(-0.15, 0.58);
    headShape.bezierCurveTo(-0.08, 0.72, 0.14, 0.70, 0.18, 0.50);
    headShape.bezierCurveTo(0.14, 0.34, 0.10, 0.18, 0.11, 0);
    headShape.closePath();
    const headstock = new THREE.Mesh(
        new THREE.ExtrudeGeometry(headShape, { depth: 0.055, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 }),
        mapleMat
    );
    headstock.position.set(0, 2.48, 0.09);
    neckGroup.add(headstock);

    for (let t = 0; t < 6; t++) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.08, 12), chromeMat);
        post.rotation.x = Math.PI / 2;
        post.position.set(-0.09, 2.58 + t * 0.085, 0.14);
        neckGroup.add(post);

        const tuner = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 12), chromeMat);
        tuner.position.set(-0.17, 2.58 + t * 0.085, 0.115);
        tuner.rotation.z = Math.PI / 2;
        neckGroup.add(tuner);
    }
    root.add(neckGroup);

    const stringsGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0052 - i * 0.0005, 0.0052 - i * 0.0005, 3.08, 8), chromeMat);
        wire.position.set(-0.092 + i * 0.0368, 0.96, 0.21);
        stringsGroup.add(wire);
    }
    root.add(stringsGroup);

    const container = new THREE.Group();
    root.position.y = -0.75;
    container.add(root);

    return {
        group: container,
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            bodyGroup.position.z = -k * 0.48;
            electronicsGroup.position.z = k * 0.72;
            stringsGroup.position.z = k * 1.25;
            neckGroup.position.y = k * 0.62;
        },
        updateIdle: (elapsed) => {
            whammy.rotation.z = -0.52 + Math.sin(elapsed * 2.0) * 0.04;
        }
    };
}

/* ============================================================================
 * 3. CONCERT GRAND PIANO (INS002 — Ebony Polyester & Overstrung Golden Harp)
 * ============================================================================ */
function buildGrandPiano() {
    const root = new THREE.Group();

    const spruceTex = createWoodTextures('#d4a35e', 'rgba(130, 80, 32, ALPHA)', { vertical: false, ringContrast: 0.2 });
    const lacquerMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b0c10, roughness: 0.06, metalness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.02
    });
    const goldHarpMat = new THREE.MeshStandardMaterial({ color: 0xd4a448, roughness: 0.24, metalness: 0.90 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.18, metalness: 0.95 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xb86535, roughness: 0.22, metalness: 0.92 });
    const feltMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.92 });
    const soundboardMat = new THREE.MeshStandardMaterial({ map: spruceTex.map, bumpMap: spruceTex.bumpMap, bumpScale: 0.008, roughness: 0.35 });
    const ivoryMat = new THREE.MeshPhysicalMaterial({ color: 0xfefdf7, roughness: 0.18, clearcoat: 0.6 });
    const ebonyKeyMat = new THREE.MeshPhysicalMaterial({ color: 0x101012, roughness: 0.25, clearcoat: 0.5 });

    const wingShape = new THREE.Shape();
    wingShape.moveTo(-1.15, -1.05);
    wingShape.lineTo(1.15, -1.05);
    wingShape.lineTo(1.15, 0.15);
    wingShape.bezierCurveTo(1.15, 0.96, 0.44, 1.46, -0.36, 1.38);
    wingShape.bezierCurveTo(-0.96, 1.32, -1.15, 0.64, -1.15, 0.0);
    wingShape.closePath();

    // Rim & Soundboard & Legs
    const cabinetGroup = new THREE.Group();
    const rimGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.42, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 4, curveSegments: 48
    });
    rimGeo.rotateX(Math.PI / 2);
    const cabinetMesh = new THREE.Mesh(rimGeo, lacquerMat);
    cabinetMesh.position.y = 0.20;
    cabinetGroup.add(cabinetMesh);

    const soundboardFloor = new THREE.Mesh(
        new THREE.ExtrudeGeometry(wingShape, { depth: 0.03, bevelEnabled: false }),
        soundboardMat
    );
    soundboardFloor.rotation.x = Math.PI / 2;
    soundboardFloor.scale.set(0.92, 0.92, 1);
    soundboardFloor.position.set(0, 0.23, -0.02);
    cabinetGroup.add(soundboardFloor);

    // Fluted Tapered Legs with Brass Ferrules & Casters
    const legCoords = [[-0.95, 0.88], [0.95, 0.88], [-0.45, -1.12]];
    legCoords.forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.048, 1.05, 16), lacquerMat);
        leg.position.set(lx, -0.68, lz);
        cabinetGroup.add(leg);
        const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.10, 16), brassMat);
        ferrule.position.set(lx, -1.16, lz);
        cabinetGroup.add(ferrule);
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 16), brassMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(lx, -1.24, lz);
        cabinetGroup.add(wheel);
    });

    const lyre = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.94, 0.07), lacquerMat);
    lyre.position.set(0, -0.68, 0.82);
    cabinetGroup.add(lyre);
    [-0.085, 0, 0.085].forEach(px => {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 0.20), brassMat);
        ped.position.set(px, -1.16, 0.94);
        cabinetGroup.add(ped);
    });
    root.add(cabinetGroup);

    // Golden Cast-Iron Harp Frame + Overstrung Copper Bass Strings + Crimson Felt Dampers
    const harpGroup = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.04, bevelEnabled: false }), goldHarpMat);
    plate.rotation.x = Math.PI / 2;
    plate.scale.set(0.86, 0.86, 1);
    plate.position.set(0, 0.255, -0.05);
    harpGroup.add(plate);

    // Steel Treble Strings
    for (let i = 0; i < 18; i++) {
        const x = -0.82 + i * 0.095;
        const len = 1.65 - (i / 18) * 0.68;
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, len, 6), brassMat);
        str.rotation.x = Math.PI / 2;
        str.position.set(x, 0.285, -len * 0.34 + 0.42);
        harpGroup.add(str);
    }
    // Diagonal Overstrung Copper Bass Strings
    for (let b = 0; b < 8; b++) {
        const start = new THREE.Vector3(-0.92 + b * 0.045, 0.305, 0.52);
        const end = new THREE.Vector3(0.05 + b * 0.055, 0.305, -0.92 + b * 0.04);
        const dist = start.distanceTo(end);
        const bassStr = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, dist, 8), copperMat);
        bassStr.position.copy(start).add(end).multiplyScalar(0.5);
        bassStr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
        harpGroup.add(bassStr);
    }
    // Red Felt Damper Strip + Music Desk
    const feltStrip = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.035, 0.09), feltMat);
    feltStrip.position.set(0, 0.295, 0.62);
    harpGroup.add(feltStrip);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.42, 0.025), lacquerMat);
    desk.position.set(0, 0.46, 0.72);
    desk.rotation.x = -0.32;
    harpGroup.add(desk);
    root.add(harpGroup);

    // 88-Key Realistic Keybed (Beveled Key Fronts + Cheek Blocks + Fallboard Gold Strip)
    const keybedGroup = new THREE.Group();
    const keyBed = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.14, 0.56), lacquerMat);
    keyBed.position.set(0, 0.02, 1.15);
    keybedGroup.add(keyBed);

    [-1.10, 1.10].forEach(cx => {
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.54), lacquerMat);
        cheek.position.set(cx, 0.12, 1.16);
        keybedGroup.add(cheek);
    });

    const goldLogoStrip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.015, 0.01), brassMat);
    goldLogoStrip.position.set(0, 0.165, 0.90);
    keybedGroup.add(goldLogoStrip);

    const numWhite = 32;
    const keyW = 2.06 / numWhite;
    for (let k = 0; k < numWhite; k++) {
        const x = -1.03 + (k + 0.5) * keyW;
        const wKey = new THREE.Mesh(new THREE.BoxGeometry(keyW * 0.87, 0.05, 0.38), ivoryMat);
        wKey.position.set(x, 0.11, 1.22);
        keybedGroup.add(wKey);

        if (k % 7 !== 2 && k % 7 !== 6 && k < numWhite - 1) {
            const bKey = new THREE.Mesh(new THREE.BoxGeometry(keyW * 0.54, 0.065, 0.23), ebonyKeyMat);
            bKey.position.set(x + keyW * 0.5, 0.145, 1.13);
            keybedGroup.add(bKey);
        }
    }
    root.add(keybedGroup);

    // Hinged Gloss Wing Lid + Brass Prop Stick
    const lidGroup = new THREE.Group();
    const lidGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.042, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 4, curveSegments: 48
    });
    lidGeo.rotateX(Math.PI / 2);
    const lidPivot = new THREE.Group();
    lidPivot.position.set(-1.12, 0.24, 0);
    const lidMesh = new THREE.Mesh(lidGeo, lacquerMat);
    lidMesh.position.set(1.12, 0, 0);
    lidPivot.add(lidMesh);
    lidPivot.rotation.z = 0.44;
    lidGroup.add(lidPivot);

    const propStick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.98, 12), brassMat);
    propStick.position.set(0.75, 0.65, 0.25);
    propStick.rotation.z = -0.25;
    lidGroup.add(propStick);
    root.add(lidGroup);

    root.rotation.y = -0.45;

    return {
        group: root,
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            lidGroup.position.y = k * 0.98;
            harpGroup.position.y = k * 0.48;
            keybedGroup.position.z = k * 0.85;
            cabinetGroup.position.y = -k * 0.26;
        },
        updateIdle: (elapsed) => {
            lidPivot.rotation.z = 0.44 + Math.sin(elapsed * 1.1) * 0.02;
        }
    };
}

/* ============================================================================
 * 4. STUDIO DRUM KIT (INS004 — Pearl Midnight Burst Shell Pack w/ Lugs & Cymbals)
 * ============================================================================ */
function buildDrumKit() {
    const root = new THREE.Group();

    const shellTex = createWoodTextures('#0f172a', 'rgba(56, 189, 248, ALPHA)', { vertical: false, ringContrast: 0.14 });
    const cymbalTex = createCymbalLatheTexture();
    const resHeadTex = createDrumResonantHeadTexture('SOUNDCRAFT', 'CUSTOM BIRCH SHELLS');

    const shellMat = new THREE.MeshPhysicalMaterial({
        map: shellTex.map, bumpMap: shellTex.bumpMap, bumpScale: 0.008,
        roughness: 0.12, metalness: 0.48, clearcoat: 1.0, clearcoatRoughness: 0.04
    });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.12, metalness: 0.97 });
    const cymbalMat = new THREE.MeshStandardMaterial({
        map: cymbalTex.map, bumpMap: cymbalTex.bumpMap, bumpScale: 0.012,
        roughness: 0.20, metalness: 0.94, side: THREE.DoubleSide
    });
    const frontHeadMat = new THREE.MeshStandardMaterial({ map: resHeadTex, roughness: 0.35 });
    const coatedHeadMat = new THREE.MeshStandardMaterial({ color: 0xfbf8ef, roughness: 0.65 });
    const darkRubberMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });

    // Kick Drum with 10 Chrome Lugs, Tension Rods, Maple Hoops & Kick Spurs
    const kickGroup = new THREE.Group();
    const kickShell = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.94, 56, 1, true), shellMat);
    kickShell.rotation.x = Math.PI / 2;
    kickGroup.add(kickShell);

    const kickFront = new THREE.Mesh(new THREE.CircleGeometry(0.75, 56), frontHeadMat);
    kickFront.position.z = 0.46;
    kickGroup.add(kickFront);

    const kickBack = new THREE.Mesh(new THREE.CircleGeometry(0.75, 56), coatedHeadMat);
    kickBack.rotation.y = Math.PI;
    kickBack.position.z = -0.46;
    kickGroup.add(kickBack);

    [-0.48, 0.48].forEach(z => {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.036, 16, 56), chromeMat);
        hoop.position.z = z;
        kickGroup.add(hoop);
    });

    // 10 Dual-ended Chrome Lugs around Kick Shell
    for (let l = 0; l < 10; l++) {
        const ang = (l / 10) * Math.PI * 2;
        const lx = Math.cos(ang) * 0.785;
        const ly = Math.sin(ang) * 0.785;
        const lug = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.22), chromeMat);
        lug.position.set(lx, ly, 0);
        lug.rotation.z = ang;
        kickGroup.add(lug);

        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.95, 8), chromeMat);
        rod.rotation.x = Math.PI / 2;
        rod.position.set(lx, ly, 0);
        kickGroup.add(rod);
    }

    // Telescoping Bass Spurs
    [-1, 1].forEach(side => {
        const spur = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.75, 12), chromeMat);
        spur.position.set(side * 0.85, -0.45, 0.28);
        spur.rotation.z = side * -0.58;
        kickGroup.add(spur);
    });
    root.add(kickGroup);

    // Mounted Toms + Floor Tom with Chrome Tom Post & Lugs
    const tomsGroup = new THREE.Group();
    const mountPost = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.46, 14), chromeMat);
    mountPost.position.set(0, 0.90, 0);
    tomsGroup.add(mountPost);

    const tomSpecs = [
        { x: -0.38, y: 1.02, z: 0.14, r: 0.28, h: 0.34, rx: 0.38 },
        { x: 0.38, y: 1.02, z: 0.14, r: 0.32, h: 0.38, rx: 0.38 },
        { x: 1.06, y: 0.02, z: -0.15, r: 0.42, h: 0.64, rx: 0.05 }
    ];
    tomSpecs.forEach((t, idx) => {
        const tg = new THREE.Group();
        tg.add(new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, t.h, 40), shellMat));
        const head = new THREE.Mesh(new THREE.CircleGeometry(t.r * 0.97, 40), coatedHeadMat);
        head.rotation.x = -Math.PI / 2;
        head.position.y = t.h / 2 + 0.006;
        tg.add(head);

        [-t.h / 2, t.h / 2].forEach(ry => {
            const rim = new THREE.Mesh(new THREE.TorusGeometry(t.r, 0.02, 12, 40), chromeMat);
            rim.rotation.x = Math.PI / 2;
            rim.position.y = ry;
            tg.add(rim);
        });
        for (let l = 0; l < 6; l++) {
            const a = (l / 6) * Math.PI * 2;
            const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, t.h * 0.85, 8), chromeMat);
            lug.position.set(Math.cos(a) * (t.r + 0.015), 0, Math.sin(a) * (t.r + 0.015));
            tg.add(lug);
        }
        if (idx === 2) {
            for (let fl = 0; fl < 3; fl++) {
                const a = (fl / 3) * Math.PI * 2 + 0.4;
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.88, 10), chromeMat);
                leg.position.set(Math.cos(a) * (t.r + 0.05), -0.35, Math.sin(a) * (t.r + 0.05));
                tg.add(leg);
            }
        }
        tg.position.set(t.x, t.y, t.z);
        tg.rotation.x = t.rx;
        tomsGroup.add(tg);
    });
    root.add(tomsGroup);

    // Chrome Snare Drum on Double-Braced Tripod Stand
    const snareGroup = new THREE.Group();
    snareGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 40), chromeMat));
    const snareHead = new THREE.Mesh(new THREE.CircleGeometry(0.35, 40), coatedHeadMat);
    snareHead.rotation.x = -Math.PI / 2;
    snareHead.position.y = 0.115;
    snareGroup.add(snareHead);
    const snareShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.72, 12), chromeMat);
    snareShaft.position.y = -0.42;
    snareGroup.add(snareShaft);
    for (let fl = 0; fl < 3; fl++) {
        const a = (fl / 3) * Math.PI * 2;
        const tripodLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.48, 10), chromeMat);
        tripodLeg.position.set(Math.cos(a) * 0.18, -0.78, Math.sin(a) * 0.18);
        tripodLeg.rotation.z = Math.cos(a) * -0.7;
        tripodLeg.rotation.x = Math.sin(a) * 0.7;
        snareGroup.add(tripodLeg);
    }
    snareGroup.position.set(-0.98, 0.28, -0.35);
    root.add(snareGroup);

    // Hammered Lathe Cymbals with Raised Bell Domes, Wingnuts & Tripod Boom Stands
    const cymbalsGroup = new THREE.Group();
    const cymSpecs = [
        { x: -1.18, y: 1.38, z: -0.05, r: 0.48, rz: -0.24 },
        { x: 1.25, y: 1.28, z: -0.10, r: 0.58, rz: 0.20 },
        { x: -1.48, y: 0.85, z: -0.45, r: 0.36, rz: 0 }
    ];
    cymSpecs.forEach(c => {
        const cg = new THREE.Group();
        const disc = new THREE.Mesh(new THREE.ConeGeometry(c.r, 0.045, 48, 1, true), cymbalMat);
        cg.add(disc);
        const bell = new THREE.Mesh(new THREE.SphereGeometry(c.r * 0.18, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cymbalMat);
        bell.position.y = 0.012;
        cg.add(bell);
        const felt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 16), darkRubberMat);
        felt.position.y = 0.048;
        cg.add(felt);

        const standHeight = c.y + 0.75;
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, standHeight, 12), chromeMat);
        stand.position.y = -standHeight / 2;
        cg.add(stand);
        cg.position.set(c.x, c.y, c.z);
        cg.rotation.z = c.rz;
        cymbalsGroup.add(cg);
    });
    root.add(cymbalsGroup);

    root.position.y = -0.32;
    root.scale.setScalar(0.86);

    return {
        group: root,
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            cymbalsGroup.position.y = k * 0.95;
            tomsGroup.position.y = k * 0.56;
            snareGroup.position.x = -k * 0.65;
            kickGroup.position.z = k * 0.35;
        },
        updateIdle: (elapsed) => {
            cymbalsGroup.rotation.z = Math.sin(elapsed * 2.4) * 0.012;
        }
    };
}

/* ============================================================================
 * 5. INDIAN CLASSICAL TABLA PAIR (INS011 — Hammered Copper Bayan & Sheesham Dayan)
 * ============================================================================ */
function buildTablaPair() {
    const root = new THREE.Group();

    const copperTex = createHammeredMetalTexture('#b85d2e', 'rgba(253, 186, 116, 0.16)');
    const sheeshamTex = createWoodTextures('#6e3315', 'rgba(24, 8, 2, ALPHA)', { vertical: true, ringContrast: 0.42 });
    const bayanSkin = createTablaPudiTexture(-0.22, 0.40);
    const dayanSkin = createTablaPudiTexture(0.0, 0.38);

    const copperMat = new THREE.MeshPhysicalMaterial({
        map: copperTex.map, bumpMap: copperTex.bumpMap, bumpScale: 0.022,
        roughness: 0.22, metalness: 0.90, clearcoat: 0.65
    });
    const sheeshamMat = new THREE.MeshPhysicalMaterial({
        map: sheeshamTex.map, bumpMap: sheeshamTex.bumpMap, bumpScale: 0.015,
        roughness: 0.24, metalness: 0.04, clearcoat: 0.85
    });
    const strapMat = new THREE.MeshStandardMaterial({ color: 0xefe5d4, roughness: 0.72 });
    const gajaraMat = new THREE.MeshStandardMaterial({
        color: 0xe8dac2, bumpMap: copperTex.bumpMap, bumpScale: 0.018, roughness: 0.75
    });
    const velvetRedMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.9 });
    const velvetBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.9 });
    const goldPipingMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.88 });

    // --- Left: Copper Kettle Bayan ---
    const bayanGroup = new THREE.Group();
    const bayanPts = [
        new THREE.Vector2(0.01, -0.58),
        new THREE.Vector2(0.42, -0.52),
        new THREE.Vector2(0.74, -0.16),
        new THREE.Vector2(0.76, 0.22),
        new THREE.Vector2(0.62, 0.52),
        new THREE.Vector2(0.56, 0.56)
    ];
    bayanGroup.add(new THREE.Mesh(new THREE.LatheGeometry(bayanPts, 56), copperMat));

    for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.94, 8), strapMat);
        strap.position.set(Math.cos(ang) * 0.70, 0.04, Math.sin(ang) * 0.70);
        strap.rotation.z = Math.cos(ang) * 0.16;
        strap.rotation.x = -Math.sin(ang) * 0.16;
        bayanGroup.add(strap);
    }

    const bayanHeadGroup = new THREE.Group();
    const bayanMembraneMat = new THREE.MeshStandardMaterial({
        map: bayanSkin.map, bumpMap: bayanSkin.bumpMap, bumpScale: 0.01, roughness: 0.55
    });
    const bayanDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.585, 0.585, 0.03, 56), bayanMembraneMat);
    bayanDisk.position.y = 0.57;
    bayanHeadGroup.add(bayanDisk);

    const bayanGajara = new THREE.Mesh(new THREE.TorusGeometry(0.585, 0.046, 20, 56), gajaraMat);
    bayanGajara.rotation.x = Math.PI / 2;
    bayanGajara.position.y = 0.57;
    bayanHeadGroup.add(bayanGajara);

    const bayanRingGrp = new THREE.Group();
    const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.105, 24, 56), velvetRedMat);
    bRing.rotation.x = Math.PI / 2;
    bayanRingGrp.add(bRing);
    const bGoldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.015, 12, 56), goldPipingMat);
    bGoldTrim.rotation.x = Math.PI / 2;
    bayanRingGrp.add(bGoldTrim);
    bayanRingGrp.position.y = -0.62;

    bayanGroup.position.x = -0.82;
    bayanHeadGroup.position.x = -0.82;
    bayanRingGrp.position.x = -0.82;

    // --- Right: Seasoned Sheesham Wood Dayan ---
    const dayanGroup = new THREE.Group();
    const dayanPts = [
        new THREE.Vector2(0.01, -0.58),
        new THREE.Vector2(0.46, -0.54),
        new THREE.Vector2(0.50, -0.14),
        new THREE.Vector2(0.44, 0.30),
        new THREE.Vector2(0.38, 0.55)
    ];
    dayanGroup.add(new THREE.Mesh(new THREE.LatheGeometry(dayanPts, 56), sheeshamMat));

    const gatteGroup = new THREE.Group();
    for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const block = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.042, 0.25, 16), sheeshamMat);
        block.position.set(Math.cos(ang) * 0.495, -0.18, Math.sin(ang) * 0.495);
        gatteGroup.add(block);
    }
    for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.95, 8), strapMat);
        strap.position.set(Math.cos(ang) * 0.46, 0.03, Math.sin(ang) * 0.46);
        dayanGroup.add(strap);
    }

    const dayanHeadGroup = new THREE.Group();
    const dayanMembraneMat = new THREE.MeshStandardMaterial({
        map: dayanSkin.map, bumpMap: dayanSkin.bumpMap, bumpScale: 0.01, roughness: 0.55
    });
    const dayanDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.395, 0.395, 0.03, 56), dayanMembraneMat);
    dayanDisk.position.y = 0.56;
    dayanHeadGroup.add(dayanDisk);

    const dayanGajara = new THREE.Mesh(new THREE.TorusGeometry(0.395, 0.04, 20, 56), gajaraMat);
    dayanGajara.rotation.x = Math.PI / 2;
    dayanGajara.position.y = 0.56;
    dayanHeadGroup.add(dayanGajara);

    const dayanRingGrp = new THREE.Group();
    const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.098, 24, 56), velvetBlueMat);
    dRing.rotation.x = Math.PI / 2;
    dayanRingGrp.add(dRing);
    const dGoldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.015, 12, 56), goldPipingMat);
    dGoldTrim.rotation.x = Math.PI / 2;
    dayanRingGrp.add(dGoldTrim);
    dayanRingGrp.position.y = -0.62;

    dayanGroup.position.x = 0.78;
    gatteGroup.position.x = 0.78;
    dayanHeadGroup.position.x = 0.78;
    dayanRingGrp.position.x = 0.78;

    root.add(bayanGroup, bayanHeadGroup, bayanRingGrp);
    root.add(dayanGroup, gatteGroup, dayanHeadGroup, dayanRingGrp);

    root.rotation.x = 0.28;

    return {
        group: root,
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            bayanHeadGroup.position.y = k * 0.85;
            dayanHeadGroup.position.y = k * 0.85;
            gatteGroup.scale.setScalar(1 + k * 0.36);
            bayanRingGrp.position.y = -0.62 - k * 0.52;
            dayanRingGrp.position.y = -0.62 - k * 0.52;
        },
        updateIdle: (elapsed) => {
            bayanHeadGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.025;
            dayanHeadGroup.rotation.y = -Math.sin(elapsed * 1.4) * 0.025;
        }
    };
}

const MODEL_BUILDERS = {
    guitar: buildAcousticGuitar,
    electric_guitar: buildElectricGuitar,
    piano: buildGrandPiano,
    drum_kit: buildDrumKit,
    tabla: buildTablaPair
};

export const INSTRUMENT_SPECS = {
    guitar: {
        eyebrow: 'STRING SERIES · INS001',
        headline: 'Pure Spruce Resonance.',
        subcopy: 'Hand-selected Sitka spruce top paired with rich mahogany back and sides, delivering warm harmonic overtones for acoustic solos and unplugged stages.',
        badge: '360° STUDIO SCULPT · DREADNOUGHT',
        turntableTitle: 'Hand-Crafted Tonewood.',
        turntableDesc: 'Inspect the precision-curved dreadnought chamber, herringbone rosette, cream ABS binding, and rosewood fingerboard from every angle.',
        anatomyEyebrow: 'EXPLODED ACOUSTIC ANATOMY',
        anatomyTitle: 'Tonewood, layer by layer.',
        anatomyDesc: 'Scroll to separate the mahogany resonator chamber, Sitka spruce soundboard, bone saddle, and 20-fret rosewood neck.',
        accentHex: '#F59E0B',
        rimHex: 0xf59e0b,
        camZ: 6.2,
        heroOffsetX: 1.15,
        callouts: [
            { title: 'Sitka Spruce Soundboard', detail: 'Hand-finished grain + cream edge binding', pos: 'top-[24%] right-[6%]' },
            { title: 'Mahogany Neck & Inlays', detail: '20 frets · Pearloid position markers · Chrome tuners', pos: 'top-[52%] right-[5%]' },
            { title: 'Compensated Bone Saddle', detail: 'Individually pinned bronze strings for sustain', pos: 'bottom-[20%] left-[6%]' }
        ],
        specsTitle: 'Engineered for Stage & Studio.',
        specs: [
            { val: '25.5"', label: 'Scale Length', sub: 'Full concert dreadnought projection' },
            { val: '6', label: 'Bronze Strings', sub: 'Phosphor-bronze light gauge' },
            { val: '20', label: 'Nickel Frets', sub: 'Bound rosewood radius fretboard' }
        ]
    },
    electric_guitar: {
        eyebrow: 'ROCK & FUSION · INS017',
        headline: '3-Tone Sunburst Sustain.',
        subcopy: 'Contoured gloss sunburst alder cutaway armed with three Alnico pole-piece pickups and 6-saddle synchronized tremolo for blazing studio leads.',
        badge: '360° STAGE ARCHITECTURE',
        turntableTitle: '3-Tone Mirror Lacquer.',
        turntableDesc: 'Deep radial cherry-amber sunburst clearcoat meets a contoured C-profile maple neck engineered for effortless upper-fret access.',
        anatomyEyebrow: 'ELECTRONICS BREAKDOWN',
        anatomyTitle: 'Tone circuitry, unpacked.',
        anatomyDesc: 'Scroll through the layered separation of triple Alnico pole-piece pickups, shielded pickguard, 6-saddle tremolo, and maple neck.',
        accentHex: '#EF4444',
        rimHex: 0xef4444,
        camZ: 6.0,
        heroOffsetX: 1.15,
        callouts: [
            { title: 'Triple Alnico Single-Coils', detail: 'Staggered steel pole pieces · 5-way switching', pos: 'top-[26%] right-[6%]' },
            { title: '6-Saddle Chrome Tremolo', detail: 'Individual intonation blocks + whammy arm', pos: 'top-[54%] left-[6%]' },
            { title: 'Contoured Speed Neck', detail: '6-inline locking tuners · Rosewood dots', pos: 'bottom-[20%] right-[7%]' }
        ],
        specsTitle: 'Built for High-Gain Precision.',
        specs: [
            { val: '3x', label: 'Alnico Pickups', sub: '18 staggered steel magnet poles' },
            { val: '6-Sdl', label: 'Synchronized Bridge', sub: 'Precision tremolo action' },
            { val: '22', label: 'Jumbo Frets', sub: 'C-profile satin maple neck' }
        ]
    },
    piano: {
        eyebrow: 'CONCERT GRAND · INS002',
        headline: 'Timeless Hammer Action.',
        subcopy: 'Mirror-ebony grand rim housing an 88-key ivory keybed, crimson felt dampers, and overstrung cast-iron golden harp for concert hall brilliance.',
        badge: '360° GRAND CABINET SCULPT',
        turntableTitle: 'Mirror Lacquer Elegance.',
        turntableDesc: 'From the fluted brass-caster legs and propped acoustic wing lid to the crimson damper rail, every detail radiates concert poise.',
        anatomyEyebrow: 'EXPLODED INTERNAL HARP',
        anatomyTitle: 'Crafted note by note.',
        anatomyDesc: 'Scroll to watch the hinged lid lift away from the overstrung copper-steel golden harp and full graded hammer keybed.',
        accentHex: '#E6C77A',
        rimHex: 0xe6c77a,
        camZ: 6.5,
        heroOffsetX: 1.10,
        callouts: [
            { title: 'Acoustic Wing Lid', detail: 'High-gloss polyester lacquer · Solid brass prop', pos: 'top-[24%] right-[7%]' },
            { title: 'Overstrung Golden Harp', detail: 'Diagonal copper bass + high-tension steel', pos: 'top-[48%] left-[6%]' },
            { title: '88-Key Weighted Keybed', detail: 'Crimson dampers · 3 solid brass lyre pedals', pos: 'bottom-[18%] right-[7%]' }
        ],
        specsTitle: 'Concert Hall Performance.',
        specs: [
            { val: '88', label: 'Weighted Keys', sub: 'Authentic graded hammer touch' },
            { val: '3', label: 'Brass Pedals', sub: 'Una corda · Sostenuto · Damper' },
            { val: 'Overstrung', label: 'Copper Bass', sub: 'Sitka spruce ribbed soundboard' }
        ]
    },
    drum_kit: {
        eyebrow: 'ACOUSTIC PERCUSSION · INS004',
        headline: 'Thunderous Live Punch.',
        subcopy: 'Full 5-piece midnight-burst shell pack with chrome dual-ended lugs, telescoping spurs, and concentric lathed bronze cymbals.',
        badge: '360° FULL STAGE RIG',
        turntableTitle: 'Stage-Ready Shell Geometry.',
        turntableDesc: 'Midnight lacquer wood-grain shells fitted with double-braced chrome stands, ported front kick head, and bell-domed bronze cymbals.',
        anatomyEyebrow: 'MODULAR KIT EXPLOSION',
        anatomyTitle: 'Rhythm architecture revealed.',
        anatomyDesc: 'Scroll through the floating separation of lathed bronze cymbals, mounted rack toms, chrome snare tripod, and 22" lugged bass kick.',
        accentHex: '#38BDF8',
        rimHex: 0x38bdf8,
        camZ: 6.4,
        heroOffsetX: 1.05,
        callouts: [
            { title: 'Lathed Bronze Cymbals', detail: 'Tonal concentric grooves + raised bell domes', pos: 'top-[24%] right-[6%]' },
            { title: 'Twin Lugged Rack Toms', detail: 'Precision tension rods & chrome hoops', pos: 'top-[50%] left-[6%]' },
            { title: '22" Ported Kick Drum', detail: 'Telescoping spurs · 10 heavy chrome lugs', pos: 'bottom-[18%] right-[7%]' }
        ],
        specsTitle: 'Pro Studio Drum Specifications.',
        specs: [
            { val: '5-Pc', label: 'Acoustic Shell Pack', sub: 'Kick, Snare, 2 Rack Toms & Floor Tom' },
            { val: '10-Lug', label: 'Bass Kick Shell', sub: 'Midnight woodgrain lacquer finish' },
            { val: 'B20', label: 'Bronze Cymbals', sub: 'Lathed grooves with bell domes' }
        ]
    },
    tabla: {
        eyebrow: 'INDIAN CLASSICAL · INS011',
        headline: 'Sacred Taal & Resonance.',
        subcopy: 'Hand-hammered copper Bayan bass kettle paired with seasoned Sheesham hardwood Dayan, tuned with layered Syahi paste for Hindustani rhythms.',
        badge: '360° CLASSICAL HERITAGE',
        turntableTitle: 'Hammered Copper & Wood.',
        turntableDesc: 'Braided leather Gajara ring, Baddi lacing, and Sheesham Gatte dowels hold crisp pitch stability across every classical raga.',
        anatomyEyebrow: 'EXPLODED TABLA ANATOMY',
        anatomyTitle: 'Bayan & Dayan unpacked.',
        anatomyDesc: 'Scroll to inspect the layered goat-skin Pudi heads with Syahi paste, wooden Gatte dowels, and brocade velvet Chutta rings.',
        accentHex: '#FB923C',
        rimHex: 0xfb923c,
        camZ: 5.5,
        heroOffsetX: 1.0,
        callouts: [
            { title: 'Hammered Copper Bayan', detail: 'Off-center iron Syahi for deep pitch glide', pos: 'top-[28%] left-[6%]' },
            { title: 'Sheesham Wood Dayan', detail: 'Concentric Syahi · Woven leather Gajara rim', pos: 'top-[32%] right-[6%]' },
            { title: 'Gatte & Velvet Rings', detail: '8 hardwood tuning dowels · Gold-piped Chutta', pos: 'bottom-[20%] right-[8%]' }
        ],
        specsTitle: 'Concert Hindustani Specifications.',
        specs: [
            { val: '3.2 kg', label: 'Hammered Bayan', sub: 'Hand-beaten solid copper kettle' },
            { val: '5.5"', label: 'Dayan Head Diameter', sub: 'Seasoned Sheesham hardwood shell' },
            { val: '16-Ply', label: 'Goat-Skin Pudi', sub: 'Layered mineral Syahi paste' }
        ]
    }
};

export class SoundCraft3DStage {
    constructor(canvasContainer, initialModelKey = 'guitar', onReadyCallback = null) {
        this.container = canvasContainer;
        this.currentKey = initialModelKey;
        this.scrollProgress = 0;
        this.smoothedProgress = 0;
        this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
        this.dragOffset = { rotY: 0, rotX: 0, isDragging: false, lastX: 0, lastY: 0 };
        this.rafId = 0;
        this.disposed = false;

        try {
            this.initThree(onReadyCallback);
        } catch (err) {
            console.error('3D WebGL Init Error:', err);
            if (this.container) {
                this.container.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#94a3b8;font-family:sans-serif;text-align:center;padding:24px;"><div><h3>3D WebGL Preview Unavailable</h3><p>Your browser or device GPU context could not initialize WebGL.</p></div></div>`;
            }
        }
    }

    initThree(onReadyCallback) {
        this.scene = new THREE.Scene();
        this.scene.environmentIntensity = 1.35;

        const w = window.innerWidth;
        const h = window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 100);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(w, h);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.12;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.domElement.style.display = 'block';
        this.renderer.domElement.style.width = '100%';
        this.renderer.domElement.style.height = '100%';

        this.container.innerHTML = '';
        this.container.appendChild(this.renderer.domElement);

        const pmrem = new THREE.PMREMGenerator(this.renderer);
        const envScene = new RoomEnvironment();
        this.envRT = pmrem.fromScene(envScene, 0.04);
        this.scene.environment = this.envRT.texture;
        envScene.dispose();
        pmrem.dispose();

        // Warm 3-Point Photography Studio Lighting
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.42);
        this.keyLight = new THREE.DirectionalLight(0xfff6e8, 1.8);
        this.keyLight.position.set(4, 6, 6);
        this.rimLight = new THREE.DirectionalLight(0xf59e0b, 2.1);
        this.rimLight.position.set(-5, 3, -4);
        this.fillLight = new THREE.DirectionalLight(0x93c5fd, 0.9);
        this.fillLight.position.set(0, -4, 4);
        this.scene.add(this.ambientLight, this.keyLight, this.rimLight, this.fillLight);

        this.clock = new THREE.Clock();
        this.loadModel(this.currentKey);

        this.bindEvents();
        this.animate();

        if (typeof onReadyCallback === 'function') onReadyCallback();
    }

    loadModel(modelKey) {
        if (!MODEL_BUILDERS[modelKey]) modelKey = 'guitar';
        this.currentKey = modelKey;
        const spec = INSTRUMENT_SPECS[modelKey];

        if (this.activeModel) {
            this.scene.remove(this.activeModel.group);
            this.activeModel.group.traverse(obj => {
                if (obj.isMesh) {
                    obj.geometry.dispose();
                    if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
                    else if (obj.material) obj.material.dispose();
                }
            });
        }

        this.activeModel = MODEL_BUILDERS[modelKey]();
        this.scene.add(this.activeModel.group);

        this.rimLight.color.setHex(spec.rimHex);
        this.dragOffset.rotY = 0;
        this.dragOffset.rotX = 0;
        this.updateCamera();
    }

    updateCamera() {
        const isMobile = window.innerWidth < 768;
        const spec = INSTRUMENT_SPECS[this.currentKey];
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.position.set(0, isMobile ? 0.12 : 0.08, isMobile ? spec.camZ * 1.45 : spec.camZ);
        this.camera.updateProjectionMatrix();
    }

    setScrollProgress(p) {
        this.scrollProgress = THREE.MathUtils.clamp(p, 0, 1);
    }

    bindEvents() {
        this._onPointerMove = (e) => {
            this.pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
            this.pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
            if (this.dragOffset.isDragging) {
                const dx = e.clientX - this.dragOffset.lastX;
                const dy = e.clientY - this.dragOffset.lastY;
                this.dragOffset.rotY += dx * 0.008;
                this.dragOffset.rotX = THREE.MathUtils.clamp(this.dragOffset.rotX + dy * 0.005, -0.55, 0.55);
                this.dragOffset.lastX = e.clientX;
                this.dragOffset.lastY = e.clientY;
            }
        };

        this._onPointerDown = (e) => {
            if (e.target.closest('a, button, .no-orbit')) return;
            this.dragOffset.isDragging = true;
            this.dragOffset.lastX = e.clientX;
            this.dragOffset.lastY = e.clientY;
        };

        this._onPointerUp = () => {
            this.dragOffset.isDragging = false;
        };

        this._onResize = () => {
            this.updateCamera();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        };

        window.addEventListener('pointermove', this._onPointerMove, { passive: true });
        window.addEventListener('pointerdown', this._onPointerDown);
        window.addEventListener('pointerup', this._onPointerUp);
        window.addEventListener('resize', this._onResize);
    }

    animate() {
        if (this.disposed) return;
        const elapsed = this.clock.getElapsedTime();

        this.smoothedProgress += (this.scrollProgress - this.smoothedProgress) * 0.085;
        this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.06;
        this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.06;

        const w = this.smoothedProgress;
        const spec = INSTRUMENT_SPECS[this.currentKey];

        const turntableAngle = smoothStepRange(0.16, 0.52, w) * Math.PI * 2;
        const explodeIn = smoothStepRange(0.46, 0.64, w);
        const explodeOut = smoothStepRange(0.78, 0.94, w);
        const explodeFactor = Math.max(0, explodeIn - explodeOut);

        if (this.activeModel) {
            this.activeModel.setExplode(explodeFactor);
            this.activeModel.updateIdle(elapsed);

            const isDesktop = window.innerWidth >= 1024;
            const heroShift = (1 - smoothStepRange(0.08, 0.24, w)) * (isDesktop ? spec.heroOffsetX : 0);
            const hoverBob = Math.sin(elapsed * 1.4) * 0.035;

            this.activeModel.group.position.x = heroShift;
            this.activeModel.group.position.y = hoverBob;
            this.activeModel.group.rotation.y = turntableAngle + this.dragOffset.rotY + this.pointer.x * 0.16 + explodeFactor * 0.35;
            this.activeModel.group.rotation.x = 0.08 + this.dragOffset.rotX + this.pointer.y * 0.10 + explodeFactor * 0.14;
            this.activeModel.group.rotation.z = Math.sin(elapsed * 0.5) * 0.015;
        }

        this.renderer.render(this.scene, this.camera);
        this.rafId = requestAnimationFrame(() => this.animate());
    }

    dispose() {
        this.disposed = true;
        cancelAnimationFrame(this.rafId);
        window.removeEventListener('pointermove', this._onPointerMove);
        window.removeEventListener('pointerdown', this._onPointerDown);
        window.removeEventListener('pointerup', this._onPointerUp);
        window.removeEventListener('resize', this._onResize);
        this.envRT?.dispose();
        this.renderer?.dispose();
    }
}
