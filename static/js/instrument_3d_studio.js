/**
 * SoundCraft 3D Studio Engine — Real WebGL .GLB/.GLTF + DSLR Fallback & 6-Part Exploded Inspector
 * Features:
 * - Real 3D Photorealistic .GLB / .GLTF Assets (Gibson Les Paul, Acoustic Guitar, Grand Piano, Drum Kit)
 * - Authentic DSLR Sculpted Tabla Pair with Real Photography PBR Leather/Rope/Wood Maps
 * - Universal Matrix-Aware Sub-Mesh Exploded View + Interactive Part Isolation
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_URLS = {
    guitar: '/static/models/acoustic_guitar/scene.gltf',
    electric_guitar: '/static/models/electric_guitar.glb',
    piano: '/static/models/grand_piano/scene.gltf',
    drum_kit: '/static/models/drum_kit.glb'
};

const sharedTexLoader = new THREE.TextureLoader();

function loadPbrTex(url, { isColor = false, repeatX = 1, repeatY = 1 } = {}) {
    const tex = sharedTexLoader.load(url);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    return tex;
}

function smoothStepRange(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
}

const GLB_PART_CATALOG = {
    electric_guitar: [
        { id: 'strings', name: '6 Wound Nickel-Steel Strings', spec: 'Individual gauge steel & bronze strings tensioned to Stopbar', delta: [0, 0, 1.05] },
        { id: 'hardware', name: 'Dual Humbuckers & Control Knobs', spec: 'PAF-style dual coils, amber top-hat pots & selector toggle', delta: [0, 0, 0.72] },
        { id: 'bridge', name: 'Tune-O-Matic Bridge & Tailpiece', spec: 'Chrome precision intonation saddles & die-cast stopbar', delta: [0, -0.24, 0.85] },
        { id: 'headstock', name: 'Angled Headstock & 6 Tuners', spec: 'Pitch-back mahogany headstock with chrome tuning machines', delta: [0, 0.88, -0.18] },
        { id: 'neck', name: 'Set-In Neck & 22 Nickel Frets', spec: 'Bound fingerboard with 22 individual fret wires & nut', delta: [0, 0.44, 0.34] },
        { id: 'body', name: 'Carved Honey-Burst Solid Body', spec: 'Sculpted maple-top & mahogany cutaway body core', delta: [0, -0.12, -0.28] }
    ],
    guitar: [
        { id: 'strings', name: '6 Phosphor-Bronze Strings & Nut', spec: 'Full-scale bronze string course across neck & bridge saddle', delta: [0, 0, 1.05] },
        { id: 'bridge', name: 'Rosewood Bridge & Rosette Inlay', spec: 'Inlaid soundhole rosette ring & compensated saddle block', delta: [0, -0.22, 0.82] },
        { id: 'soundboard', name: 'Spruce Soundboard & Top Binding', spec: 'Acoustic top plate delivering bright dreadnought projection', delta: [0, 0, 0.48] },
        { id: 'headstock', name: 'Mahogany Headstock & Brass Tuners', spec: 'Slotted/solid peghead with open-gear tuning keys', delta: [0, 0.86, 0.12] },
        { id: 'neck', name: 'Fingerboard & Scalloped Neck', spec: 'Reinforced acoustic neck shaft aligned along scale axis', delta: [0, 0.42, 0.25] },
        { id: 'body', name: 'Deep Mahogany Resonator Chamber', spec: 'Hollow acoustic chamber back, ribs & end-block assembly', delta: [0, -0.12, -0.35] }
    ],
    piano: [
        { id: 'logo', name: 'Concert Fallboard & Brass Crest', spec: 'Articulated concert lid emblem & folding fallboard panel', delta: [0, 1.15, 0.15] },
        { id: 'metal', name: 'Cast-Iron Harp, Strings & Pedals', spec: 'Gilded harp frame, tensioned steel strings & 3 brass pedals', delta: [0, 0.78, 0] },
        { id: 'velvet', name: 'Crimson Concert Felt & Dampers', spec: 'Plush crimson damper strip & hammer-rail cushion buffer', delta: [0, 0.56, 0.42] },
        { id: 'wood', name: 'Spruce Soundboard & Action Bed', spec: 'Hand-crowned resonator soundboard & wooden key action bed', delta: [0, 0.26, 0.58] },
        { id: 'body', name: 'Mirror Ebony Grand Cabinet Rim', spec: 'Curved bent-rim concert case supported on grand legs', delta: [0, -0.22, -0.18] },
        { id: 'bench', name: 'Tufted Concert Artist Bench', spec: 'Matching padded leather concert pianist bench pulled out', delta: [0, -0.15, 1.05] }
    ],
    drum_kit: [
        { id: 'cymbals', name: 'B20 Crash, Ride & Hi-Hat Cymbals', spec: 'Paired Hi-Hat cymbals, dual Crashes & studio Ride brass', delta: [0, 1.15, 0] },
        { id: 'stands', name: 'Double-Braced Chrome Boom Stands', spec: 'Telescoping tripod bases, tom arm & snare basket hardware', delta: [0, 0.45, -0.22] },
        { id: 'toms', name: 'Rack Tom & Twin Floor Toms', spec: 'Suspended rack tom + dual floor toms fanned cleanly', delta: [0.55, 0.62, 0.18] },
        { id: 'snare', name: '14" Snare Drum & Strainer', spec: 'Crisp studio snare lifted away from the hi-hat station', delta: [-0.88, 0.48, 0.22] },
        { id: 'kick', name: '22" Deep Bass Kick Drum Shell', spec: 'Low-end resonant kick drum centerpiece anchor', delta: [0, -0.12, 0.35] },
        { id: 'throne', name: 'Padded Concert Drum Throne', spec: 'Adjustable cushioned drummer stool retracted behind kit', delta: [0, -0.15, -1.05] }
    ]
};

function classifyGltfMeshPart(modelKey, meshName, matNames, normCenter, normSize) {
    const nm = (meshName || '').toLowerCase();
    const ms = matNames.join(' ').toLowerCase();

    if (modelKey === 'electric_guitar') {
        if (/^[1-6]string/.test(nm)) return 'strings';
        if (nm.includes('bridge')) return 'bridge';
        if (nm.includes('headstock') || nm.includes('tuner')) return 'headstock';
        if (nm.includes('neck') || nm.includes('nut')) return 'neck';
        if (nm.includes('body')) return 'body';
        return 'hardware'; // Pickups, volume/tone knobs, pickguard & toggle switch
    }

    if (modelKey === 'guitar') {
        if (normCenter.y > 0.72) return 'headstock';
        if (ms.includes('material_11') || ms.includes('color_008') && normCenter.z > 0.28) return 'strings';
        if (ms.includes('color_c08') || ms.includes('material_27_') || ms.includes('stone_marble_1') || ms.includes('edge_color152864')) return 'bridge';
        if (ms.includes('wood_maple') || ms === 'material_27') return 'soundboard';
        if ((ms.includes('stone_marble') || ms.includes('color_00') || ms.includes('edge_color303030')) && normCenter.y > 0.36 && normSize.x < 0.46) return 'neck';
        if (normCenter.z > 0.32 && normCenter.y < 0.45 && normSize.y < 0.55) return 'soundboard';
        return 'body';
    }

    if (modelKey === 'piano') {
        if (ms.includes('chair')) return 'bench';
        if (ms.includes('logo')) return 'logo';
        if (ms.includes('metal')) return 'metal';
        if (ms.includes('velvet')) return 'velvet';
        if (ms.includes('wood')) return 'wood';
        return 'body';
    }

    if (modelKey === 'drum_kit') {
        if (/^(crash|ride|hhb|hht)/.test(nm)) return 'cymbals';
        if (/^(asta|reggi)/.test(nm)) return 'stands';
        if (nm.includes('bigsnare')) return 'snare';
        if (nm.includes('bigtom') || nm.includes('bigfl')) return 'toms';
        if (nm.includes('sgabello')) return 'throne';
        if (nm.includes('bigkick')) return 'kick';
        return 'stands';
    }
    return 'body';
}

function buildWrappedGltfModel(modelKey, gltfScene) {
    const root = new THREE.Group();
    const spec = INSTRUMENT_SPECS[modelKey];
    const stageHolder = new THREE.Group();

    // Rotate drum kit 180 deg + subtle 3/4 angle so BigKick faces camera; give grand piano a concert 3/4 pose
    if (modelKey === 'drum_kit') {
        stageHolder.rotation.y = Math.PI - 0.25;
    } else if (modelKey === 'piano') {
        stageHolder.rotation.y = -0.52;
    }

    stageHolder.add(gltfScene);
    stageHolder.updateMatrixWorld(true);

    // Measure post-transform bounding box and normalize to studio target extent
    const rawBox = new THREE.Box3().setFromObject(stageHolder);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const rawCenter = rawBox.getCenter(new THREE.Vector3());
    const targetExtent = modelKey === 'drum_kit' ? 4.4 : modelKey === 'piano' ? 4.2 : 4.05;
    const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
    const uniformScale = targetExtent / maxDim;

    stageHolder.scale.setScalar(uniformScale);
    stageHolder.position.set(
        -rawCenter.x * uniformScale,
        -rawCenter.y * uniformScale,
        -rawCenter.z * uniformScale
    );
    root.add(stageHolder);
    root.updateMatrixWorld(true);

    // Final normalized bounding box in stage root space for proportional mesh classification
    const normBox = new THREE.Box3().setFromObject(root);
    const normMin = normBox.min;
    const normSpan = normBox.getSize(new THREE.Vector3());

    const catalog = GLB_PART_CATALOG[modelKey] || GLB_PART_CATALOG.guitar;
    const partMap = Object.fromEntries(catalog.map(c => [c.id, { ...c, groups: [] }]));
    const animatedMeshes = [];
    const tmpBox = new THREE.Box3();
    const tmpOriginWorld = new THREE.Vector3();
    const tmpTargetWorld = new THREE.Vector3();
    const tmpDeltaStage = new THREE.Vector3();

    root.traverse(obj => {
        if (!obj.isMesh) return;
        obj.castShadow = true;
        obj.receiveShadow = true;

        // Clone material(s) so part isolation & opacity dimming work safely without cross-mesh bleed
        const matNames = [];
        const matsArr = Array.isArray(obj.material) ? obj.material : [obj.material];
        const clonedMats = matsArr.map(m => {
            if (!m) return m;
            matNames.push(m.name || '');
            const c = m.clone();
            c.userData.__cloned = true;
            c.userData.baseOpacity = c.opacity ?? 1;
            c.userData.baseTransparent = c.transparent ?? false;
            c.userData.baseEmissiveHex = c.emissive ? c.emissive.getHex() : 0x000000;
            c.userData.baseEmissiveInt = c.emissiveIntensity ?? 1.0;
            // Subtle PBR gloss polish for studio lighting
            if (typeof c.envMapIntensity === 'number') c.envMapIntensity = 1.35;
            return c;
        });
        obj.material = Array.isArray(obj.material) ? clonedMats : clonedMats[0];

        // Compute normalized [0..1] mesh center & size inside stage root bounds
        tmpBox.setFromObject(obj);
        const mCtr = tmpBox.getCenter(new THREE.Vector3());
        const mSz = tmpBox.getSize(new THREE.Vector3());
        const relCtr = {
            x: (mCtr.x - normMin.x) / Math.max(normSpan.x, 0.001),
            y: (mCtr.y - normMin.y) / Math.max(normSpan.y, 0.001),
            z: (mCtr.z - normMin.z) / Math.max(normSpan.z, 0.001)
        };
        const relSz = {
            x: mSz.x / Math.max(normSpan.x, 0.001),
            y: mSz.y / Math.max(normSpan.y, 0.001),
            z: mSz.z / Math.max(normSpan.z, 0.001)
        };

        const partId = classifyGltfMeshPart(modelKey, obj.name || obj.parent?.name || '', matNames, relCtr, relSz);
        obj.userData.partId = partId;
        if (partMap[partId]) partMap[partId].groups.push(obj);

        // Compute exact local displacement vector corresponding to desired world/stage delta vector
        const partSpec = partMap[partId] || catalog[0];
        tmpDeltaStage.set(partSpec.delta[0], partSpec.delta[1], partSpec.delta[2]);

        obj.userData.restPos = obj.position.clone();
        if (obj.parent) {
            obj.parent.updateMatrixWorld(true);
            tmpOriginWorld.set(0, 0, 0).applyMatrix4(root.matrixWorld);
            tmpTargetWorld.copy(tmpDeltaStage).applyMatrix4(root.matrixWorld);
            const loc0 = obj.parent.worldToLocal(tmpOriginWorld.clone());
            const loc1 = obj.parent.worldToLocal(tmpTargetWorld.clone());
            obj.userData.localExplodeVec = loc1.sub(loc0);
        } else {
            obj.userData.localExplodeVec = tmpDeltaStage.clone();
        }
        animatedMeshes.push(obj);
    });

    // Only keep parts that actually contain meshes (falling back safely if empty)
    let activeParts = catalog.filter(c => partMap[c.id].groups.length > 0).map(c => partMap[c.id]);
    if (activeParts.length === 0) activeParts = catalog;

    const guideRails = createExplodeGuideRails(spec.rimHex, [
        [[0, -1.8, 0], [0, 1.9, 0]],
        [[0, 0, -1.2], [0, 0, 1.4]]
    ]);
    root.add(guideRails);

    return {
        group: root,
        isRealGltf: true,
        guideRails,
        parts: activeParts,
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            for (let i = 0; i < animatedMeshes.length; i++) {
                const m = animatedMeshes[i];
                m.position.copy(m.userData.restPos).addScaledVector(m.userData.localExplodeVec, k);
            }
            guideRails.userData.railMat.opacity = k * 0.42;
        },
        updateIdle: () => {}
    };
}


/* ============================================================================
 * STUDIO SOFTBOX ENVIRONMENT & PROCEDURAL TEXTURES
 * ============================================================================ */
function createStudioEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x06070a);

    const topBox = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 4),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.0, 2.75), side: THREE.DoubleSide })
    );
    topBox.position.set(0, 7.5, 1.5);
    topBox.rotation.x = Math.PI / 2;
    envScene.add(topBox);

    const leftBox = new THREE.Mesh(
        new THREE.PlaneGeometry(5, 10),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.1, 1.75), side: THREE.DoubleSide })
    );
    leftBox.position.set(-7.5, 2.2, 4.5);
    leftBox.lookAt(0, 0, 0);
    envScene.add(leftBox);

    const rightBox = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 11),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.8, 2.5), side: THREE.DoubleSide })
    );
    rightBox.position.set(7.5, 2.5, -2.5);
    rightBox.lookAt(0, 0, 0);
    envScene.add(rightBox);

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
        dCtx.beginPath(); bCtx.beginPath();
        if (vertical) {
            dCtx.moveTo(pos, 0); bCtx.moveTo(pos, 0);
            dCtx.bezierCurveTo(pos + c1, size * 0.33, pos + c2, size * 0.66, pos, size);
            bCtx.bezierCurveTo(pos + c1, size * 0.33, pos + c2, size * 0.66, pos, size);
        } else {
            dCtx.moveTo(0, pos); bCtx.moveTo(0, pos);
            dCtx.bezierCurveTo(size * 0.33, pos + c1, size * 0.66, pos + c2, size, pos);
            bCtx.bezierCurveTo(size * 0.33, pos + c1, size * 0.66, pos + c2, size, pos);
        }
        dCtx.stroke(); bCtx.stroke();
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
        const x = Math.random() * size, y = Math.random() * size, r = 6 + Math.random() * 18;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(180, 68, 16, 0.55)');
        g.addColorStop(0.6, 'rgba(92, 20, 6, 0.35)');
        g.addColorStop(1, 'rgba(20, 4, 2, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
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
        ctx.beginPath(); ctx.moveTo(x, 0);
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
    ctx.fillRect(w / 2 - 2, 0, 4, h);
    ctx.strokeStyle = '#33302b';
    ctx.lineWidth = 1;
    [40, 275].forEach(pageX => {
        for (let st = 0; st < 5; st++) {
            const sy = 56 + st * 62;
            for (let l = 0; l < 5; l++) {
                ctx.beginPath(); ctx.moveTo(pageX, sy + l * 6); ctx.lineTo(pageX + 195, sy + l * 6); ctx.stroke();
            }
            ctx.fillStyle = '#1f1d1a';
            for (let n = 0; n < 7; n++) {
                const nx = pageX + 14 + n * 26, ny = sy + (n % 4) * 6;
                ctx.beginPath(); ctx.ellipse(nx, ny, 4, 2.8, -0.3, 0, Math.PI * 2); ctx.fill();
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
    const dCtx = dCan.getContext('2d'), bCtx = bCan.getContext('2d');
    dCtx.fillStyle = '#8b431f'; dCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1400; i++) {
        const x = Math.random() * size, y = Math.random() * size, r = 3 + Math.random() * 8;
        const bg = bCtx.createRadialGradient(x, y, 0.5, x, y, r);
        bg.addColorStop(0, 'rgba(35,35,35,0.72)');
        bg.addColorStop(0.75, 'rgba(170,170,170,0.45)');
        bg.addColorStop(1, 'rgba(128,128,128,0)');
        bCtx.fillStyle = bg; bCtx.beginPath(); bCtx.arc(x, y, r, 0, Math.PI * 2); bCtx.fill();
        dCtx.fillStyle = i % 3 === 0 ? 'rgba(235, 155, 95, 0.14)' : 'rgba(55, 22, 8, 0.16)';
        dCtx.beginPath(); dCtx.arc(x, y, r * 0.7, 0, Math.PI * 2); dCtx.fill();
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
    dCan.width = bCan.width = size; dCan.height = bCan.height = size;
    const dCtx = dCan.getContext('2d'), bCtx = bCan.getContext('2d');
    const g = dCtx.createRadialGradient(256, 256, 12, 256, 256, 256);
    g.addColorStop(0.0, '#d8be89'); g.addColorStop(0.22, '#9e7d47');
    g.addColorStop(0.68, '#b59254'); g.addColorStop(1.0, '#cdb074');
    dCtx.fillStyle = g; dCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, size, size);
    for (let r = 14; r < 254; r += 2) {
        dCtx.strokeStyle = `rgba(255, 240, 200, ${(r % 6 === 0 ? 0.12 : 0.04).toFixed(2)})`;
        dCtx.lineWidth = 1; dCtx.beginPath(); dCtx.arc(256, 256, r, 0, Math.PI * 2); dCtx.stroke();
        bCtx.strokeStyle = r % 4 === 0 ? '#a4a4a4' : '#5e5e5e';
        bCtx.lineWidth = 1; bCtx.beginPath(); bCtx.arc(256, 256, r, 0, Math.PI * 2); bCtx.stroke();
    }
    const map = new THREE.CanvasTexture(dCan); map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(bCan);
    return { map, bumpMap };
}

function createTablaPudiTextures(offsetX = 0, syahiRadiusRatio = 0.39) {
    const size = 512;
    const dCan = document.createElement('canvas'), bCan = document.createElement('canvas');
    dCan.width = bCan.width = size; dCan.height = bCan.height = size;
    const dCtx = dCan.getContext('2d'), bCtx = bCan.getContext('2d');
    const skinGrad = dCtx.createRadialGradient(256, 256, 30, 256, 256, 256);
    skinGrad.addColorStop(0, '#eee2cb'); skinGrad.addColorStop(0.75, '#dcc9a8');
    skinGrad.addColorStop(0.90, '#bea580'); skinGrad.addColorStop(1.0, '#967c59');
    dCtx.fillStyle = skinGrad; dCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#828282'; bCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 600; i++) {
        dCtx.fillStyle = `rgba(110, 82, 48, ${(Math.random() * 0.08).toFixed(3)})`;
        dCtx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
    dCtx.strokeStyle = 'rgba(105, 76, 44, 0.55)'; dCtx.lineWidth = 14;
    dCtx.beginPath(); dCtx.arc(256, 256, 206, 0, Math.PI * 2); dCtx.stroke();
    const sx = 256 + offsetX * 256, sy = 256, sr = syahiRadiusRatio * 256;
    const syGrad = dCtx.createRadialGradient(sx, sy, 2, sx, sy, sr);
    syGrad.addColorStop(0.0, '#101012'); syGrad.addColorStop(0.78, '#19191d');
    syGrad.addColorStop(0.95, '#2b282b'); syGrad.addColorStop(1.0, 'rgba(30,28,30,0)');
    dCtx.fillStyle = syGrad; dCtx.beginPath(); dCtx.arc(sx, sy, sr, 0, Math.PI * 2); dCtx.fill();
    for (let k = 0.2; k < 0.94; k += 0.1) {
        dCtx.strokeStyle = 'rgba(255,255,255,0.03)'; dCtx.lineWidth = 1.5;
        dCtx.beginPath(); dCtx.arc(sx, sy, sr * k, 0, Math.PI * 2); dCtx.stroke();
        bCtx.strokeStyle = '#9c9c9c'; bCtx.lineWidth = 2.5;
        bCtx.beginPath(); bCtx.arc(sx, sy, sr * k, 0, Math.PI * 2); bCtx.stroke();
    }
    const map = new THREE.CanvasTexture(dCan); map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(bCan);
    return { map, bumpMap };
}

function createDrumHeadTexture(brand, series) {
    const size = 512;
    const can = document.createElement('canvas'); can.width = can.height = size;
    const ctx = can.getContext('2d');
    const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    grad.addColorStop(0, '#141519'); grad.addColorStop(0.85, '#090a0d'); grad.addColorStop(1, '#020203');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(256, 256, 212, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#000'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(345, 335, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.textAlign = 'center';
    ctx.font = 'bold 42px Georgia, serif'; ctx.fillText(brand, 256, 224);
    ctx.fillStyle = '#94a3b8'; ctx.font = '600 17px monospace'; ctx.fillText(series, 256, 260);
    const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function enableShadowsAndTag(group, partId) {
    group.userData.partId = partId;
    group.traverse(obj => {
        if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            obj.userData.partId = partId;
            if (obj.material && !obj.material.userData.__cloned) {
                obj.material = obj.material.clone();
                obj.material.userData.__cloned = true;
                obj.material.userData.baseEmissiveHex = obj.material.emissive ? obj.material.emissive.getHex() : 0;
                obj.material.userData.baseEmissiveInt = obj.material.emissiveIntensity || 0;
                obj.material.userData.baseOpacity = obj.material.opacity ?? 1;
                obj.material.userData.baseTransparent = obj.material.transparent ?? false;
            }
        }
    });
}

function createExplodeGuideRails(colorHex, segments) {
    const railGroup = new THREE.Group();
    const mat = new THREE.LineDashedMaterial({
        color: colorHex,
        dashSize: 0.08,
        gapSize: 0.05,
        transparent: true,
        opacity: 0.0
    });
    segments.forEach(([p1, p2]) => {
        const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...p1), new THREE.Vector3(...p2)]);
        const line = new THREE.Line(geo, mat);
        line.computeLineDistances();
        railGroup.add(line);
    });
    railGroup.userData.railMat = mat;
    return railGroup;
}

/* ============================================================================
 * 1. ACOUSTIC GUITAR — 6 Discrete Explodable Components
 * ============================================================================ */
function buildAcousticGuitar() {
    const root = new THREE.Group();

    const spruceTex = createWoodTextures('#c98f4d', 'rgba(92, 46, 12, ALPHA)', { vertical: true, vignette: true, ringContrast: 0.16 });
    const rosewoodTex = createWoodTextures('#2a120a', 'rgba(8, 2, 0, ALPHA)', { vertical: true, ringContrast: 0.35 });
    const ebonyTex = createWoodTextures('#171412', 'rgba(0, 0, 0, ALPHA)', { vertical: true, ringContrast: 0.22 });
    const tortTex = createTortoiseTexture();

    const spruceMat = new THREE.MeshPhysicalMaterial({ map: spruceTex.map, bumpMap: spruceTex.bumpMap, bumpScale: 0.005, roughness: 0.18, clearcoat: 0.95, clearcoatRoughness: 0.08 });
    const rosewoodMat = new THREE.MeshPhysicalMaterial({ map: rosewoodTex.map, bumpMap: rosewoodTex.bumpMap, bumpScale: 0.009, roughness: 0.20, clearcoat: 0.88, clearcoatRoughness: 0.10 });
    const ebonyMat = new THREE.MeshStandardMaterial({ map: ebonyTex.map, bumpMap: ebonyTex.bumpMap, bumpScale: 0.006, roughness: 0.48 });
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

    // Part 1: Resonator Body Back & Sides
    const bodyBackGroup = new THREE.Group();
    const backGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: 0.39, bevelEnabled: true, bevelThickness: 0.032, bevelSize: 0.025, bevelSegments: 6, curveSegments: 64 });
    backGeo.center();
    const backMesh = new THREE.Mesh(backGeo, rosewoodMat);
    backMesh.position.z = -0.06;
    bodyBackGroup.add(backMesh);
    const heelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.32, 20), rosewoodMat);
    heelCap.rotation.x = Math.PI / 2; heelCap.position.set(0, 1.18, -0.02);
    bodyBackGroup.add(heelCap);

    // Part 2: Sitka Spruce Soundboard & Rosette
    const soundboardGroup = new THREE.Group();
    const topGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.015, bevelSegments: 4, curveSegments: 64 });
    topGeo.center();
    const topMesh = new THREE.Mesh(topGeo, spruceMat);
    topMesh.position.z = 0.175;
    soundboardGroup.add(topMesh);
    const edgeCurve = new THREE.CatmullRomCurve3(bodyShape.getPoints(120).map(p => new THREE.Vector3(p.x, p.y, 0.202)), true);
    soundboardGroup.add(new THREE.Mesh(new THREE.TubeGeometry(edgeCurve, 140, 0.014, 8, true), ivoryMat));
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.285, 64), new THREE.MeshBasicMaterial({ color: 0x050302 }));
    hole.position.set(0, 0.24, 0.202);
    soundboardGroup.add(hole);
    [0.292, 0.312, 0.332].forEach((r, idx) => {
        const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + (idx === 1 ? 0.012 : 0.006), 64), idx === 1 ? tortoiseMat : ivoryMat);
        ring.position.set(0, 0.24, 0.203);
        soundboardGroup.add(ring);
    });

    // Part 3: Tortoise Pickguard, Belly Bridge, Saddle & 6 Bridge Pins
    const bridgeGroup = new THREE.Group();
    const pgShape = new THREE.Shape();
    pgShape.moveTo(0.22, 0.32); pgShape.bezierCurveTo(0.46, 0.24, 0.62, -0.05, 0.44, -0.36);
    pgShape.bezierCurveTo(0.32, -0.45, 0.21, -0.24, 0.27, -0.03); pgShape.bezierCurveTo(0.31, 0.12, 0.29, 0.25, 0.22, 0.32);
    const pgMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(pgShape, { depth: 0.006, bevelEnabled: false }), tortoiseMat);
    pgMesh.position.z = 0.202;
    bridgeGroup.add(pgMesh);

    const brShape = new THREE.Shape();
    brShape.moveTo(-0.33, -0.04); brShape.lineTo(0.33, -0.04);
    brShape.bezierCurveTo(0.32, 0.04, 0.18, 0.06, 0.10, 0.068); brShape.lineTo(-0.10, 0.068);
    brShape.bezierCurveTo(-0.18, 0.06, -0.32, 0.04, -0.33, -0.04);
    const bridgeMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(brShape, { depth: 0.038, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 }), ebonyMat);
    bridgeMesh.position.set(0, -0.58, 0.202);
    bridgeGroup.add(bridgeMesh);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.015, 0.025), ivoryMat);
    saddle.position.set(0, -0.545, 0.245); saddle.rotation.z = -0.04;
    bridgeGroup.add(saddle);
    for (let i = 0; i < 6; i++) {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.014, 0.022, 12), ivoryMat);
        pin.rotation.x = Math.PI / 2; pin.position.set(-0.135 + i * 0.054, -0.59, 0.248);
        bridgeGroup.add(pin);
    }

    // Part 4: Mahogany Neck, Ebony Fretboard, 18 Frets & Headstock
    const neckGroup = new THREE.Group();
    const neckShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.128, 1.88, 24, 1, false, 0, Math.PI), rosewoodMat);
    neckShaft.rotation.y = Math.PI / 2; neckShaft.position.set(0, 1.72, 0.15);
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
        fret.rotation.z = Math.PI / 2; fret.position.set(0, yPos, 0.189);
        neckGroup.add(fret);
        if ([2, 4, 6, 8, 11, 14].includes(f)) {
            (f === 11 ? [-0.05, 0.05] : [0]).forEach(dx => {
                const dot = new THREE.Mesh(new THREE.CircleGeometry(0.011, 14), ivoryMat);
                dot.position.set(dx, yPos - 0.054, 0.189);
                neckGroup.add(dot);
            });
        }
    }
    const headShape = new THREE.Shape();
    headShape.moveTo(-0.11, 0); headShape.lineTo(-0.155, 0.44);
    headShape.quadraticCurveTo(0, 0.48, 0.155, 0.44); headShape.lineTo(0.11, 0); headShape.closePath();
    const headstock = new THREE.Mesh(new THREE.ExtrudeGeometry(headShape, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006 }), rosewoodMat);
    headstock.position.set(0, 2.65, 0.13); headstock.rotation.x = -0.20;
    neckGroup.add(headstock);

    // Part 5: 6 Chrome Die-Cast Tuning Machines (Left & Right separated!)
    const tunersLeft = new THREE.Group();
    const tunersRight = new THREE.Group();
    for (let t = 0; t < 3; t++) {
        const yP = 2.75 + t * 0.13;
        [-1, 1].forEach(side => {
            const targetGrp = side === -1 ? tunersLeft : tunersRight;
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.065, 14), brushedSteel);
            post.rotation.x = Math.PI / 2 - 0.20;
            post.position.set(side * 0.09, yP, 0.175 - t * 0.026);
            targetGrp.add(post);
            const button = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.018, 16), brushedSteel);
            button.scale.set(1.4, 0.8, 1.0);
            button.position.set(side * 0.195, yP, 0.132 - t * 0.026);
            targetGrp.add(button);
        });
    }

    // Part 6: 6 Phosphor-Bronze & Steel Strings
    const stringsGroup = new THREE.Group();
    for (let s = 0; s < 6; s++) {
        const xBot = -0.135 + s * 0.054, xTop = -0.088 + s * 0.0352;
        const start = new THREE.Vector3(xBot, -0.545, 0.258), end = new THREE.Vector3(xTop, 2.66, 0.202);
        const dist = start.distanceTo(end), rad = 0.0038 - s * 0.00042;
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, dist, 8), s < 4 ? bronzeWire : steelWire);
        wire.position.copy(start).add(end).multiplyScalar(0.5);
        wire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
        stringsGroup.add(wire);
    }

    enableShadowsAndTag(bodyBackGroup, 'body');
    enableShadowsAndTag(soundboardGroup, 'soundboard');
    enableShadowsAndTag(bridgeGroup, 'bridge');
    enableShadowsAndTag(neckGroup, 'neck');
    enableShadowsAndTag(tunersLeft, 'tuners');
    enableShadowsAndTag(tunersRight, 'tuners');
    enableShadowsAndTag(stringsGroup, 'strings');

    const guideRails = createExplodeGuideRails(0xf59e0b, [
        [[0, -0.3, -1.0], [0, -0.3, 1.6]],
        [[0, 1.1, 0.15], [0, 2.2, 0.15]]
    ]);

    root.add(bodyBackGroup, soundboardGroup, bridgeGroup, neckGroup, tunersLeft, tunersRight, stringsGroup, guideRails);
    const container = new THREE.Group();
    root.position.y = -0.78; root.scale.setScalar(0.95);
    container.add(root);

    return {
        group: container,
        guideRails,
        parts: [
            { id: 'body', name: 'Rosewood Resonator Body', spec: 'Deep acoustic chamber · Curved back & sides', groups: [bodyBackGroup] },
            { id: 'soundboard', name: 'Sitka Spruce Soundboard', spec: 'Sunburst spruce top · Herringbone rosette & ivory binding', groups: [soundboardGroup] },
            { id: 'bridge', name: 'Belly Bridge & Tortoise Guard', spec: 'Compensated ivory saddle · 6 ivory bridge pins', groups: [bridgeGroup] },
            { id: 'neck', name: 'Ebony Neck & 18-Fret Board', spec: 'C-profile heel · Pearloid markers · Slanted headstock', groups: [neckGroup] },
            { id: 'tuners', name: '6x Chrome Tuning Machines', spec: 'Sealed die-cast 18:1 precision gear heads', groups: [tunersLeft, tunersRight] },
            { id: 'strings', name: 'Phosphor-Bronze Strings (6)', spec: '4 wound bronze basses + 2 high-carbon steel trebles', groups: [stringsGroup] }
        ],
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            bodyBackGroup.position.z = -k * 0.95;
            soundboardGroup.position.z = k * 0.35;
            bridgeGroup.position.z = k * 0.92;
            stringsGroup.position.z = k * 1.48;
            neckGroup.position.y = k * 0.72;
            tunersLeft.position.set(-k * 0.42, k * 0.72, 0);
            tunersRight.position.set(k * 0.42, k * 0.72, 0);
            guideRails.userData.railMat.opacity = k * 0.45;
        },
        updateIdle: (elapsed) => {
            stringsGroup.position.x = Math.sin(elapsed * 3.0) * 0.0015;
        }
    };
}

