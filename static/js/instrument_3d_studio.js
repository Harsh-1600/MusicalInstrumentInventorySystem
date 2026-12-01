/**
 * SoundCraft 3D Studio Engine — DSLR Studio Photography & Luthier Realism Edition
 * Features:
 * - Custom Studio Softbox HDRI Environment (sharp specular highlights on lacquer & metal)
 * - PCFSoftShadowMap Real-Time Contact & Inter-part Shadows + Studio Stage Pedestal
 * - 28-deg DSLR Product Lens Framing (zero wide-angle cartoon distortion)
 * - High-Resolution 512px Procedural Woodgrain, Hammered Copper, Tortoiseshell, Sheet Music,
 *   B20 Champagne Cymbal Lathe, and Goat-Skin Syahi Textures with Normal/Bump & Roughness Maps.
 */
import * as THREE from 'three';

function smoothStepRange(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
}

/* ============================================================================
 * CUSTOM PHOTOGRAPHY STUDIO SOFTBOX ENVIRONMENT (Sharp Mirror Speculars)
 * ============================================================================ */
function createStudioEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x06070a);

    // Overhead main strip softbox
    const topBox = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 4),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.0, 2.75), side: THREE.DoubleSide })
    );
    topBox.position.set(0, 7.5, 1.5);
    topBox.rotation.x = Math.PI / 2;
    envScene.add(topBox);

    // Left warm key softbox
    const leftBox = new THREE.Mesh(
        new THREE.PlaneGeometry(5, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.1, 1.75), side: THREE.DoubleSide })
    );
    leftBox.position.set(-7.5, 2.2, 4.5);
    leftBox.lookAt(0, 0, 0);
    envScene.add(leftBox);

    // Right cool rim strip
    const rightBox = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 11),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.8, 2.5), side: THREE.DoubleSide })
    );
    rightBox.position.set(7.5, 2.5, -2.5);
    rightBox.lookAt(0, 0, 0);
    envScene.add(rightBox);

    // Subtle warm bounce floor
    const floorBounce = new THREE.Mesh(
        new THREE.CircleGeometry(10, 32),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.18, 0.16, 0.15), side: THREE.DoubleSide })
    );
    floorBounce.position.y = -6;
    floorBounce.rotation.x = -Math.PI / 2;
    envScene.add(floorBounce);

    const rt = pmrem.fromScene(envScene, 0.025);
    pmrem.dispose();
    return rt;
}

/* ============================================================================
 * HIGH-DETAIL PROCEDURAL PBR TEXTURES
 * ============================================================================ */
function createWoodTextures(baseHex, grainRgba, { vertical = true, vignette = false, ringContrast = 0.22 } = {}) {
    const size = 512;
    const dCan = document.createElement('canvas');
    const bCan = document.createElement('canvas');
    dCan.width = bCan.width = size;
    dCan.height = bCan.height = size;
    const dCtx = dCan.getContext('2d');
    const bCtx = bCan.getContext('2d');

    dCtx.fillStyle = baseHex;
    dCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 650; i++) {
        const pos = Math.random() * size;
        const w = 0.5 + Math.random() * 1.8;
        const alpha = (0.03 + Math.random() * ringContrast).toFixed(3);
        dCtx.strokeStyle = grainRgba.replace('ALPHA', alpha);
        dCtx.lineWidth = w;

        const bVal = Math.floor(108 + Math.random() * 44);
        bCtx.strokeStyle = `rgba(${bVal},${bVal},${bVal},0.32)`;
        bCtx.lineWidth = w;

        const c1 = (Math.random() - 0.5) * 14;
        const c2 = (Math.random() - 0.5) * 14;
        dCtx.beginPath();
        bCtx.beginPath();
        if (vertical) {
            dCtx.moveTo(pos, 0); bCtx.moveTo(pos, 0);
            dCtx.bezierCurveTo(pos + c1, size * 0.33, pos + c2, size * 0.66, pos, size);
            bCtx.bezierCurveTo(pos + c1, size * 0.33, pos + c2, size * 0.66, pos, size);
        } else {
            dCtx.moveTo(0, pos); bCtx.moveTo(0, pos);
            dCtx.bezierCurveTo(size * 0.33, pos + c1, size * 0.66, pos + c2, size, pos);
            bCtx.bezierCurveTo(size * 0.33, pos + c1, size * 0.66, pos + c2, size, pos);
        }
        dCtx.stroke();
        bCtx.stroke();
    }

    if (vignette) {
        const vg = dCtx.createRadialGradient(size * 0.5, size * 0.55, size * 0.16, size * 0.5, size * 0.52, size * 0.52);
        vg.addColorStop(0, 'rgba(255, 225, 175, 0.08)');
        vg.addColorStop(0.65, 'rgba(60, 25, 5, 0.05)');
        vg.addColorStop(1, 'rgba(20, 8, 2, 0.42)');
        dCtx.fillStyle = vg;
        dCtx.fillRect(0, 0, size, size);
    }

    const map = new THREE.CanvasTexture(dCan);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    const bumpMap = new THREE.CanvasTexture(bCan);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    return { map, bumpMap };
}