/* ============================================================================
 * 2. ELECTRIC GUITAR — 6 Discrete Explodable Components
 * ============================================================================ */
function buildElectricGuitar() {
    const root = new THREE.Group();

    const sunburstTex = createTobaccoSunburstTexture();
    const mapleTex = createWoodTextures('#d9b277', 'rgba(138, 86, 36, ALPHA)', { vertical: true, ringContrast: 0.14 });
    const roseTex = createWoodTextures('#26120c', 'rgba(8, 2, 0, ALPHA)', { vertical: true, ringContrast: 0.3 });

    const bodyGlossMat = new THREE.MeshPhysicalMaterial({ map: sunburstTex, roughness: 0.07, metalness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.025 });
    const parchmentMat = new THREE.MeshPhysicalMaterial({ color: 0xeae4d3, roughness: 0.22, clearcoat: 0.5 });
    const mapleMat = new THREE.MeshPhysicalMaterial({ map: mapleTex.map, bumpMap: mapleTex.bumpMap, bumpScale: 0.005, roughness: 0.22, clearcoat: 0.6 });
    const roseMat = new THREE.MeshStandardMaterial({ map: roseTex.map, bumpMap: roseTex.bumpMap, bumpScale: 0.008, roughness: 0.44 });
    const brushedSteel = new THREE.MeshStandardMaterial({ color: 0xdce1e7, roughness: 0.16, metalness: 0.96 });
    const pickupCream = new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.34 });

    const s = new THREE.Shape();
    s.moveTo(0, -1.18); s.bezierCurveTo(0.75, -1.18, 0.86, -0.58, 0.66, -0.15);
    s.bezierCurveTo(0.56, 0.12, 0.72, 0.56, 0.50, 0.78); s.bezierCurveTo(0.36, 0.86, 0.26, 0.42, 0.16, 0.45);
    s.lineTo(-0.16, 0.45); s.bezierCurveTo(-0.24, 0.45, -0.35, 1.08, -0.56, 1.05);
    s.bezierCurveTo(-0.74, 1.00, -0.60, 0.35, -0.68, -0.12); s.bezierCurveTo(-0.88, -0.58, -0.75, -1.18, 0, -1.18);

    // Part 1: Contoured Sunburst Alder Body
    const bodyGroup = new THREE.Group();
    const bodyGeo = new THREE.ExtrudeGeometry(s, { depth: 0.23, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.045, bevelSegments: 7, curveSegments: 64 });
    bodyGeo.center();
    bodyGroup.add(new THREE.Mesh(bodyGeo, bodyGlossMat));
    const jackBoat = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.14, 16), brushedSteel);
    jackBoat.rotation.z = 0.75; jackBoat.position.set(0.44, -0.82, 0.155);
    bodyGroup.add(jackBoat);

    // Part 2: 3-Ply Shielded Pickguard
    const pickguardGroup = new THREE.Group();
    const pgShape = new THREE.Shape();
    pgShape.moveTo(-0.22, 0.42); pgShape.bezierCurveTo(-0.36, 0.32, -0.35, -0.05, -0.25, -0.45);
    pgShape.bezierCurveTo(-0.08, -0.56, 0.36, -0.88, 0.52, -0.70);
    pgShape.bezierCurveTo(0.62, -0.50, 0.45, 0.10, 0.38, 0.42); pgShape.bezierCurveTo(0.28, 0.52, -0.05, 0.46, -0.22, 0.42);
    const guardDarkCore = new THREE.Mesh(new THREE.ExtrudeGeometry(pgShape, { depth: 0.008, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 }));
    guardDarkCore.position.z = 0.163;
    pickguardGroup.add(guardDarkCore);
    const guardTop = new THREE.Mesh(new THREE.ExtrudeGeometry(pgShape, { depth: 0.011, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003 }), parchmentMat);
    guardTop.position.z = 0.168;
    pickguardGroup.add(guardTop);

    // Part 3: Triple Alnico Single-Coil Pickups + Control Knobs
    const pickupsGroup = new THREE.Group();
    [0.22, -0.04, -0.30].forEach((yOff, idx) => {
        const puGrp = new THREE.Group();
        puGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.09, 0.036), pickupCream));
        for (let p = 0; p < 6; p++) {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.042, 12), brushedSteel);
            pole.rotation.x = Math.PI / 2; pole.position.set(-0.145 + p * 0.058, 0, 0.003);
            puGrp.add(pole);
        }
        puGrp.position.set(0, yOff, 0.194);
        if (idx === 2) puGrp.rotation.z = -0.18;
        pickupsGroup.add(puGrp);
    });
    for (let k = 0; k < 3; k++) {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.050, 0.048, 24), pickupCream);
        knob.rotation.x = Math.PI / 2; knob.position.set(0.28 + k * 0.068, -0.34 - k * 0.145, 0.198);
        pickupsGroup.add(knob);
    }
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.05, 0.055), pickupCream);
    sw.position.set(0.35, -0.66, 0.20); sw.rotation.z = 0.35;
    pickupsGroup.add(sw);

    // Part 4: 6-Saddle Synchronized Chrome Tremolo Bridge + Whammy
    const bridgeGroup = new THREE.Group();
    const bridgePlate = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.02), brushedSteel);
    bridgePlate.position.set(0, -0.60, 0.175);
    bridgeGroup.add(bridgePlate);
    for (let sd = 0; sd < 6; sd++) {
        const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.09, 0.028), brushedSteel);
        saddle.position.set(-0.145 + sd * 0.058, -0.56, 0.196);
        bridgeGroup.add(saddle);
    }
    const whammy = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.54, 12), brushedSteel);
    whammy.rotation.z = -0.52; whammy.rotation.x = 0.22; whammy.position.set(0.31, -0.74, 0.245);
    bridgeGroup.add(whammy);
    const whammyTip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.015, 0.10, 12), pickupCream);
    whammyTip.rotation.z = -0.52; whammyTip.rotation.x = 0.22; whammyTip.position.set(0.45, -0.97, 0.295);
    bridgeGroup.add(whammyTip);

    // Part 5: Satin Maple Neck & 6-Inline Headstock
    const neckGroup = new THREE.Group();
    const neckBack = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.122, 2.02, 24, 1, false, 0, Math.PI), mapleMat);
    neckBack.rotation.y = Math.PI / 2; neckBack.position.set(0, 1.48, 0.12);
    neckGroup.add(neckBack);
    const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.236, 1.98, 0.025), roseMat);
    fretboard.position.set(0, 1.48, 0.145);
    neckGroup.add(fretboard);
    for (let f = 0; f < 21; f++) {
        const yP = 0.54 + f * 0.096;
        const fret = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0036, 0.232, 8), brushedSteel);
        fret.rotation.z = Math.PI / 2; fret.position.set(0, yP, 0.159);
        neckGroup.add(fret);
        if ([2, 4, 6, 8, 11, 14, 16, 18].includes(f)) {
            const dot = new THREE.Mesh(new THREE.CircleGeometry(0.011, 12), parchmentMat);
            dot.position.set(0, yP - 0.046, 0.159);
            neckGroup.add(dot);
        }
    }
    const headShape = new THREE.Shape();
    headShape.moveTo(-0.11, 0); headShape.lineTo(-0.145, 0.58);
    headShape.bezierCurveTo(-0.08, 0.70, 0.14, 0.68, 0.17, 0.48);
    headShape.bezierCurveTo(0.13, 0.32, 0.10, 0.18, 0.11, 0); headShape.closePath();
    const headstock = new THREE.Mesh(new THREE.ExtrudeGeometry(headShape, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.006 }), mapleMat);
    headstock.position.set(0, 2.48, 0.09);
    neckGroup.add(headstock);
    for (let t = 0; t < 6; t++) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 12), brushedSteel);
        post.rotation.x = Math.PI / 2; post.position.set(-0.085, 2.58 + t * 0.082, 0.135);
        neckGroup.add(post);
        const tuner = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.032, 12), brushedSteel);
        tuner.position.set(-0.165, 2.58 + t * 0.082, 0.112); tuner.rotation.z = Math.PI / 2;
        neckGroup.add(tuner);
    }

    // Part 6: Nickel Steel Strings
    const stringsGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0034 - i * 0.0003, 0.0034 - i * 0.0003, 3.08, 8), brushedSteel);
        wire.position.set(-0.088 + i * 0.0352, 0.96, 0.205);
        stringsGroup.add(wire);
    }

    enableShadowsAndTag(bodyGroup, 'body');
    enableShadowsAndTag(pickguardGroup, 'pickguard');
    enableShadowsAndTag(pickupsGroup, 'pickups');
    enableShadowsAndTag(bridgeGroup, 'bridge');
    enableShadowsAndTag(neckGroup, 'neck');
    enableShadowsAndTag(stringsGroup, 'strings');

    const guideRails = createExplodeGuideRails(0xef4444, [
        [[0, -0.2, -0.9], [0, -0.2, 1.8]],
        [[0, 0.9, 0.15], [0, 2.1, 0.15]]
    ]);

    root.add(bodyGroup, pickguardGroup, pickupsGroup, bridgeGroup, neckGroup, stringsGroup, guideRails);
    const container = new THREE.Group();
    root.position.y = -0.75;
    container.add(root);

    return {
        group: container,
        guideRails,
        parts: [
            { id: 'body', name: '2-Tone Sunburst Alder Body', spec: 'Contoured gloss polyurethane chamber + recessed jack', groups: [bodyGroup] },
            { id: 'pickguard', name: '3-Ply Parchment Pickguard', spec: 'EMI-shielded cream/black/cream pickguard assembly', groups: [pickguardGroup] },
            { id: 'pickups', name: '3x Alnico Pickups & Pots', spec: '18 staggered pole pieces · 5-way blade switch · Vol/Tone', groups: [pickupsGroup] },
            { id: 'bridge', name: '6-Saddle Tremolo & Whammy', spec: 'Individually intonated steel saddles + pitch vibrato arm', groups: [bridgeGroup] },
            { id: 'neck', name: 'C-Profile Maple Neck & Tuners', spec: '21 jumbo frets · Rosewood fingerboard · 6-inline headstock', groups: [neckGroup] },
            { id: 'strings', name: 'Nickel-Wound Steel Strings', spec: 'Super-slinky 09-42 bright stage gauge set', groups: [stringsGroup] }
        ],
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            bodyGroup.position.z = -k * 0.85;
            pickguardGroup.position.z = k * 0.45;
            pickupsGroup.position.z = k * 0.98;
            bridgeGroup.position.set(0, -k * 0.22, k * 1.38);
            stringsGroup.position.z = k * 1.75;
            neckGroup.position.y = k * 0.72;
            guideRails.userData.railMat.opacity = k * 0.45;
        },
        updateIdle: (elapsed) => {
            whammy.rotation.z = -0.52 + Math.sin(elapsed * 2.0) * 0.035;
        }
    };
}