function createTortoiseTexture() {
    const size = 256;
    const can = document.createElement('canvas');
    can.width = can.height = size;
    const ctx = can.getContext('2d');
    ctx.fillStyle = '#290704';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 140; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 6 + Math.random() * 18;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(180, 68, 16, 0.55)');
        g.addColorStop(0.6, 'rgba(92, 20, 6, 0.35)');
        g.addColorStop(1, 'rgba(20, 4, 2, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(can);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createTobaccoSunburstTexture() {
    const size = 512;
    const can = document.createElement('canvas');
    can.width = can.height = size;
    const ctx = can.getContext('2d');

    const g = ctx.createRadialGradient(size * 0.5, size * 0.54, 30, size * 0.5, size * 0.52, size * 0.52);
    g.addColorStop(0.0, '#d68a2c');
    g.addColorStop(0.35, '#a84312');
    g.addColorStop(0.65, '#4b1407');
    g.addColorStop(0.86, '#140604');
    g.addColorStop(1.0, '#070303');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 360; i++) {
        const x = Math.random() * size;
        ctx.strokeStyle = `rgba(95, 48, 18, ${(0.06 + Math.random() * 0.16).toFixed(2)})`;
        ctx.lineWidth = 0.8 + Math.random() * 1.8;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 9, size * 0.35, x - 9, size * 0.7, x, size);
        ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    const tex = new THREE.CanvasTexture(can);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createSheetMusicTexture() {
    const w = 512, h = 384;
    const can = document.createElement('canvas');
    can.width = w; can.height = h;
    const ctx = can.getContext('2d');
    ctx.fillStyle = '#f3ede0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d6cebc';
    ctx.fillRect(w / 2 - 2, 0, 4, h); // center crease

    ctx.strokeStyle = '#33302b';
    ctx.lineWidth = 1;
    [40, 275].forEach(pageX => {
        for (let st = 0; st < 5; st++) {
            const sy = 56 + st * 62;
            for (let l = 0; l < 5; l++) {
                ctx.beginPath();
                ctx.moveTo(pageX, sy + l * 6);
                ctx.lineTo(pageX + 195, sy + l * 6);
                ctx.stroke();
            }
            ctx.fillStyle = '#1f1d1a';
            for (let n = 0; n < 7; n++) {
                const nx = pageX + 14 + n * 26;
                const ny = sy + (n % 4) * 6;
                ctx.beginPath();
                ctx.ellipse(nx, ny, 4, 2.8, -0.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillRect(nx + 3, ny - 16, 1.5, 16);
            }
        }
    });
    const tex = new THREE.CanvasTexture(can);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createHammeredCopperTextures() {
    const size = 512;
    const dCan = document.createElement('canvas');
    const bCan = document.createElement('canvas');
    dCan.width = bCan.width = size;
    dCan.height = bCan.height = size;
    const dCtx = dCan.getContext('2d');
    const bCtx = bCan.getContext('2d');

    dCtx.fillStyle = '#8b431f';
    dCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1400; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 3 + Math.random() * 8;
        const bg = bCtx.createRadialGradient(x, y, 0.5, x, y, r);
        bg.addColorStop(0, 'rgba(35,35,35,0.72)');
        bg.addColorStop(0.75, 'rgba(170,170,170,0.45)');
        bg.addColorStop(1, 'rgba(128,128,128,0)');
        bCtx.fillStyle = bg;
        bCtx.beginPath();
        bCtx.arc(x, y, r, 0, Math.PI * 2);
        bCtx.fill();

        dCtx.fillStyle = i % 3 === 0 ? 'rgba(235, 155, 95, 0.14)' : 'rgba(55, 22, 8, 0.16)';
        dCtx.beginPath();
        dCtx.arc(x, y, r * 0.7, 0, Math.PI * 2);
        dCtx.fill();
    }

    const map = new THREE.CanvasTexture(dCan);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    const bumpMap = new THREE.CanvasTexture(bCan);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    return { map, bumpMap };
}

function createB20CymbalTexture() {
    const size = 512;
    const dCan = document.createElement('canvas');
    const bCan = document.createElement('canvas');
    dCan.width = bCan.width = size;
    dCan.height = bCan.height = size;
    const dCtx = dCan.getContext('2d');
    const bCtx = bCan.getContext('2d');

    // Realistic muted champagne-bronze alloy (NOT bright yellow!)
    const g = dCtx.createRadialGradient(256, 256, 12, 256, 256, 256);
    g.addColorStop(0.0, '#d8be89');
    g.addColorStop(0.22, '#9e7d47');
    g.addColorStop(0.68, '#b59254');
    g.addColorStop(1.0, '#cdb074');
    dCtx.fillStyle = g;
    dCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let r = 14; r < 254; r += 2) {
        dCtx.strokeStyle = `rgba(255, 240, 200, ${(r % 6 === 0 ? 0.12 : 0.04).toFixed(2)})`;
        dCtx.lineWidth = 1;
        dCtx.beginPath();
        dCtx.arc(256, 256, r, 0, Math.PI * 2);
        dCtx.stroke();

        bCtx.strokeStyle = r % 4 === 0 ? '#a4a4a4' : '#5e5e5e';
        bCtx.lineWidth = 1;
        bCtx.beginPath();
        bCtx.arc(256, 256, r, 0, Math.PI * 2);
        bCtx.stroke();
    }

    const map = new THREE.CanvasTexture(dCan);
    map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(bCan);
    return { map, bumpMap };
}

function createTablaPudiTextures(offsetX = 0, syahiRadiusRatio = 0.39) {
    const size = 512;
    const dCan = document.createElement('canvas');
    const bCan = document.createElement('canvas');
    dCan.width = bCan.width = size;
    dCan.height = bCan.height = size;
    const dCtx = dCan.getContext('2d');
    const bCtx = bCan.getContext('2d');

    const skinGrad = dCtx.createRadialGradient(256, 256, 30, 256, 256, 256);
    skinGrad.addColorStop(0, '#eee2cb');
    skinGrad.addColorStop(0.75, '#dcc9a8');
    skinGrad.addColorStop(0.90, '#bea580');
    skinGrad.addColorStop(1.0, '#967c59');
    dCtx.fillStyle = skinGrad;
    dCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#828282';
    bCtx.fillRect(0, 0, size, size);

    // Natural parchment pores
    for (let i = 0; i < 600; i++) {
        dCtx.fillStyle = `rgba(110, 82, 48, ${(Math.random() * 0.08).toFixed(3)})`;
        dCtx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }

    // Chanti rim stitched skin overlap
    dCtx.strokeStyle = 'rgba(105, 76, 44, 0.55)';
    dCtx.lineWidth = 14;
    dCtx.beginPath();
    dCtx.arc(256, 256, 206, 0, Math.PI * 2);
    dCtx.stroke();

    // Syahi layered iron-masala circle
    const sx = 256 + offsetX * 256;
    const sy = 256;
    const sr = syahiRadiusRatio * 256;
    const syGrad = dCtx.createRadialGradient(sx, sy, 2, sx, sy, sr);
    syGrad.addColorStop(0.0, '#101012');
    syGrad.addColorStop(0.78, '#19191d');
    syGrad.addColorStop(0.95, '#2b282b');
    syGrad.addColorStop(1.0, 'rgba(30,28,30,0)');
    dCtx.fillStyle = syGrad;
    dCtx.beginPath();
    dCtx.arc(sx, sy, sr, 0, Math.PI * 2);
    dCtx.fill();

    for (let k = 0.2; k < 0.94; k += 0.1) {
        dCtx.strokeStyle = 'rgba(255,255,255,0.03)';
        dCtx.lineWidth = 1.5;
        dCtx.beginPath();
        dCtx.arc(sx, sy, sr * k, 0, Math.PI * 2);
        dCtx.stroke();
        bCtx.strokeStyle = '#9c9c9c';
        bCtx.lineWidth = 2.5;
        bCtx.beginPath();
        bCtx.arc(sx, sy, sr * k, 0, Math.PI * 2);
        bCtx.stroke();
    }

    const map = new THREE.CanvasTexture(dCan);
    map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(bCan);
    return { map, bumpMap };
}

function createDrumHeadTexture(brand, series) {
    const size = 512;
    const can = document.createElement('canvas');
    can.width = can.height = size;
    const ctx = can.getContext('2d');

    const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    grad.addColorStop(0, '#141519');
    grad.addColorStop(0.85, '#090a0d');
    grad.addColorStop(1, '#020203');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 212, 0, Math.PI * 2);
    ctx.stroke();

    // Realistic mic port hole with chrome O-ring
    ctx.fillStyle = '#000';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(345, 335, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText(brand, 256, 224);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 17px monospace';
    ctx.fillText(series, 256, 260);

    const tex = new THREE.CanvasTexture(can);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function enableShadows(group) {
    group.traverse(obj => {
        if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        }
    });
}

/* ============================================================================
 * 1. ACOUSTIC GUITAR (INS001 — Vintage Sitka Spruce & Dark Rosewood)
 * ============================================================================ */
function buildAcousticGuitar() {
    const root = new THREE.Group();

    const spruceTex = createWoodTextures('#c98f4d', 'rgba(92, 46, 12, ALPHA)', { vertical: true, vignette: true, ringContrast: 0.16 });
    const rosewoodTex = createWoodTextures('#2a120a', 'rgba(8, 2, 0, ALPHA)', { vertical: true, ringContrast: 0.35 });
    const ebonyTex = createWoodTextures('#171412', 'rgba(0, 0, 0, ALPHA)', { vertical: true, ringContrast: 0.22 });
    const tortTex = createTortoiseTexture();

    const spruceMat = new THREE.MeshPhysicalMaterial({
        map: spruceTex.map, bumpMap: spruceTex.bumpMap, bumpScale: 0.005,
        roughness: 0.18, metalness: 0.02, clearcoat: 0.95, clearcoatRoughness: 0.08
    });
    const rosewoodMat = new THREE.MeshPhysicalMaterial({
        map: rosewoodTex.map, bumpMap: rosewoodTex.bumpMap, bumpScale: 0.009,
        roughness: 0.20, metalness: 0.02, clearcoat: 0.88, clearcoatRoughness: 0.10
    });
    const ebonyMat = new THREE.MeshStandardMaterial({
        map: ebonyTex.map, bumpMap: ebonyTex.bumpMap, bumpScale: 0.006, roughness: 0.48
    });
    const ivoryMat = new THREE.MeshPhysicalMaterial({ color: 0xf4ecd8, roughness: 0.28, clearcoat: 0.4 });
    const tortoiseMat = new THREE.MeshPhysicalMaterial({ map: tortTex, roughness: 0.12, clearcoat: 1.0 });
    const brushedSteel = new THREE.MeshStandardMaterial({ color: 0xd4d8de, roughness: 0.20, metalness: 0.94 });
    const bronzeWire = new THREE.MeshStandardMaterial({ color: 0xc28a46, roughness: 0.22, metalness: 0.92 });
    const steelWire = new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.18, metalness: 0.96 });

    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(0, -1.26);
    bodyShape.bezierCurveTo(0.86, -1.26, 1.04, -0.66, 0.78, -0.22);
    bodyShape.bezierCurveTo(0.58, 0.08, 0.42, 0.16, 0.56, 0.44);
    bodyShape.bezierCurveTo(0.73, 0.80, 0.50, 1.16, 0.14, 1.22);
    bodyShape.lineTo(-0.14, 1.22);
    bodyShape.bezierCurveTo(-0.50, 1.16, -0.73, 0.80, -0.56, 0.44);
    bodyShape.bezierCurveTo(-0.42, 0.16, -0.58, 0.08, -0.78, -0.22);
    bodyShape.bezierCurveTo(-1.04, -0.66, -0.86, -1.26, 0, -1.26);

    // Body Chamber (Rosewood Back & Sides)
    const bodyBackGroup = new THREE.Group();
    const backGeo = new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.39, bevelEnabled: true, bevelThickness: 0.032, bevelSize: 0.025, bevelSegments: 6, curveSegments: 64
    });
    backGeo.center();
    const backMesh = new THREE.Mesh(backGeo, rosewoodMat);
    backMesh.position.z = -0.06;
    bodyBackGroup.add(backMesh);

    const heelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.32, 20), rosewoodMat);
    heelCap.rotation.x = Math.PI / 2;
    heelCap.position.set(0, 1.18, -0.02);
    bodyBackGroup.add(heelCap);
    root.add(bodyBackGroup);

    // Spruce Top Soundboard + Soundhole + Rosette + Belly Bridge
    const soundboardGroup = new THREE.Group();
    const topGeo = new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.015, bevelSegments: 4, curveSegments: 64
    });
    topGeo.center();
    const topMesh = new THREE.Mesh(topGeo, spruceMat);
    topMesh.position.z = 0.175;
    soundboardGroup.add(topMesh);

    // Delicate aged ivory edge binding
    const edgeCurve = new THREE.CatmullRomCurve3(bodyShape.getPoints(120).map(p => new THREE.Vector3(p.x, p.y, 0.202)), true);
    soundboardGroup.add(new THREE.Mesh(new THREE.TubeGeometry(edgeCurve, 140, 0.014, 8, true), ivoryMat));

    // Recessed Dark Interior Cavity
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.285, 64), new THREE.MeshBasicMaterial({ color: 0x050302 }));
    hole.position.set(0, 0.24, 0.202);
    soundboardGroup.add(hole);

    [0.292, 0.312, 0.332].forEach((r, idx) => {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(r, r + (idx === 1 ? 0.012 : 0.006), 64),
            idx === 1 ? tortoiseMat : ivoryMat
        );
        ring.position.set(0, 0.24, 0.203);
        soundboardGroup.add(ring);
    });

    // Sculpted Tortoise Pickguard
    const pgShape = new THREE.Shape();
    pgShape.moveTo(0.22, 0.32);
    pgShape.bezierCurveTo(0.46, 0.24, 0.62, -0.05, 0.44, -0.36);
    pgShape.bezierCurveTo(0.32, -0.45, 0.21, -0.24, 0.27, -0.03);
    pgShape.bezierCurveTo(0.31, 0.12, 0.29, 0.25, 0.22, 0.32);
    const pgMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(pgShape, { depth: 0.006, bevelEnabled: false }), tortoiseMat);
    pgMesh.position.z = 0.202;
    soundboardGroup.add(pgMesh);

    // Contoured Belly Bridge Shape (NOT a boxy rectangle!)
    const brShape = new THREE.Shape();
    brShape.moveTo(-0.33, -0.04);
    brShape.lineTo(0.33, -0.04);
    brShape.bezierCurveTo(0.32, 0.04, 0.18, 0.06, 0.10, 0.068);
    brShape.lineTo(-0.10, 0.068);
    brShape.bezierCurveTo(-0.18, 0.06, -0.32, 0.04, -0.33, -0.04);
    const bridgeGeo = new THREE.ExtrudeGeometry(brShape, { depth: 0.038, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 });
    const bridgeMesh = new THREE.Mesh(bridgeGeo, ebonyMat);
    bridgeMesh.position.set(0, -0.58, 0.202);
    soundboardGroup.add(bridgeMesh);

    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.015, 0.025), ivoryMat);
    saddle.position.set(0, -0.545, 0.245);
    saddle.rotation.z = -0.04;
    soundboardGroup.add(saddle);

    for (let i = 0; i < 6; i++) {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.014, 0.022, 12), ivoryMat);
        pin.rotation.x = Math.PI / 2;
        pin.position.set(-0.135 + i * 0.054, -0.59, 0.248);
        soundboardGroup.add(pin);
    }
    root.add(soundboardGroup);

    // Contoured Neck, Ebony Fretboard, Micro Frets & Angled Luthier Headstock
    const neckGroup = new THREE.Group();
    const neckShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.128, 1.88, 24, 1, false, 0, Math.PI), rosewoodMat);
    neckShaft.rotation.y = Math.PI / 2;
    neckShaft.position.set(0, 1.72, 0.15);
    neckGroup.add(neckShaft);

    const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.242, 2.02, 0.026), ebonyMat);
    fretboard.position.set(0, 1.65, 0.175);
    neckGroup.add(fretboard);

    const nut = new THREE.Mesh(new THREE.BoxGeometry(0.242, 0.020, 0.036), ivoryMat);
    nut.position.set(0, 2.66, 0.184);
    neckGroup.add(nut);

    for (let f = 0; f < 18; f++) {
        const yPos = 0.68 + f * 0.112;
        const fret = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.238, 8), brushedSteel);
        fret.rotation.z = Math.PI / 2;
        fret.position.set(0, yPos, 0.189);
        neckGroup.add(fret);
        if ([2, 4, 6, 8, 11, 14].includes(f)) {
            const xs = f === 11 ? [-0.05, 0.05] : [0];
            xs.forEach(dx => {
                const dot = new THREE.Mesh(new THREE.CircleGeometry(0.011, 14), ivoryMat);
                dot.position.set(dx, yPos - 0.054, 0.189);
                neckGroup.add(dot);
            });
        }
    }

    const headShape = new THREE.Shape();
    headShape.moveTo(-0.11, 0);
    headShape.lineTo(-0.155, 0.44);
    headShape.quadraticCurveTo(0, 0.48, 0.155, 0.44);
    headShape.lineTo(0.11, 0);
    headShape.closePath();
    const headstock = new THREE.Mesh(
        new THREE.ExtrudeGeometry(headShape, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006 }),
        rosewoodMat
    );
    headstock.position.set(0, 2.65, 0.13);
    headstock.rotation.x = -0.20;
    neckGroup.add(headstock);

    for (let t = 0; t < 3; t++) {
        const yP = 2.75 + t * 0.13;
        [-1, 1].forEach(side => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.065, 14), brushedSteel);
            post.rotation.x = Math.PI / 2 - 0.20;
            post.position.set(side * 0.09, yP, 0.175 - t * 0.026);
            neckGroup.add(post);

            const button = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.018, 16), brushedSteel);
            button.scale.set(1.4, 0.8, 1.0);
            button.position.set(side * 0.195, yP, 0.132 - t * 0.026);
            neckGroup.add(button);
        });
    }
    root.add(neckGroup);

    // Realistic Thin Gauge Strings (0.0034 max!)
    const stringsGroup = new THREE.Group();
    for (let s = 0; s < 6; s++) {
        const xBot = -0.135 + s * 0.054;
        const xTop = -0.088 + s * 0.0352;
        const start = new THREE.Vector3(xBot, -0.545, 0.258);
        const end = new THREE.Vector3(xTop, 2.66, 0.202);
        const dist = start.distanceTo(end);
        const rad = 0.0038 - s * 0.00042;
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, dist, 8), s < 4 ? bronzeWire : steelWire);
        wire.position.copy(start).add(end).multiplyScalar(0.5);
        wire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
        stringsGroup.add(wire);
    }
    root.add(stringsGroup);

    const container = new THREE.Group();
    root.position.y = -0.78;
    root.scale.setScalar(0.95);
    container.add(root);
    enableShadows(container);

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
            stringsGroup.position.x = Math.sin(elapsed * 3.0) * 0.0015;
        }
    };
}