/* ============================================================================
 * 3. CONCERT GRAND PIANO — 6 Discrete Explodable Components
 * ============================================================================ */
function buildGrandPiano() {
    const root = new THREE.Group();

    const spruceTex = createWoodTextures('#c99654', 'rgba(110, 65, 22, ALPHA)', { vertical: false, ringContrast: 0.18 });
    const sheetTex = createSheetMusicTexture();

    const lacquerMat = new THREE.MeshPhysicalMaterial({ color: 0x050608, roughness: 0.04, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.015 });
    const antiqueBronzeMat = new THREE.MeshStandardMaterial({ color: 0xb08742, roughness: 0.28, metalness: 0.88 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a448, roughness: 0.18, metalness: 0.95 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xa35a30, roughness: 0.22, metalness: 0.92 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xd4dbe2, roughness: 0.18, metalness: 0.95 });
    const feltMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.94 });
    const soundboardMat = new THREE.MeshStandardMaterial({ map: spruceTex.map, bumpMap: spruceTex.bumpMap, bumpScale: 0.008, roughness: 0.36 });
    const ivoryMat = new THREE.MeshPhysicalMaterial({ color: 0xf7f5ed, roughness: 0.15, clearcoat: 0.7 });
    const ebonyKeyMat = new THREE.MeshPhysicalMaterial({ color: 0x0d0d10, roughness: 0.22, clearcoat: 0.6 });

    const wingShape = new THREE.Shape();
    wingShape.moveTo(-1.15, -1.05); wingShape.lineTo(1.15, -1.05); wingShape.lineTo(1.15, 0.15);
    wingShape.bezierCurveTo(1.15, 0.96, 0.44, 1.46, -0.36, 1.38);
    wingShape.bezierCurveTo(-0.96, 1.32, -1.15, 0.64, -1.15, 0.0); wingShape.closePath();

    // Part 1: Mirror Ebony Cabinet Rim & Sitka Spruce Soundboard
    const cabinetGroup = new THREE.Group();
    const rimGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.40, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 5, curveSegments: 64 });
    rimGeo.rotateX(Math.PI / 2);
    const cabinetMesh = new THREE.Mesh(rimGeo, lacquerMat); cabinetMesh.position.y = 0.20;
    cabinetGroup.add(cabinetMesh);
    const soundboardFloor = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.025, bevelEnabled: false }), soundboardMat);
    soundboardFloor.rotation.x = Math.PI / 2; soundboardFloor.scale.set(0.92, 0.92, 1); soundboardFloor.position.set(0, 0.23, -0.02);
    cabinetGroup.add(soundboardFloor);

    // Part 2: Fluted Turned Legs, Casters & 3-Brass Pedal Lyre
    const legsGroup = new THREE.Group();
    [[-0.95, 0.88], [0.95, 0.88], [-0.45, -1.12]].forEach(([lx, lz]) => {
        const topBlock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), lacquerMat); topBlock.position.set(lx, -0.22, lz); legsGroup.add(topBlock);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.044, 0.96, 16), lacquerMat); leg.position.set(lx, -0.72, lz); legsGroup.add(leg);
        const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.046, 0.08, 16), brassMat); ferrule.position.set(lx, -1.18, lz); legsGroup.add(ferrule);
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.026, 16), brassMat); wheel.rotation.z = Math.PI / 2; wheel.position.set(lx, -1.24, lz); legsGroup.add(wheel);
    });
    const lyre = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.94, 0.06), lacquerMat); lyre.position.set(0, -0.68, 0.82); legsGroup.add(lyre);
    [-0.085, 0, 0.085].forEach(px => {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.022, 0.20), brassMat); ped.position.set(px, -1.16, 0.94); legsGroup.add(ped);
    });

    // Part 3: Cutout Cast-Iron Golden Harp & Overstrung Copper/Steel Strings
    const harpGroup = new THREE.Group();
    const plateShape = wingShape.clone();
    [[-0.35, -0.35, 0.18], [0.22, -0.20, 0.16], [0.58, 0.15, 0.13]].forEach(([hx, hy, hr]) => {
        const hp = new THREE.Path(); hp.absarc(hx, hy, hr, 0, Math.PI * 2, true); plateShape.holes.push(hp);
    });
    const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(plateShape, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008 }), antiqueBronzeMat);
    plate.rotation.x = Math.PI / 2; plate.scale.set(0.86, 0.86, 1); plate.position.set(0, 0.26, -0.05);
    harpGroup.add(plate);
    for (let i = 0; i < 26; i++) {
        const x = -0.85 + i * 0.068, len = 1.66 - (i / 26) * 0.72;
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, len, 6), steelMat);
        str.rotation.x = Math.PI / 2; str.position.set(x, 0.285, -len * 0.34 + 0.44);
        harpGroup.add(str);
    }
    for (let b = 0; b < 10; b++) {
        const start = new THREE.Vector3(-0.92 + b * 0.04, 0.305, 0.54), end = new THREE.Vector3(0.05 + b * 0.048, 0.305, -0.92 + b * 0.038);
        const bassStr = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, start.distanceTo(end), 6), copperMat);
        bassStr.position.copy(start).add(end).multiplyScalar(0.5);
        bassStr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
        harpGroup.add(bassStr);
    }

    // Part 4: Music Desk, Sheet Music & Felt Hammer Damper Rail
    const deskGroup = new THREE.Group();
    const feltStrip = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.03, 0.08), feltMat); feltStrip.position.set(0, 0.295, 0.62); deskGroup.add(feltStrip);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.42, 0.022), lacquerMat); desk.position.set(0, 0.46, 0.72); desk.rotation.x = -0.32; deskGroup.add(desk);
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.36), new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.75 }));
    sheet.position.set(0, 0.47, 0.74); sheet.rotation.x = -0.32; deskGroup.add(sheet);

    // Part 5: 88-Key Weighted Ivory & Ebony Keybed
    const keybedGroup = new THREE.Group();
    const keyBed = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.14, 0.56), lacquerMat); keyBed.position.set(0, 0.02, 1.15); keybedGroup.add(keyBed);
    [-1.10, 1.10].forEach(cx => { const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.54), lacquerMat); cheek.position.set(cx, 0.12, 1.16); keybedGroup.add(cheek); });
    const numWhite = 36, keyW = 2.06 / numWhite;
    for (let k = 0; k < numWhite; k++) {
        const x = -1.03 + (k + 0.5) * keyW;
        const wKey = new THREE.Mesh(new THREE.BoxGeometry(keyW * 0.85, 0.05, 0.38), ivoryMat); wKey.position.set(x, 0.11, 1.22); keybedGroup.add(wKey);
        if (k % 7 !== 2 && k % 7 !== 6 && k < numWhite - 1) {
            const bKey = new THREE.Mesh(new THREE.BoxGeometry(keyW * 0.52, 0.068, 0.23), ebonyKeyMat); bKey.position.set(x + keyW * 0.5, 0.148, 1.13); keybedGroup.add(bKey);
        }
    }

    // Part 6: Hinged Mirror Lacquer Lid & Brass Prop
    const lidGroup = new THREE.Group();
    const lidGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.036, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4, curveSegments: 64 });
    lidGeo.rotateX(Math.PI / 2);
    const lidPivot = new THREE.Group(); lidPivot.position.set(-1.12, 0.24, 0);
    const lidMesh = new THREE.Mesh(lidGeo, lacquerMat); lidMesh.position.set(1.12, 0, 0); lidPivot.add(lidMesh); lidPivot.rotation.z = 0.44;
    lidGroup.add(lidPivot);
    const propStick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.98, 12), brassMat);
    propStick.position.set(0.75, 0.65, 0.25); propStick.rotation.z = -0.25; lidGroup.add(propStick);

    enableShadowsAndTag(cabinetGroup, 'cabinet');
    enableShadowsAndTag(legsGroup, 'legs');
    enableShadowsAndTag(harpGroup, 'harp');
    enableShadowsAndTag(deskGroup, 'desk');
    enableShadowsAndTag(keybedGroup, 'keybed');
    enableShadowsAndTag(lidGroup, 'lid');

    const guideRails = createExplodeGuideRails(0xe6c77a, [
        [[0, -1.2, 0], [0, 1.8, 0]],
        [[0, 0.1, 0.6], [0, 0.1, 2.2]]
    ]);

    root.add(cabinetGroup, legsGroup, harpGroup, deskGroup, keybedGroup, lidGroup, guideRails);
    root.rotation.y = -0.45;

    return {
        group: root,
        guideRails,
        parts: [
            { id: 'lid', name: 'Mirror Ebony Wing Lid', spec: 'Multi-coat polyester lacquer + solid brass prop rod', groups: [lidGroup] },
            { id: 'desk', name: 'Music Desk & Red Damper Rail', spec: 'Folded score stand + woolen felt hammer dampers', groups: [deskGroup] },
            { id: 'harp', name: 'Cutout Cast-Iron Harp Plate', spec: 'Overstrung copper bass + 26 high-tension steel treble lines', groups: [harpGroup] },
            { id: 'cabinet', name: 'Grand Rim & Spruce Soundboard', spec: 'Bent hardwood rim + quarter-sawn Sitka spruce floor', groups: [cabinetGroup] },
            { id: 'keybed', name: '88-Key Weighted Keybed', spec: 'Graded hammer keys · Ivory naturals & ebony sharps', groups: [keybedGroup] },
            { id: 'legs', name: 'Turned Legs & 3-Brass Pedals', spec: 'Solid caster legs + Una Corda, Sostenuto & Damper lyre', groups: [legsGroup] }
        ],
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            lidGroup.position.y = k * 1.45;
            deskGroup.position.set(0, k * 0.98, k * 0.35);
            harpGroup.position.y = k * 0.56;
            keybedGroup.position.z = k * 1.15;
            legsGroup.position.y = -k * 0.65;
            guideRails.userData.railMat.opacity = k * 0.45;
        },
        updateIdle: (elapsed) => {
            lidPivot.rotation.z = 0.44 + Math.sin(elapsed * 1.1) * 0.018;
        }
    };
}