/* ============================================================================
 * 2. ELECTRIC GUITAR (INS017 — 2-Tone Tobacco Sunburst Stratocaster)
 * ============================================================================ */
function buildElectricGuitar() {
    const root = new THREE.Group();

    const sunburstTex = createTobaccoSunburstTexture();
    const mapleTex = createWoodTextures('#d9b277', 'rgba(138, 86, 36, ALPHA)', { vertical: true, ringContrast: 0.14 });
    const roseTex = createWoodTextures('#26120c', 'rgba(8, 2, 0, ALPHA)', { vertical: true, ringContrast: 0.3 });

    const bodyGlossMat = new THREE.MeshPhysicalMaterial({
        map: sunburstTex, roughness: 0.07, metalness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.025
    });
    const parchmentMat = new THREE.MeshPhysicalMaterial({ color: 0xeae4d3, roughness: 0.22, clearcoat: 0.5 });
    const mapleMat = new THREE.MeshPhysicalMaterial({ map: mapleTex.map, bumpMap: mapleTex.bumpMap, bumpScale: 0.005, roughness: 0.22, clearcoat: 0.6 });
    const roseMat = new THREE.MeshStandardMaterial({ map: roseTex.map, bumpMap: roseTex.bumpMap, bumpScale: 0.008, roughness: 0.44 });
    const brushedSteel = new THREE.MeshStandardMaterial({ color: 0xdce1e7, roughness: 0.16, metalness: 0.96 });
    const pickupCream = new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.34 });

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
        depth: 0.23, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.045, bevelSegments: 7, curveSegments: 64
    });
    bodyGeo.center();
    bodyGroup.add(new THREE.Mesh(bodyGeo, bodyGlossMat));

    const jackBoat = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.14, 16), brushedSteel);
    jackBoat.rotation.z = 0.75;
    jackBoat.position.set(0.44, -0.82, 0.155);
    bodyGroup.add(jackBoat);
    root.add(bodyGroup);

    const electronicsGroup = new THREE.Group();
    const pgShape = new THREE.Shape();
    pgShape.moveTo(-0.22, 0.42);
    pgShape.bezierCurveTo(-0.36, 0.32, -0.35, -0.05, -0.25, -0.45);
    pgShape.bezierCurveTo(-0.08, -0.56, 0.36, -0.88, 0.52, -0.70);
    pgShape.bezierCurveTo(0.62, -0.50, 0.45, 0.10, 0.38, 0.42);
    pgShape.bezierCurveTo(0.28, 0.52, -0.05, 0.46, -0.22, 0.42);

    const guardDarkCore = new THREE.Mesh(
        new THREE.ExtrudeGeometry(pgShape, { depth: 0.008, bevelEnabled: false }),
        new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 })
    );
    guardDarkCore.position.z = 0.163;
    electronicsGroup.add(guardDarkCore);

    const guardTop = new THREE.Mesh(
        new THREE.ExtrudeGeometry(pgShape, { depth: 0.011, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003 }),
        parchmentMat
    );
    guardTop.position.z = 0.168;
    electronicsGroup.add(guardTop);

    [0.22, -0.04, -0.30].forEach((yOff, idx) => {
        const puGrp = new THREE.Group();
        puGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.09, 0.036), pickupCream));
        for (let p = 0; p < 6; p++) {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.042, 12), brushedSteel);
            pole.rotation.x = Math.PI / 2;
            pole.position.set(-0.145 + p * 0.058, 0, 0.003);
            puGrp.add(pole);
        }
        puGrp.position.set(0, yOff, 0.194);
        if (idx === 2) puGrp.rotation.z = -0.18;
        electronicsGroup.add(puGrp);
    });

    const bridgePlate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.02), brushedSteel);
    bridgePlate.position.set(0, -0.60, 0.175);
    electronicsGroup.add(bridgePlate);
    for (let sd = 0; sd < 6; sd++) {
        const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.09, 0.028), brushedSteel);
        saddle.position.set(-0.145 + sd * 0.058, -0.56, 0.196);
        electronicsGroup.add(saddle);
    }

    const whammy = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.54, 12), brushedSteel);
    whammy.rotation.z = -0.52;
    whammy.rotation.x = 0.22;
    whammy.position.set(0.31, -0.74, 0.245);
    electronicsGroup.add(whammy);

    const whammyTip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.015, 0.10, 12), pickupCream);
    whammyTip.rotation.z = -0.52;
    whammyTip.rotation.x = 0.22;
    whammyTip.position.set(0.45, -0.97, 0.295);
    electronicsGroup.add(whammyTip);

    for (let k = 0; k < 3; k++) {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.050, 0.048, 24), pickupCream);
        knob.rotation.x = Math.PI / 2;
        knob.position.set(0.28 + k * 0.068, -0.34 - k * 0.145, 0.198);
        electronicsGroup.add(knob);
    }
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.05, 0.055), pickupCream);
    sw.position.set(0.35, -0.66, 0.20);
    sw.rotation.z = 0.35;
    electronicsGroup.add(sw);
    root.add(electronicsGroup);

    const neckGroup = new THREE.Group();
    const neckBack = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.122, 2.02, 24, 1, false, 0, Math.PI), mapleMat);
    neckBack.rotation.y = Math.PI / 2;
    neckBack.position.set(0, 1.48, 0.12);
    neckGroup.add(neckBack);

    const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.236, 1.98, 0.025), roseMat);
    fretboard.position.set(0, 1.48, 0.145);
    neckGroup.add(fretboard);

    for (let f = 0; f < 21; f++) {
        const yP = 0.54 + f * 0.096;
        const fret = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0036, 0.232, 8), brushedSteel);
        fret.rotation.z = Math.PI / 2;
        fret.position.set(0, yP, 0.159);
        neckGroup.add(fret);
        if ([2, 4, 6, 8, 11, 14, 16, 18].includes(f)) {
            const dot = new THREE.Mesh(new THREE.CircleGeometry(0.011, 12), parchmentMat);
            dot.position.set(0, yP - 0.046, 0.159);
            neckGroup.add(dot);
        }
    }

    const headShape = new THREE.Shape();
    headShape.moveTo(-0.11, 0);
    headShape.lineTo(-0.145, 0.58);
    headShape.bezierCurveTo(-0.08, 0.70, 0.14, 0.68, 0.17, 0.48);
    headShape.bezierCurveTo(0.13, 0.32, 0.10, 0.18, 0.11, 0);
    headShape.closePath();
    const headstock = new THREE.Mesh(
        new THREE.ExtrudeGeometry(headShape, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.006 }),
        mapleMat
    );
    headstock.position.set(0, 2.48, 0.09);
    neckGroup.add(headstock);

    for (let t = 0; t < 6; t++) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 12), brushedSteel);
        post.rotation.x = Math.PI / 2;
        post.position.set(-0.085, 2.58 + t * 0.082, 0.135);
        neckGroup.add(post);

        const tuner = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.032, 12), brushedSteel);
        tuner.position.set(-0.165, 2.58 + t * 0.082, 0.112);
        tuner.rotation.z = Math.PI / 2;
        neckGroup.add(tuner);
    }
    root.add(neckGroup);

    const stringsGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0034 - i * 0.0003, 0.0034 - i * 0.0003, 3.08, 8), brushedSteel);
        wire.position.set(-0.088 + i * 0.0352, 0.96, 0.205);
        stringsGroup.add(wire);
    }
    root.add(stringsGroup);

    const container = new THREE.Group();
    root.position.y = -0.75;
    container.add(root);
    enableShadows(container);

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
            whammy.rotation.z = -0.52 + Math.sin(elapsed * 2.0) * 0.035;
        }
    };
}

/* ============================================================================
 * 3. CONCERT GRAND PIANO (INS002 — Steinway Mirror Lacquer & Cutout Cast Harp)
 * ============================================================================ */
function buildGrandPiano() {
    const root = new THREE.Group();

    const spruceTex = createWoodTextures('#c99654', 'rgba(110, 65, 22, ALPHA)', { vertical: false, ringContrast: 0.18 });
    const sheetTex = createSheetMusicTexture();

    const lacquerMat = new THREE.MeshPhysicalMaterial({
        color: 0x050608, roughness: 0.04, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.015
    });
    const antiqueBronzeMat = new THREE.MeshStandardMaterial({ color: 0xb08742, roughness: 0.28, metalness: 0.88 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a448, roughness: 0.18, metalness: 0.95 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xa35a30, roughness: 0.22, metalness: 0.92 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xd4dbe2, roughness: 0.18, metalness: 0.95 });
    const feltMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.94 });
    const soundboardMat = new THREE.MeshStandardMaterial({ map: spruceTex.map, bumpMap: spruceTex.bumpMap, bumpScale: 0.008, roughness: 0.36 });
    const ivoryMat = new THREE.MeshPhysicalMaterial({ color: 0xf7f5ed, roughness: 0.15, clearcoat: 0.7 });
    const ebonyKeyMat = new THREE.MeshPhysicalMaterial({ color: 0x0d0d10, roughness: 0.22, clearcoat: 0.6 });

    const wingShape = new THREE.Shape();
    wingShape.moveTo(-1.15, -1.05);
    wingShape.lineTo(1.15, -1.05);
    wingShape.lineTo(1.15, 0.15);
    wingShape.bezierCurveTo(1.15, 0.96, 0.44, 1.46, -0.36, 1.38);
    wingShape.bezierCurveTo(-0.96, 1.32, -1.15, 0.64, -1.15, 0.0);
    wingShape.closePath();

    const cabinetGroup = new THREE.Group();
    const rimGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.40, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 5, curveSegments: 64
    });
    rimGeo.rotateX(Math.PI / 2);
    const cabinetMesh = new THREE.Mesh(rimGeo, lacquerMat);
    cabinetMesh.position.y = 0.20;
    cabinetGroup.add(cabinetMesh);

    const soundboardFloor = new THREE.Mesh(
        new THREE.ExtrudeGeometry(wingShape, { depth: 0.025, bevelEnabled: false }),
        soundboardMat
    );
    soundboardFloor.rotation.x = Math.PI / 2;
    soundboardFloor.scale.set(0.92, 0.92, 1);
    soundboardFloor.position.set(0, 0.23, -0.02);
    cabinetGroup.add(soundboardFloor);

    // Tapered Turned Legs with Brass Ferrules & Dual Casters
    [[-0.95, 0.88], [0.95, 0.88], [-0.45, -1.12]].forEach(([lx, lz]) => {
        const topBlock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), lacquerMat);
        topBlock.position.set(lx, -0.22, lz);
        cabinetGroup.add(topBlock);

        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.044, 0.96, 16), lacquerMat);
        leg.position.set(lx, -0.72, lz);
        cabinetGroup.add(leg);

        const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.046, 0.08, 16), brassMat);
        ferrule.position.set(lx, -1.18, lz);
        cabinetGroup.add(ferrule);

        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.026, 16), brassMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(lx, -1.24, lz);
        cabinetGroup.add(wheel);
    });

    const lyre = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.94, 0.06), lacquerMat);
    lyre.position.set(0, -0.68, 0.82);
    cabinetGroup.add(lyre);
    [-0.085, 0, 0.085].forEach(px => {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.022, 0.20), brassMat);
        ped.position.set(px, -1.16, 0.94);
        cabinetGroup.add(ped);
    });
    root.add(cabinetGroup);

    // Architectural Cast-Iron Harp Plate WITH Circular Cutouts + Ribs + 36 Fanned Strings + Sheet Music
    const harpGroup = new THREE.Group();
    const plateShape = wingShape.clone();
    // Soundboard lightening holes inside cast iron harp
    [[-0.35, -0.35, 0.18], [0.22, -0.20, 0.16], [0.58, 0.15, 0.13]].forEach(([hx, hy, hr]) => {
        const holePath = new THREE.Path();
        holePath.absarc(hx, hy, hr, 0, Math.PI * 2, true);
        plateShape.holes.push(holePath);
    });
    const plate = new THREE.Mesh(
        new THREE.ExtrudeGeometry(plateShape, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 }),
        antiqueBronzeMat
    );
    plate.rotation.x = Math.PI / 2;
    plate.scale.set(0.86, 0.86, 1);
    plate.position.set(0, 0.26, -0.05);
    harpGroup.add(plate);

    // 26 High-Tension Steel Treble Strings
    for (let i = 0; i < 26; i++) {
        const x = -0.85 + i * 0.068;
        const len = 1.66 - (i / 26) * 0.72;
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, len, 6), steelMat);
        str.rotation.x = Math.PI / 2;
        str.position.set(x, 0.285, -len * 0.34 + 0.44);
        harpGroup.add(str);
    }
    // 10 Diagonal Overstrung Copper Bass Strings
    for (let b = 0; b < 10; b++) {
        const start = new THREE.Vector3(-0.92 + b * 0.04, 0.305, 0.54);
        const end = new THREE.Vector3(0.05 + b * 0.048, 0.305, -0.92 + b * 0.038);
        const dist = start.distanceTo(end);
        const bassStr = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, dist, 6), copperMat);
        bassStr.position.copy(start).add(end).multiplyScalar(0.5);
        bassStr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
        harpGroup.add(bassStr);
    }
    const feltStrip = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.03, 0.08), feltMat);
    feltStrip.position.set(0, 0.295, 0.62);
    harpGroup.add(feltStrip);

    // Music Desk + Engraved Classical Sheet Music
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.42, 0.022), lacquerMat);
    desk.position.set(0, 0.46, 0.72);
    desk.rotation.x = -0.32;
    harpGroup.add(desk);
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.36), new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.75 }));
    sheet.position.set(0, 0.47, 0.74);
    sheet.rotation.x = -0.32;
    harpGroup.add(sheet);
    root.add(harpGroup);

    // High-Precision Individual Keybed (36 White Keys w/ Shadow Gaps + Ebony Sharps)
    const keybedGroup = new THREE.Group();
    const keyBed = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.14, 0.56), lacquerMat);
    keyBed.position.set(0, 0.02, 1.15);
    keybedGroup.add(keyBed);

    [-1.10, 1.10].forEach(cx => {
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.54), lacquerMat);
        cheek.position.set(cx, 0.12, 1.16);
        keybedGroup.add(cheek);
    });

    const numWhite = 36;
    const keyW = 2.06 / numWhite;
    for (let k = 0; k < numWhite; k++) {
        const x = -1.03 + (k + 0.5) * keyW;
        const wKey = new THREE.Mesh(new THREE.BoxGeometry(keyW * 0.85, 0.05, 0.38), ivoryMat);
        wKey.position.set(x, 0.11, 1.22);
        keybedGroup.add(wKey);

        if (k % 7 !== 2 && k % 7 !== 6 && k < numWhite - 1) {
            const bKey = new THREE.Mesh(new THREE.BoxGeometry(keyW * 0.52, 0.068, 0.23), ebonyKeyMat);
            bKey.position.set(x + keyW * 0.5, 0.148, 1.13);
            keybedGroup.add(bKey);
        }
    }
    root.add(keybedGroup);

    // Hinged Mirror Wing Lid + Brass Prop Stick
    const lidGroup = new THREE.Group();
    const lidGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.036, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4, curveSegments: 64
    });
    lidGeo.rotateX(Math.PI / 2);
    const lidPivot = new THREE.Group();
    lidPivot.position.set(-1.12, 0.24, 0);
    const lidMesh = new THREE.Mesh(lidGeo, lacquerMat);
    lidMesh.position.set(1.12, 0, 0);
    lidPivot.add(lidMesh);
    lidPivot.rotation.z = 0.44;
    lidGroup.add(lidPivot);

    const propStick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.98, 12), brassMat);
    propStick.position.set(0.75, 0.65, 0.25);
    propStick.rotation.z = -0.25;
    lidGroup.add(propStick);
    root.add(lidGroup);

    root.rotation.y = -0.45;
    enableShadows(root);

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
            lidPivot.rotation.z = 0.44 + Math.sin(elapsed * 1.1) * 0.018;
        }
    };
}