/* ============================================================================
 * 4. STUDIO DRUM KIT — 6 Discrete Explodable Components
 * ============================================================================ */
function buildDrumKit() {
    const root = new THREE.Group();

    const shellTex = createWoodTextures('#3b0a14', 'rgba(18, 2, 6, ALPHA)', { vertical: false, ringContrast: 0.28 });
    const cymbalTex = createB20CymbalTexture();
    const resHeadTex = createDrumHeadTexture('SOUNDCRAFT', 'CUSTOM MAPLE SHELLS');

    const shellMat = new THREE.MeshPhysicalMaterial({ map: shellTex.map, bumpMap: shellTex.bumpMap, bumpScale: 0.008, roughness: 0.14, metalness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.04 });
    const brushedChrome = new THREE.MeshStandardMaterial({ color: 0xd9dee5, roughness: 0.16, metalness: 0.96 });
    const cymbalMat = new THREE.MeshStandardMaterial({ map: cymbalTex.map, bumpMap: cymbalTex.bumpMap, bumpScale: 0.010, roughness: 0.22, metalness: 0.94, side: THREE.DoubleSide });
    const frontHeadMat = new THREE.MeshStandardMaterial({ map: resHeadTex, roughness: 0.35 });
    const coatedHeadMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e4, roughness: 0.72 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.9 });

    // Part 1: 22" Bass Kick Shell & Spurs
    const kickGroup = new THREE.Group();
    const kickShell = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.94, 60, 1, true), shellMat);
    kickShell.rotation.x = Math.PI / 2;
    kickGroup.add(kickShell);
    [-1, 1].forEach(side => {
        const spur = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.75, 12), brushedChrome);
        spur.position.set(side * 0.85, -0.45, 0.28); spur.rotation.z = side * -0.58;
        kickGroup.add(spur);
    });

    // Part 2: Ported Resonant Front Head, Batter Head & Wood Hoops
    const headsGroup = new THREE.Group();
    const kickFront = new THREE.Mesh(new THREE.CircleGeometry(0.75, 60), frontHeadMat); kickFront.position.z = 0.46; headsGroup.add(kickFront);
    const frontHoop = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.032, 16, 60), shellMat); frontHoop.position.z = 0.48; headsGroup.add(frontHoop);
    const backHeadGrp = new THREE.Group();
    const kickBack = new THREE.Mesh(new THREE.CircleGeometry(0.75, 60), coatedHeadMat); kickBack.rotation.y = Math.PI; kickBack.position.z = -0.46; backHeadGrp.add(kickBack);
    const backHoop = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.032, 16, 60), shellMat); backHoop.position.z = -0.48; backHeadGrp.add(backHoop);

    // Part 3: 10 Radial Chrome Lugs & Tension Rods
    const lugsGroup = new THREE.Group();
    for (let l = 0; l < 10; l++) {
        const ang = (l / 10) * Math.PI * 2;
        const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 12), brushedChrome);
        lug.rotation.x = Math.PI / 2; lug.position.set(Math.cos(ang) * 0.78, Math.sin(ang) * 0.78, 0);
        lugsGroup.add(lug);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.96, 8), brushedChrome);
        rod.rotation.x = Math.PI / 2; rod.position.set(Math.cos(ang) * 0.78, Math.sin(ang) * 0.78, 0);
        lugsGroup.add(rod);
    }

    // Part 4: Dual Mounted Rack Toms + Floor Tom
    const tomsGroup = new THREE.Group();
    const mountPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.46, 14), brushedChrome); mountPost.position.set(0, 0.90, 0); tomsGroup.add(mountPost);
    [{ x: -0.38, y: 1.02, z: 0.14, r: 0.28, h: 0.34, rx: 0.38, fl: false }, { x: 0.38, y: 1.02, z: 0.14, r: 0.32, h: 0.38, rx: 0.38, fl: false }, { x: 1.06, y: 0.02, z: -0.15, r: 0.42, h: 0.64, rx: 0.05, fl: true }].forEach(t => {
        const tg = new THREE.Group();
        tg.add(new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, t.h, 44), shellMat));
        const head = new THREE.Mesh(new THREE.CircleGeometry(t.r * 0.97, 44), coatedHeadMat); head.rotation.x = -Math.PI / 2; head.position.y = t.h / 2 + 0.006; tg.add(head);
        [-t.h / 2, t.h / 2].forEach(ry => { const rim = new THREE.Mesh(new THREE.TorusGeometry(t.r, 0.017, 12, 44), brushedChrome); rim.rotation.x = Math.PI / 2; rim.position.y = ry; tg.add(rim); });
        for (let l = 0; l < 6; l++) {
            const a = (l / 6) * Math.PI * 2;
            const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, t.h * 0.85, 8), brushedChrome);
            lug.position.set(Math.cos(a) * (t.r + 0.012), 0, Math.sin(a) * (t.r + 0.012)); tg.add(lug);
        }
        if (t.fl) {
            for (let fl = 0; fl < 3; fl++) {
                const a = (fl / 3) * Math.PI * 2 + 0.4;
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.88, 10), brushedChrome);
                leg.position.set(Math.cos(a) * (t.r + 0.045), -0.35, Math.sin(a) * (t.r + 0.045)); tg.add(leg);
            }
        }
        tg.position.set(t.x, t.y, t.z); tg.rotation.x = t.rx;
        tomsGroup.add(tg);
    });

    // Part 5: Steel Snare Drum on Double-Braced Tripod
    const snareGroup = new THREE.Group();
    snareGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 44), brushedChrome));
    const snareHead = new THREE.Mesh(new THREE.CircleGeometry(0.35, 44), coatedHeadMat); snareHead.rotation.x = -Math.PI / 2; snareHead.position.y = 0.115; snareGroup.add(snareHead);
    const snareShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.72, 12), brushedChrome); snareShaft.position.y = -0.42; snareGroup.add(snareShaft);
    for (let fl = 0; fl < 3; fl++) {
        const a = (fl / 3) * Math.PI * 2;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.48, 10), brushedChrome);
        leg.position.set(Math.cos(a) * 0.18, -0.78, Math.sin(a) * 0.18); leg.rotation.z = Math.cos(a) * -0.7; leg.rotation.x = Math.sin(a) * 0.7;
        snareGroup.add(leg);
    }
    snareGroup.position.set(-0.98, 0.28, -0.35);

    // Part 6: Lathed B20 Champagne Bronze Cymbals & Boom Stands
    const cymbalsGroup = new THREE.Group();
    [{ x: -1.18, y: 1.38, z: -0.05, r: 0.48, rz: -0.24 }, { x: 1.25, y: 1.28, z: -0.10, r: 0.58, rz: 0.20 }, { x: -1.48, y: 0.85, z: -0.45, r: 0.36, rz: 0 }].forEach(c => {
        const cg = new THREE.Group();
        const profile = [new THREE.Vector2(0.008, 0.042), new THREE.Vector2(c.r * 0.15, 0.040), new THREE.Vector2(c.r * 0.24, 0.015), new THREE.Vector2(c.r * 0.65, 0.004), new THREE.Vector2(c.r, -0.014)];
        cg.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 56), cymbalMat));
        const felt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 16), rubberMat); felt.position.y = 0.052; cg.add(felt);
        const standH = c.y + 0.75;
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.020, standH, 12), brushedChrome); stand.position.y = -standH / 2; cg.add(stand);
        cg.position.set(c.x, c.y, c.z); cg.rotation.z = c.rz;
        cymbalsGroup.add(cg);
    });

    enableShadowsAndTag(kickGroup, 'kick');
    enableShadowsAndTag(headsGroup, 'heads');
    enableShadowsAndTag(backHeadGrp, 'heads');
    enableShadowsAndTag(lugsGroup, 'lugs');
    enableShadowsAndTag(tomsGroup, 'toms');
    enableShadowsAndTag(snareGroup, 'snare');
    enableShadowsAndTag(cymbalsGroup, 'cymbals');

    const guideRails = createExplodeGuideRails(0x38bdf8, [
        [[0, 0, -1.2], [0, 0, 1.4]],
        [[0, 0, 0], [0, 2.1, 0]]
    ]);

    root.add(kickGroup, headsGroup, backHeadGrp, lugsGroup, tomsGroup, snareGroup, cymbalsGroup, guideRails);
    root.position.y = -0.32; root.scale.setScalar(0.86);

    return {
        group: root,
        guideRails,
        parts: [
            { id: 'cymbals', name: 'B20 Bronze Crash, Ride & Hi-Hat', spec: 'Lathed champagne bronze bells on chrome boom hardware', groups: [cymbalsGroup] },
            { id: 'toms', name: '10"/12" Rack Toms & 16" Floor Tom', spec: 'Double-tom mount post · Coated Remo-style batter heads', groups: [tomsGroup] },
            { id: 'snare', name: 'Brushed Steel Snare & Tripod', spec: '14" crisp crack shell on double-braced chrome stand', groups: [snareGroup] },
            { id: 'heads', name: 'Ported Bass Heads & Maple Hoops', spec: 'Front mic-ported resonant head + wood hoop collars', groups: [headsGroup, backHeadGrp] },
            { id: 'lugs', name: '10 Dual Chrome Lugs & Tension Rods', spec: 'Radial high-tension tuning bolts expanded cleanly', groups: [lugsGroup] },
            { id: 'kick', name: '22" Burgundy Maple Bass Shell', spec: 'Deep low-end kick cylinder with telescoping floor spurs', groups: [kickGroup] }
        ],
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            cymbalsGroup.position.y = k * 1.15;
            tomsGroup.position.set(k * 0.25, k * 0.72, 0);
            snareGroup.position.set(-0.98 - k * 0.78, 0.28 + k * 0.22, -0.35);
            headsGroup.position.z = k * 0.88;
            backHeadGrp.position.z = -k * 0.88;
            lugsGroup.scale.set(1 + k * 0.28, 1 + k * 0.28, 1);
            guideRails.userData.railMat.opacity = k * 0.45;
        },
        updateIdle: (elapsed) => {
            cymbalsGroup.rotation.z = Math.sin(elapsed * 2.4) * 0.010;
        }
    };
}

/* ============================================================================
 * 5. CLASSICAL TABLA PAIR — 6 Discrete Explodable Components
 * ============================================================================ */
function buildTablaPair() {
    const root = new THREE.Group();

    const copperTex = createHammeredCopperTextures();
    const bayanSkin = createTablaPudiTextures(-0.22, 0.40);
    const dayanSkin = createTablaPudiTextures(0.0, 0.38);

    // Real studio photography PBR texture maps downloaded cleanly into /static/models/tabla_textures/
    const leatherNormTex = loadPbrTex('/static/models/tabla_textures/Leather_normal.png', { repeatX: 2, repeatY: 2 });
    const ropeColorTex = loadPbrTex('/static/models/tabla_textures/Rope1_baseColor.png', { isColor: true, repeatX: 8, repeatY: 1 });
    const ropeNormTex = loadPbrTex('/static/models/tabla_textures/Rope1_normal.png', { repeatX: 8, repeatY: 1 });
    const gajaraColorTex = loadPbrTex('/static/models/tabla_textures/Rope1_baseColor.png', { isColor: true, repeatX: 16, repeatY: 2 });
    const gajaraNormTex = loadPbrTex('/static/models/tabla_textures/Rope1_normal.png', { repeatX: 16, repeatY: 2 });
    const woodColorTex = loadPbrTex('/static/models/tabla_textures/Wood1_baseColor.png', { isColor: true, repeatX: 2, repeatY: 2 });
    const woodNormTex = loadPbrTex('/static/models/tabla_textures/Wood1_normal.png', { repeatX: 2, repeatY: 2 });

    const copperMat = new THREE.MeshPhysicalMaterial({ map: copperTex.map, bumpMap: copperTex.bumpMap, bumpScale: 0.025, roughness: 0.24, metalness: 0.92, clearcoat: 0.45 });
    const sheeshamMat = new THREE.MeshPhysicalMaterial({ color: 0x8a4726, map: woodColorTex, normalMap: woodNormTex, normalScale: new THREE.Vector2(0.85, 0.85), roughness: 0.26, metalness: 0.04, clearcoat: 0.82 });
    const strapMat = new THREE.MeshStandardMaterial({ color: 0xf4e8d4, map: ropeColorTex, normalMap: ropeNormTex, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.78 });
    const gajaraMat = new THREE.MeshStandardMaterial({ color: 0xe6d3b3, map: gajaraColorTex, normalMap: gajaraNormTex, normalScale: new THREE.Vector2(1.0, 1.0), roughness: 0.82 });
    const velvetRedMat = new THREE.MeshStandardMaterial({ color: 0x6b1025, roughness: 0.92 });
    const velvetBlueMat = new THREE.MeshStandardMaterial({ color: 0x162a63, roughness: 0.92 });
    const goldPipingMat = new THREE.MeshStandardMaterial({ color: 0xc99c3c, roughness: 0.26, metalness: 0.88 });

    function buildContourStraps(pts, count, radiusScale = 1.015) {
        const straps = new THREE.Group();
        const curve2D = new THREE.SplineCurve(pts.slice(1));
        for (let i = 0; i < count; i++) {
            const ang = (i / count) * Math.PI * 2;
            const path3D = curve2D.getPoints(12).map(p => new THREE.Vector3(Math.cos(ang) * p.x * radiusScale, p.y, Math.sin(ang) * p.x * radiusScale));
            straps.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path3D), 14, 0.011, 6, false), strapMat));
        }
        return straps;
    }

    const bayanPts = [new THREE.Vector2(0.01, -0.58), new THREE.Vector2(0.42, -0.52), new THREE.Vector2(0.74, -0.16), new THREE.Vector2(0.76, 0.22), new THREE.Vector2(0.62, 0.52), new THREE.Vector2(0.56, 0.56)];
    const dayanPts = [new THREE.Vector2(0.01, -0.58), new THREE.Vector2(0.46, -0.54), new THREE.Vector2(0.50, -0.14), new THREE.Vector2(0.44, 0.30), new THREE.Vector2(0.38, 0.55)];

    // Part 1: Copper Kettle Bayan Shell
    const bayanShellGrp = new THREE.Group();
    bayanShellGrp.add(new THREE.Mesh(new THREE.LatheGeometry(bayanPts, 60), copperMat));
    bayanShellGrp.position.x = -0.82;

    // Part 2: Seasoned Sheesham Dayan Shell
    const dayanShellGrp = new THREE.Group();
    dayanShellGrp.add(new THREE.Mesh(new THREE.LatheGeometry(dayanPts, 60), sheeshamMat));
    dayanShellGrp.position.x = 0.78;

    // Part 3: Contour Leather Baddi Lacing (Bayan + Dayan)
    const bLacing = buildContourStraps(bayanPts, 16, 1.02); bLacing.position.x = -0.82;
    const dLacing = buildContourStraps(dayanPts, 16, 1.025); dLacing.position.x = 0.78;

    // Part 4: 8 Sheesham Wooden Tuning Gatte Blocks
    const gatteGroup = new THREE.Group();
    for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const block = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.040, 0.25, 16), sheeshamMat);
        block.position.set(Math.cos(ang) * 0.495, -0.18, Math.sin(ang) * 0.495);
        gatteGroup.add(block);
    }
    gatteGroup.position.x = 0.78;

    // Part 5: Goat-Skin Pudi Heads, Syahi Paste & Braided Gajara Rims
    const bayanHeadGroup = new THREE.Group();
    const bDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.585, 0.585, 0.028, 60), new THREE.MeshStandardMaterial({ map: bayanSkin.map, bumpMap: bayanSkin.bumpMap, bumpScale: 0.012, normalMap: leatherNormTex, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.58 }));
    bDisk.position.y = 0.57; bayanHeadGroup.add(bDisk);
    const bGajara = new THREE.Mesh(new THREE.TorusGeometry(0.585, 0.044, 20, 60), gajaraMat); bGajara.rotation.x = Math.PI / 2; bGajara.position.y = 0.57; bayanHeadGroup.add(bGajara);
    bayanHeadGroup.position.x = -0.82;

    const dayanHeadGroup = new THREE.Group();
    const dDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.395, 0.395, 0.028, 60), new THREE.MeshStandardMaterial({ map: dayanSkin.map, bumpMap: dayanSkin.bumpMap, bumpScale: 0.012, normalMap: leatherNormTex, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.58 }));
    dDisk.position.y = 0.56; dayanHeadGroup.add(dDisk);
    const dGajara = new THREE.Mesh(new THREE.TorusGeometry(0.395, 0.038, 20, 60), gajaraMat); dGajara.rotation.x = Math.PI / 2; dGajara.position.y = 0.56; dayanHeadGroup.add(dGajara);
    dayanHeadGroup.position.x = 0.78;

    // Part 6: Velvet Chutta Resting Cushions with Gold Trim
    const bayanRingGrp = new THREE.Group();
    const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.105, 24, 60), velvetRedMat); bRing.rotation.x = Math.PI / 2; bayanRingGrp.add(bRing);
    const bGold = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.014, 12, 60), goldPipingMat); bGold.rotation.x = Math.PI / 2; bayanRingGrp.add(bGold);
    bayanRingGrp.position.set(-0.82, -0.62, 0);

    const dayanRingGrp = new THREE.Group();
    const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.098, 24, 60), velvetBlueMat); dRing.rotation.x = Math.PI / 2; dayanRingGrp.add(dRing);
    const dGold = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.014, 12, 60), goldPipingMat); dGold.rotation.x = Math.PI / 2; dayanRingGrp.add(dGold);
    dayanRingGrp.position.set(0.78, -0.62, 0);

    enableShadowsAndTag(bayanHeadGroup, 'heads');
    enableShadowsAndTag(dayanHeadGroup, 'heads');
    enableShadowsAndTag(bayanShellGrp, 'bayan');
    enableShadowsAndTag(dayanShellGrp, 'dayan');
    enableShadowsAndTag(bLacing, 'lacing');
    enableShadowsAndTag(dLacing, 'lacing');
    enableShadowsAndTag(gatteGroup, 'gatte');
    enableShadowsAndTag(bayanRingGrp, 'rings');
    enableShadowsAndTag(dayanRingGrp, 'rings');

    const guideRails = createExplodeGuideRails(0xfb923c, [
        [[-0.82, -1.2, 0], [-0.82, 1.5, 0]],
        [[0.78, -1.2, 0], [0.78, 1.5, 0]]
    ]);

    root.add(bayanShellGrp, dayanShellGrp, bLacing, dLacing, gatteGroup, bayanHeadGroup, dayanHeadGroup, bayanRingGrp, dayanRingGrp, guideRails);
    root.rotation.x = 0.28;

    return {
        group: root,
        guideRails,
        parts: [
            { id: 'heads', name: 'Goat-Skin Pudi, Syahi & Gajara', spec: 'Layered black iron masala tuning patch + braided rim ring', groups: [bayanHeadGroup, dayanHeadGroup] },
            { id: 'lacing', name: 'Rawhide Baddi Tension Lacing', spec: '16 contour-hugging braided leather vertical tension straps', groups: [bLacing, dLacing] },
            { id: 'gatte', name: '8x Sheesham Tuning Gatte Dowels', spec: 'Tapered hardwood tuning blocks wedged along Dayan wall', groups: [gatteGroup] },
            { id: 'bayan', name: 'Hammered Copper Bayan Kettle', spec: '3.2 kg hand-beaten solid copper bass resonator', groups: [bayanShellGrp] },
            { id: 'dayan', name: 'Sheesham Hardwood Dayan Shell', spec: 'Lathe-turned seasoned North Indian rosewood treble cylinder', groups: [dayanShellGrp] },
            { id: 'rings', name: 'Velvet Gold-Piped Chutta Rings', spec: 'Cushioned circular stabilizer rings for concert stability', groups: [bayanRingGrp, dayanRingGrp] }
        ],
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            bayanHeadGroup.position.set(-0.82 - k * 0.22, k * 0.95, 0);
            dayanHeadGroup.position.set(0.78 + k * 0.22, k * 0.95, 0);
            bLacing.position.set(-0.82 - k * 0.22, k * 0.42, 0);
            dLacing.position.set(0.78 + k * 0.22, k * 0.42, 0);
            gatteGroup.position.x = 0.78 + k * 0.22;
            gatteGroup.scale.set(1 + k * 0.35, 1, 1 + k * 0.35);
            bayanShellGrp.position.x = -0.82 - k * 0.22;
            dayanShellGrp.position.x = 0.78 + k * 0.22;
            bayanRingGrp.position.set(-0.82 - k * 0.22, -0.62 - k * 0.65, 0);
            dayanRingGrp.position.set(0.78 + k * 0.22, -0.62 - k * 0.65, 0);
            guideRails.userData.railMat.opacity = k * 0.45;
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
        anatomyTitle: '6 Precision Layers Separated.',
        anatomyDesc: 'Toggle Exploded View or click any component card below to isolate and inspect each acoustic part in detail.',
        accentHex: '#F59E0B',
        rimHex: 0xf59e0b,
        camZ: 7.4,
        heroOffsetX: 1.15,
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
        anatomyEyebrow: 'EXPLODED ELECTRONICS BREAKDOWN',
        anatomyTitle: '6 Hardware Layers Separated.',
        anatomyDesc: 'Separate the body, 3-ply pickguard, triple pickups, 6-saddle tremolo, maple neck & steel strings in real time.',
        accentHex: '#EF4444',
        rimHex: 0xef4444,
        camZ: 7.2,
        heroOffsetX: 1.15,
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
        anatomyEyebrow: 'EXPLODED INTERNAL ARCHITECTURE',
        anatomyTitle: '6 Concert Assemblies Unpacked.',
        anatomyDesc: 'Inspect the mirror wing lid, music desk, cutout cast-iron harp, cabinet rim, 88-key keybed & brass pedal lyre separately.',
        accentHex: '#E6C77A',
        rimHex: 0xe6c77a,
        camZ: 7.8,
        heroOffsetX: 1.10,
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
        anatomyTitle: '6 Drum Kit Systems Separated.',
        anatomyDesc: 'Click any drum hardware layer to isolate B20 cymbals, rack toms, steel snare, tension lugs, ported heads & bass kick shell.',
        accentHex: '#38BDF8',
        rimHex: 0x38bdf8,
        camZ: 7.6,
        heroOffsetX: 1.05,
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
        anatomyTitle: '6 Classical Craft Layers Separated.',
        anatomyDesc: 'Inspect goat-skin Pudi heads, contour leather Baddi straps, wooden Gatte dowels, copper Bayan, Sheesham Dayan & Chutta rings.',
        accentHex: '#FB923C',
        rimHex: 0xfb923c,
        camZ: 6.6,
        heroOffsetX: 1.0,
        specsTitle: 'Concert Hindustani Specifications.',
        specs: [
            { val: '3.2 kg', label: 'Hammered Bayan', sub: 'Hand-beaten antique copper kettle' },
            { val: '5.5"', label: 'Dayan Head Diameter', sub: 'Seasoned dark Sheesham shell' },
            { val: '16-Ply', label: 'Goat-Skin Pudi', sub: 'Layered mineral Syahi paste' }
        ]
    }
};