/* ============================================================================
 * 4. STUDIO DRUM KIT (INS004 — Deep Burgundy Lacquer Shells + Lathe B20 Cymbals)
 * ============================================================================ */
function buildDrumKit() {
    const root = new THREE.Group();

    const shellTex = createWoodTextures('#3b0a14', 'rgba(18, 2, 6, ALPHA)', { vertical: false, ringContrast: 0.28 });
    const cymbalTex = createB20CymbalTexture();
    const resHeadTex = createDrumHeadTexture('SOUNDCRAFT', 'CUSTOM MAPLE SHELLS');

    const shellMat = new THREE.MeshPhysicalMaterial({
        map: shellTex.map, bumpMap: shellTex.bumpMap, bumpScale: 0.008,
        roughness: 0.14, metalness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.04
    });
    const brushedChrome = new THREE.MeshStandardMaterial({ color: 0xd9dee5, roughness: 0.16, metalness: 0.96 });
    const cymbalMat = new THREE.MeshStandardMaterial({
        map: cymbalTex.map, bumpMap: cymbalTex.bumpMap, bumpScale: 0.010,
        roughness: 0.22, metalness: 0.94, side: THREE.DoubleSide
    });
    const frontHeadMat = new THREE.MeshStandardMaterial({ map: resHeadTex, roughness: 0.35 });
    const coatedHeadMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e4, roughness: 0.72 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.9 });

    // 22" Bass Kick Drum + 10 Chrome Lugs + Tension Rods + Kick Pedal & Spurs
    const kickGroup = new THREE.Group();
    const kickShell = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.94, 60, 1, true), shellMat);
    kickShell.rotation.x = Math.PI / 2;
    kickGroup.add(kickShell);

    const kickFront = new THREE.Mesh(new THREE.CircleGeometry(0.75, 60), frontHeadMat);
    kickFront.position.z = 0.46;
    kickGroup.add(kickFront);

    const kickBack = new THREE.Mesh(new THREE.CircleGeometry(0.75, 60), coatedHeadMat);
    kickBack.rotation.y = Math.PI;
    kickBack.position.z = -0.46;
    kickGroup.add(kickBack);

    [-0.48, 0.48].forEach(z => {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.032, 16, 60), shellMat);
        hoop.position.z = z;
        kickGroup.add(hoop);
    });

    for (let l = 0; l < 10; l++) {
        const ang = (l / 10) * Math.PI * 2;
        const lx = Math.cos(ang) * 0.78;
        const ly = Math.sin(ang) * 0.78;
        const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 12), brushedChrome);
        lug.rotation.x = Math.PI / 2;
        lug.position.set(lx, ly, 0);
        kickGroup.add(lug);

        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.96, 8), brushedChrome);
        rod.rotation.x = Math.PI / 2;
        rod.position.set(lx, ly, 0);
        kickGroup.add(rod);
    }

    [-1, 1].forEach(side => {
        const spur = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.75, 12), brushedChrome);
        spur.position.set(side * 0.85, -0.45, 0.28);
        spur.rotation.z = side * -0.58;
        kickGroup.add(spur);
    });
    root.add(kickGroup);

    // Rack Toms & Floor Tom
    const tomsGroup = new THREE.Group();
    const mountPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.46, 14), brushedChrome);
    mountPost.position.set(0, 0.90, 0);
    tomsGroup.add(mountPost);

    [
        { x: -0.38, y: 1.02, z: 0.14, r: 0.28, h: 0.34, rx: 0.38, floor: false },
        { x: 0.38, y: 1.02, z: 0.14, r: 0.32, h: 0.38, rx: 0.38, floor: false },
        { x: 1.06, y: 0.02, z: -0.15, r: 0.42, h: 0.64, rx: 0.05, floor: true }
    ].forEach(t => {
        const tg = new THREE.Group();
        tg.add(new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, t.h, 44), shellMat));
        const head = new THREE.Mesh(new THREE.CircleGeometry(t.r * 0.97, 44), coatedHeadMat);
        head.rotation.x = -Math.PI / 2;
        head.position.y = t.h / 2 + 0.006;
        tg.add(head);

        [-t.h / 2, t.h / 2].forEach(ry => {
            const rim = new THREE.Mesh(new THREE.TorusGeometry(t.r, 0.017, 12, 44), brushedChrome);
            rim.rotation.x = Math.PI / 2;
            rim.position.y = ry;
            tg.add(rim);
        });
        for (let l = 0; l < 6; l++) {
            const a = (l / 6) * Math.PI * 2;
            const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, t.h * 0.85, 8), brushedChrome);
            lug.position.set(Math.cos(a) * (t.r + 0.012), 0, Math.sin(a) * (t.r + 0.012));
            tg.add(lug);
        }
        if (t.floor) {
            for (let fl = 0; fl < 3; fl++) {
                const a = (fl / 3) * Math.PI * 2 + 0.4;
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.88, 10), brushedChrome);
                leg.position.set(Math.cos(a) * (t.r + 0.045), -0.35, Math.sin(a) * (t.r + 0.045));
                tg.add(leg);
            }
        }
        tg.position.set(t.x, t.y, t.z);
        tg.rotation.x = t.rx;
        tomsGroup.add(tg);
    });
    root.add(tomsGroup);

    // Hammered Steel Snare Drum on Double-Braced Tripod
    const snareGroup = new THREE.Group();
    snareGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 44), brushedChrome));
    const snareHead = new THREE.Mesh(new THREE.CircleGeometry(0.35, 44), coatedHeadMat);
    snareHead.rotation.x = -Math.PI / 2;
    snareHead.position.y = 0.115;
    snareGroup.add(snareHead);
    const snareShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.72, 12), brushedChrome);
    snareShaft.position.y = -0.42;
    snareGroup.add(snareShaft);
    for (let fl = 0; fl < 3; fl++) {
        const a = (fl / 3) * Math.PI * 2;
        const tripodLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.48, 10), brushedChrome);
        tripodLeg.position.set(Math.cos(a) * 0.18, -0.78, Math.sin(a) * 0.18);
        tripodLeg.rotation.z = Math.cos(a) * -0.7;
        tripodLeg.rotation.x = Math.sin(a) * 0.7;
        snareGroup.add(tripodLeg);
    }
    snareGroup.position.set(-0.98, 0.28, -0.35);
    root.add(snareGroup);

    // Lathe-Curved Champagne Bronze B20 Cymbals (Authentic curved bell + bow profile!)
    const cymbalsGroup = new THREE.Group();
    [
        { x: -1.18, y: 1.38, z: -0.05, r: 0.48, rz: -0.24 },
        { x: 1.25, y: 1.28, z: -0.10, r: 0.58, rz: 0.20 },
        { x: -1.48, y: 0.85, z: -0.45, r: 0.36, rz: 0 }
    ].forEach(c => {
        const cg = new THREE.Group();
        const profile = [
            new THREE.Vector2(0.008, 0.042),
            new THREE.Vector2(c.r * 0.15, 0.040),
            new THREE.Vector2(c.r * 0.24, 0.015),
            new THREE.Vector2(c.r * 0.65, 0.004),
            new THREE.Vector2(c.r, -0.014)
        ];
        cg.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 56), cymbalMat));
        const felt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 16), rubberMat);
        felt.position.y = 0.052;
        cg.add(felt);

        const standH = c.y + 0.75;
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.020, standH, 12), brushedChrome);
        stand.position.y = -standH / 2;
        cg.add(stand);
        cg.position.set(c.x, c.y, c.z);
        cg.rotation.z = c.rz;
        cymbalsGroup.add(cg);
    });
    root.add(cymbalsGroup);

    root.position.y = -0.32;
    root.scale.setScalar(0.86);
    enableShadows(root);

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
            cymbalsGroup.rotation.z = Math.sin(elapsed * 2.4) * 0.010;
        }
    };
}