export class SoundCraft3DStage {
    constructor(canvasContainer, initialModelKey = 'guitar', onReadyCallback = null, onModelChangeCallback = null) {
        this.container = canvasContainer;
        this.currentKey = initialModelKey;
        this.onModelChange = typeof onModelChangeCallback === 'function' ? onModelChangeCallback : null;
        this.scrollProgress = 0;
        this.smoothedProgress = 0;
        this.manualExplodeTarget = null; // null = follow scroll; 0..1 = manual slider/toggle
        this.smoothedExplode = 0;
        this.highlightedPartId = null;
        this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
        this.dragOffset = { rotY: 0, rotX: 0, isDragging: false, lastX: 0, lastY: 0 };
        this.rafId = 0;
        this.disposed = false;
        this._loadToken = 0;
        this.gltfLoader = new GLTFLoader();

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

        const w = window.innerWidth, h = window.innerHeight;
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

        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
        this.keyLight = new THREE.DirectionalLight(0xfff5e6, 2.2);
        this.keyLight.position.set(4.5, 6.5, 6.0);
        this.keyLight.castShadow = true;
        this.keyLight.shadow.mapSize.set(1024, 1024);
        this.keyLight.shadow.camera.near = 1; this.keyLight.shadow.camera.far = 20;
        this.keyLight.shadow.camera.left = -3.5; this.keyLight.shadow.camera.right = 3.5;
        this.keyLight.shadow.camera.top = 3.5; this.keyLight.shadow.camera.bottom = -3.5;
        this.keyLight.shadow.bias = -0.0005;

        this.rimLight = new THREE.DirectionalLight(0xf59e0b, 1.85);
        this.rimLight.position.set(-5.0, 3.0, -4.5);
        this.fillLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
        this.fillLight.position.set(-2.5, -2.5, 4.5);
        this.scene.add(this.ambientLight, this.keyLight, this.rimLight, this.fillLight);

        const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShadowMaterial({ opacity: 0.35 }));
        shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.y = -2.2; shadowFloor.receiveShadow = true;
        this.scene.add(shadowFloor);

        this.clock = new THREE.Clock();
        this.loadModel(this.currentKey);
        this.bindEvents();
        this.animate();

        if (typeof onReadyCallback === 'function') onReadyCallback();
    }

    _disposeActiveModel() {
        if (!this.activeModel) return;
        this.scene.remove(this.activeModel.group);
        this.activeModel.group.traverse(obj => {
            if (obj.isMesh || obj.isLine) {
                if (obj.geometry) obj.geometry.dispose();
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                mats.forEach(m => { if (m) m.dispose(); });
            }
        });
        this.activeModel = null;
    }

    loadModel(modelKey) {
        if (!MODEL_BUILDERS[modelKey]) modelKey = 'guitar';
        this.currentKey = modelKey;
        const spec = INSTRUMENT_SPECS[modelKey];
        const token = ++this._loadToken;

        // Immediately display instant procedural PBR studio rig while real .GLB/.GLTF streams
        this._disposeActiveModel();
        this.activeModel = MODEL_BUILDERS[modelKey]();
        this.scene.add(this.activeModel.group);

        this.rimLight.color.setHex(spec.rimHex);
        this.dragOffset.rotY = 0;
        this.dragOffset.rotX = 0;
        this.highlightedPartId = null;
        this.updateCamera();

        const gltfUrl = MODEL_URLS[modelKey];
        if (this.onModelChange) {
            this.onModelChange({ key: modelKey, status: gltfUrl ? 'loading_glb' : 'pbr_ready', parts: this.activeModel.parts });
        }

        if (gltfUrl && this.gltfLoader) {
            this.gltfLoader.load(
                gltfUrl,
                (gltf) => {
                    if (this.disposed || this._loadToken !== token || this.currentKey !== modelKey) return;
                    try {
                        const prevHighlight = this.highlightedPartId;
                        const wrapped = buildWrappedGltfModel(modelKey, gltf.scene);
                        this._disposeActiveModel();
                        this.activeModel = wrapped;
                        this.scene.add(this.activeModel.group);
                        if (prevHighlight) {
                            this.highlightedPartId = null;
                            this.highlightPart(prevHighlight);
                        }
                        if (this.onModelChange) {
                            this.onModelChange({ key: modelKey, status: 'glb_ready', parts: this.activeModel.parts });
                        }
                    } catch (wrapErr) {
                        console.warn('GLTF wrap fallback triggered:', wrapErr);
                        if (this.onModelChange) {
                            this.onModelChange({ key: modelKey, status: 'pbr_ready', parts: this.activeModel?.parts || [] });
                        }
                    }
                },
                undefined,
                (loadErr) => {
                    console.warn(`Failed to load ${gltfUrl}, keeping DSLR PBR model:`, loadErr);
                    if (this._loadToken === token && this.onModelChange) {
                        this.onModelChange({ key: modelKey, status: 'pbr_ready', parts: this.activeModel?.parts || [] });
                    }
                }
            );
        }

        return this.activeModel.parts;
    }

    getParts() {
        return this.activeModel ? this.activeModel.parts : [];
    }

    setManualExplode(val) {
        this.manualExplodeTarget = val === null ? null : THREE.MathUtils.clamp(val, 0, 1);
    }

    _applyHighlightToMaterials() {
        if (!this.activeModel) return;
        const accentHex = new THREE.Color(INSTRUMENT_SPECS[this.currentKey].accentHex);

        this.activeModel.group.traverse(obj => {
            if (!obj.isMesh || !obj.material) return;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            const pid = obj.userData.partId;
            mats.forEach(mat => {
                if (!mat || !mat.userData || !mat.userData.__cloned) return;
                if (!this.highlightedPartId) {
                    mat.opacity = mat.userData.baseOpacity;
                    mat.transparent = mat.userData.baseTransparent;
                    if (mat.emissive) {
                        mat.emissive.setHex(mat.userData.baseEmissiveHex);
                        mat.emissiveIntensity = mat.userData.baseEmissiveInt;
                    }
                } else if (pid === this.highlightedPartId) {
                    mat.opacity = 1.0;
                    mat.transparent = false;
                    if (mat.emissive) {
                        mat.emissive.copy(accentHex);
                        mat.emissiveIntensity = 0.28;
                    }
                } else {
                    mat.transparent = true;
                    mat.opacity = 0.22;
                    if (mat.emissive) {
                        mat.emissive.setHex(mat.userData.baseEmissiveHex);
                        mat.emissiveIntensity = 0;
                    }
                }
            });
        });
    }

    highlightPart(partId) {
        this.highlightedPartId = this.highlightedPartId === partId ? null : partId;
        this._applyHighlightToMaterials();
        return this.highlightedPartId;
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
            if (e.target.closest('a, button, input, .no-orbit')) return;
            this.dragOffset.isDragging = true;
            this.dragOffset.lastX = e.clientX;
            this.dragOffset.lastY = e.clientY;
        };

        this._onPointerUp = () => { this.dragOffset.isDragging = false; };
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

        // Explode amount comes either from manual interactive slider/button OR scroll act 3
        const scrollExplode = Math.max(0, smoothStepRange(0.46, 0.64, w) - smoothStepRange(0.78, 0.94, w));
        const targetExplode = this.manualExplodeTarget !== null ? this.manualExplodeTarget : scrollExplode;
        this.smoothedExplode += (targetExplode - this.smoothedExplode) * 0.10;

        if (this.activeModel) {
            this.activeModel.setExplode(this.smoothedExplode);
            this.activeModel.updateIdle(elapsed);

            const isDesktop = window.innerWidth >= 1024;
            const heroShift = (1 - smoothStepRange(0.08, 0.24, w)) * (isDesktop ? spec.heroOffsetX : 0);
            const hoverBob = Math.sin(elapsed * 1.4) * 0.03;

            this.activeModel.group.position.x = heroShift;
            this.activeModel.group.position.y = hoverBob;
            this.activeModel.group.rotation.y = turntableAngle + this.dragOffset.rotY + this.pointer.x * 0.14 + this.smoothedExplode * 0.42;
            this.activeModel.group.rotation.x = 0.08 + this.dragOffset.rotX + this.pointer.y * 0.09 + this.smoothedExplode * 0.16;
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