/* ============================================================================
 * 5. CLASSICAL TABLA PAIR (INS011 — Aged Hammered Copper Bayan & Dark Sheesham)
 * ============================================================================ */
function buildTablaPair() {
    const root = new THREE.Group();

    const copperTex = createHammeredCopperTextures();
    const sheeshamTex = createWoodTextures('#572610', 'rgba(18, 4, 0, ALPHA)', { vertical: true, ringContrast: 0.42 });
    const bayanSkin = createTablaPudiTextures(-0.22, 0.40);
    const dayanSkin = createTablaPudiTextures(0.0, 0.38);

    const copperMat = new THREE.MeshPhysicalMaterial({
        map: copperTex.map, bumpMap: copperTex.bumpMap, bumpScale: 0.025,
        roughness: 0.24, metalness: 0.92, clearcoat: 0.45
    });
    const sheeshamMat = new THREE.MeshPhysicalMaterial({
        map: sheeshamTex.map, bumpMap: sheeshamTex.bumpMap, bumpScale: 0.014,
        roughness: 0.22, metalness: 0.03, clearcoat: 0.85
    });
    const strapMat = new THREE.MeshStandardMaterial({ color: 0xe6d7bf, roughness: 0.75 });
    const gajaraMat = new THREE.MeshStandardMaterial({
        color: 0xd9c7aa, bumpMap: copperTex.bumpMap, bumpScale: 0.020, roughness: 0.80
    });
    const velvetRedMat = new THREE.MeshStandardMaterial({ color: 0x6b1025, roughness: 0.92 });
    const velvetBlueMat = new THREE.MeshStandardMaterial({ color: 0x162a63, roughness: 0.92 });
    const goldPipingMat = new THREE.MeshStandardMaterial({ color: 0xc99c3c, roughness: 0.26, metalness: 0.88 });

    // Helper: Build contour-hugging leather Baddi strap along a Lathe profile!
    function buildContourStraps(pts, count, radiusScale = 1.015) {
        const straps = new THREE.Group();
        const curve2D = new THREE.SplineCurve(pts.slice(1)); // skip bottom axis point
        for (let i = 0; i < count; i++) {
            const ang = (i / count) * Math.PI * 2;
            const path3D = curve2D.getPoints(12).map(p =>
                new THREE.Vector3(Math.cos(ang) * p.x * radiusScale, p.y, Math.sin(ang) * p.x * radiusScale)
            );
            const tubeCurve = new THREE.CatmullRomCurve3(path3D);
            straps.add(new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 14, 0.011, 6, false), strapMat));
        }
        return straps;
    }

    // --- Left: Copper Kettle Bayan ---
    const bayanPts = [
        new THREE.Vector2(0.01, -0.58),
        new THREE.Vector2(0.42, -0.52),
        new THREE.Vector2(0.74, -0.16),
        new THREE.Vector2(0.76, 0.22),
        new THREE.Vector2(0.62, 0.52),
        new THREE.Vector2(0.56, 0.56)
    ];
    const bayanGroup = new THREE.Group();
    bayanGroup.add(new THREE.Mesh(new THREE.LatheGeometry(bayanPts, 60), copperMat));
    bayanGroup.add(buildContourStraps(bayanPts, 16, 1.015));

    const bayanHeadGroup = new THREE.Group();
    const bDisk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.585, 0.585, 0.028, 60),
        new THREE.MeshStandardMaterial({ map: bayanSkin.map, bumpMap: bayanSkin.bumpMap, bumpScale: 0.012, roughness: 0.58 })
    );
    bDisk.position.y = 0.57;
    bayanHeadGroup.add(bDisk);

    const bGajara = new THREE.Mesh(new THREE.TorusGeometry(0.585, 0.044, 20, 60), gajaraMat);
    bGajara.rotation.x = Math.PI / 2;
    bGajara.position.y = 0.57;
    bayanHeadGroup.add(bGajara);

    const bayanRingGrp = new THREE.Group();
    const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.105, 24, 60), velvetRedMat);
    bRing.rotation.x = Math.PI / 2;
    bayanRingGrp.add(bRing);
    const bGold = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.014, 12, 60), goldPipingMat);
    bGold.rotation.x = Math.PI / 2;
    bayanRingGrp.add(bGold);
    bayanRingGrp.position.y = -0.62;

    bayanGroup.position.x = -0.82;
    bayanHeadGroup.position.x = -0.82;
    bayanRingGrp.position.x = -0.82;

    // --- Right: Seasoned Sheesham Wood Dayan ---
    const dayanPts = [
        new THREE.Vector2(0.01, -0.58),
        new THREE.Vector2(0.46, -0.54),
        new THREE.Vector2(0.50, -0.14),
        new THREE.Vector2(0.44, 0.30),
        new THREE.Vector2(0.38, 0.55)
    ];
    const dayanGroup = new THREE.Group();
    dayanGroup.add(new THREE.Mesh(new THREE.LatheGeometry(dayanPts, 60), sheeshamMat));
    dayanGroup.add(buildContourStraps(dayanPts, 16, 1.025));

    const gatteGroup = new THREE.Group();
    for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const block = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.040, 0.25, 16), sheeshamMat);
        block.position.set(Math.cos(ang) * 0.495, -0.18, Math.sin(ang) * 0.495);
        gatteGroup.add(block);
    }

    const dayanHeadGroup = new THREE.Group();
    const dDisk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.395, 0.395, 0.028, 60),
        new THREE.MeshStandardMaterial({ map: dayanSkin.map, bumpMap: dayanSkin.bumpMap, bumpScale: 0.012, roughness: 0.58 })
    );
    dDisk.position.y = 0.56;
    dayanHeadGroup.add(dDisk);

    const dGajara = new THREE.Mesh(new THREE.TorusGeometry(0.395, 0.038, 20, 60), gajaraMat);
    dGajara.rotation.x = Math.PI / 2;
    dGajara.position.y = 0.56;
    dayanHeadGroup.add(dGajara);

    const dayanRingGrp = new THREE.Group();
    const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.098, 24, 60), velvetBlueMat);
    dRing.rotation.x = Math.PI / 2;
    dayanRingGrp.add(dRing);
    const dGold = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.014, 12, 60), goldPipingMat);
    dGold.rotation.x = Math.PI / 2;
    dayanRingGrp.add(dGold);
    dayanRingGrp.position.y = -0.62;

    dayanGroup.position.x = 0.78;
    gatteGroup.position.x = 0.78;
    dayanHeadGroup.position.x = 0.78;
    dayanRingGrp.position.x = 0.78;

    root.add(bayanGroup, bayanHeadGroup, bayanRingGrp);
    root.add(dayanGroup, gatteGroup, dayanHeadGroup, dayanRingGrp);
    root.rotation.x = 0.28;
    enableShadows(root);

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
            bayanHeadGroup.rotation.y = Math.sin(elapsed * 1.3) * 0.018;
            dayanHeadGroup.rotation.y = -Math.sin(elapsed * 1.3) * 0.018;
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
        subcopy: 'Hand-selected Sitka spruce top paired with dark rosewood back and sides, delivering warm harmonic overtones for acoustic solos and unplugged stages.',
        badge: '360° STUDIO SCULPT · DREADNOUGHT',
        turntableTitle: 'Hand-Crafted Tonewood.',
        turntableDesc: 'Inspect the precision-curved dreadnought chamber, tortoise rosette, ivory edge binding, and ebony fingerboard from every angle.',
        anatomyEyebrow: 'EXPLODED ACOUSTIC ANATOMY',
        anatomyTitle: 'Tonewood, layer by layer.',
        anatomyDesc: 'Scroll to separate the rosewood resonator chamber, Sitka spruce soundboard, sculpted belly bridge, and 20-fret ebony neck.',
        accentHex: '#F59E0B',
        rimHex: 0xf59e0b,
        camZ: 7.4,
        heroOffsetX: 1.15,
        callouts: [
            { title: 'Vintage Sitka Spruce', detail: 'Hand-rubbed sunburst vignette + ivory binding', pos: 'top-[24%] right-[6%]' },
            { title: 'Rosewood & Ebony Neck', detail: '18 frets · Pearloid position markers · Die-cast tuners', pos: 'top-[52%] right-[5%]' },
            { title: 'Sculpted Belly Bridge', detail: 'Compensated ivory saddle · Individually pinned strings', pos: 'bottom-[20%] left-[6%]' }
        ],
        specsTitle: 'Engineered for Stage & Studio.',
        specs: [
            { val: '25.5"', label: 'Scale Length', sub: 'Full concert dreadnought projection' },
            { val: '6', label: 'Bronze Strings', sub: 'Phosphor-bronze light gauge' },
            { val: '18', label: 'Nickel Frets', sub: 'Bound ebony radius fretboard' }
        ]
    },
    electric_guitar: {
        eyebrow: 'ROCK & FUSION · INS017',
        headline: 'Tobacco Sunburst Sustain.',
        subcopy: 'Contoured 2-tone tobacco sunburst alder cutaway armed with three Alnico pole-piece pickups and 6-saddle synchronized tremolo.',
        badge: '360° STAGE ARCHITECTURE',
        turntableTitle: '2-Tone Mirror Lacquer.',
        turntableDesc: 'Deep radial tobacco-amber sunburst clearcoat meets a satin C-profile maple neck engineered for effortless upper-fret bends.',
        anatomyEyebrow: 'ELECTRONICS BREAKDOWN',
        anatomyTitle: 'Tone circuitry, unpacked.',
        anatomyDesc: 'Scroll through the layered separation of triple Alnico pole-piece pickups, 3-ply pickguard, 6-saddle tremolo, and maple neck.',
        accentHex: '#EF4444',
        rimHex: 0xef4444,
        camZ: 7.2,
        heroOffsetX: 1.15,
        callouts: [
            { title: 'Triple Alnico Single-Coils', detail: '18 staggered steel magnet poles · 5-way switch', pos: 'top-[26%] right-[6%]' },
            { title: '6-Saddle Chrome Tremolo', detail: 'Individual intonation blocks + vintage whammy bar', pos: 'top-[54%] left-[6%]' },
            { title: 'Contoured Speed Neck', detail: '6-inline locking tuners · Rosewood inlays', pos: 'bottom-[20%] right-[7%]' }
        ],
        specsTitle: 'Built for High-Gain Precision.',
        specs: [
            { val: '3x', label: 'Alnico Pickups', sub: '18 staggered magnet poles' },
            { val: '6-Sdl', label: 'Synchronized Bridge', sub: 'Precision tremolo action' },
            { val: '21', label: 'Jumbo Frets', sub: 'C-profile satin maple neck' }
        ]
    },
    piano: {
        eyebrow: 'CONCERT GRAND · INS002',
        headline: 'Timeless Hammer Action.',
        subcopy: 'Mirror-ebony grand rim housing an 88-key ivory keybed, crimson felt dampers, and cutout antique bronze harp for concert hall brilliance.',
        badge: '360° GRAND CABINET SCULPT',
        turntableTitle: 'Mirror Lacquer Elegance.',
        turntableDesc: 'From the fluted brass-caster legs and propped acoustic wing lid to the classic sheet music stand, every detail radiates concert poise.',
        anatomyEyebrow: 'EXPLODED INTERNAL HARP',
        anatomyTitle: 'Crafted note by note.',
        anatomyDesc: 'Scroll to watch the hinged lid lift away from the overstrung antique-bronze harp and full graded hammer keybed.',
        accentHex: '#E6C77A',
        rimHex: 0xe6c77a,
        camZ: 7.8,
        heroOffsetX: 1.10,
        callouts: [
            { title: 'Acoustic Wing Lid', detail: 'Mirror-polish polyester lacquer · Solid brass prop', pos: 'top-[24%] right-[7%]' },
            { title: 'Cutout Cast-Iron Harp', detail: 'Diagonal copper bass + high-tension steel lines', pos: 'top-[48%] left-[6%]' },
            { title: 'Weighted Ivory Keybed', detail: 'Crimson dampers · Classical sheet music desk', pos: 'bottom-[18%] right-[7%]' }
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
        subcopy: 'Full 5-piece burgundy-burst shell pack with chrome lugs, ported bass head, and curved champagne-bronze B20 cymbals.',
        badge: '360° FULL STAGE RIG',
        turntableTitle: 'Stage-Ready Shell Geometry.',
        turntableDesc: 'Deep burgundy woodgrain shells fitted with double-braced chrome stands, ported front kick head, and bell-domed B20 cymbals.',
        anatomyEyebrow: 'MODULAR KIT EXPLOSION',
        anatomyTitle: 'Rhythm architecture revealed.',
        anatomyDesc: 'Scroll through the floating separation of curved B20 bronze cymbals, mounted rack toms, chrome snare tripod, and 22" bass kick.',
        accentHex: '#38BDF8',
        rimHex: 0x38bdf8,
        camZ: 7.6,
        heroOffsetX: 1.05,
        callouts: [
            { title: 'B20 Champagne Cymbals', detail: 'Lathe-turned curved bell + bow harmonics', pos: 'top-[24%] right-[6%]' },
            { title: 'Twin Lugged Rack Toms', detail: 'Precision tension rods & chrome hoops', pos: 'top-[50%] left-[6%]' },
            { title: '22" Ported Kick Drum', detail: 'Telescoping spurs · 10 heavy chrome lugs', pos: 'bottom-[18%] right-[7%]' }
        ],
        specsTitle: 'Pro Studio Drum Specifications.',
        specs: [
            { val: '5-Pc', label: 'Acoustic Shell Pack', sub: 'Kick, Snare, 2 Rack Toms & Floor Tom' },
            { val: '10-Lug', label: 'Bass Kick Shell', sub: 'Deep burgundy woodgrain finish' },
            { val: 'B20', label: 'Lathed Cymbals', sub: 'Champagne bronze alloy bells' }
        ]
    },
    tabla: {
        eyebrow: 'INDIAN CLASSICAL · INS011',
        headline: 'Sacred Taal & Resonance.',
        subcopy: 'Antique hand-hammered copper Bayan kettle paired with seasoned dark Sheesham Dayan, curved Baddi leather lacing, and layered Syahi paste.',
        badge: '360° CLASSICAL HERITAGE',
        turntableTitle: 'Hammered Copper & Wood.',
        turntableDesc: 'Contour-hugging leather Baddi lacing and hand-turned Sheesham Gatte dowels hold crisp pitch stability across every classical raga.',
        anatomyEyebrow: 'EXPLODED TABLA ANATOMY',
        anatomyTitle: 'Bayan & Dayan unpacked.',
        anatomyDesc: 'Scroll to inspect the organic goat-skin Pudi heads with Syahi paste, wooden Gatte dowels, and gold-piped velvet Chutta rings.',
        accentHex: '#FB923C',
        rimHex: 0xfb923c,
        camZ: 6.6,
        heroOffsetX: 1.0,
        callouts: [
            { title: 'Hammered Copper Bayan', detail: 'Off-center iron Syahi for deep pitch glide', pos: 'top-[28%] left-[6%]' },
            { title: 'Dark Sheesham Dayan', detail: 'Contour leather Baddi · Braided Gajara rim', pos: 'top-[32%] right-[6%]' },
            { title: 'Gatte & Velvet Rings', detail: '8 hardwood tuning dowels · Gold-piped Chutta', pos: 'bottom-[20%] right-[8%]' }
        ],
        specsTitle: 'Concert Hindustani Specifications.',
        specs: [
            { val: '3.2 kg', label: 'Hammered Bayan', sub: 'Hand-beaten antique copper kettle' },
            { val: '5.5"', label: 'Dayan Head Diameter', sub: 'Seasoned dark Sheesham shell' },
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
        this.scene.environmentIntensity = 1.45;

        const w = window.innerWidth;
        const h = window.innerHeight;
        // 28 deg DSLR telephoto focal length for sleek realistic proportions
        this.camera = new THREE.PerspectiveCamera(28, w / h, 0.1, 100);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(w, h);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.06;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.domElement.style.display = 'block';
        this.renderer.domElement.style.width = '100%';
        this.renderer.domElement.style.height = '100%';

        this.container.innerHTML = '';
        this.container.appendChild(this.renderer.domElement);

        this.envRT = createStudioEnvironment(this.renderer);
        this.scene.environment = this.envRT.texture;

        // Shadow-casting Key Light + Studio Rim + Soft Fill
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
        this.keyLight = new THREE.DirectionalLight(0xfff5e6, 2.2);
        this.keyLight.position.set(4.5, 6.5, 6.0);
        this.keyLight.castShadow = true;
        this.keyLight.shadow.mapSize.set(1024, 1024);
        this.keyLight.shadow.camera.near = 1;
        this.keyLight.shadow.camera.far = 20;
        this.keyLight.shadow.camera.left = -3.2;
        this.keyLight.shadow.camera.right = 3.2;
        this.keyLight.shadow.camera.top = 3.2;
        this.keyLight.shadow.camera.bottom = -3.2;
        this.keyLight.shadow.bias = -0.0005;

        this.rimLight = new THREE.DirectionalLight(0xf59e0b, 1.85);
        this.rimLight.position.set(-5.0, 3.0, -4.5);

        this.fillLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
        this.fillLight.position.set(-2.5, -2.5, 4.5);

        this.scene.add(this.ambientLight, this.keyLight, this.rimLight, this.fillLight);

        // Subtle dark studio ground shadow receiver
        const shadowFloor = new THREE.Mesh(
            new THREE.PlaneGeometry(16, 16),
            new THREE.ShadowMaterial({ opacity: 0.35 })
        );
        shadowFloor.rotation.x = -Math.PI / 2;
        shadowFloor.position.y = -2.2;
        shadowFloor.receiveShadow = true;
        this.scene.add(shadowFloor);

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
        this.camera.position.set(0, isMobile ? 0.15 : 0.10, isMobile ? spec.camZ * 1.45 : spec.camZ);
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
            const hoverBob = Math.sin(elapsed * 1.4) * 0.03;

            this.activeModel.group.position.x = heroShift;
            this.activeModel.group.position.y = hoverBob;
            this.activeModel.group.rotation.y = turntableAngle + this.dragOffset.rotY + this.pointer.x * 0.14 + explodeFactor * 0.35;
            this.activeModel.group.rotation.x = 0.08 + this.dragOffset.rotX + this.pointer.y * 0.09 + explodeFactor * 0.14;
            this.activeModel.group.rotation.z = Math.sin(elapsed * 0.5) * 0.012;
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
