/**
 * SoundCraft 3D Musical Instrument Studio Engine
 * Powered by Three.js + Procedural PBR Meshes + Scroll-Scrubbed Turntable & Exploded Anatomy
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function smoothStepRange(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
}

function createLeatherTexture(primaryHex, secondaryHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = primaryHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = secondaryHex;
    ctx.lineWidth = 2;
    for (let i = 0; i < 256; i += 16) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 8, 256);
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createDrumBadgeTexture(title, sub) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 250);
    grad.addColorStop(0, '#fcfbf7');
    grad.addColorStop(0.85, '#ebe5d5');
    grad.addColorStop(1, '#c7bea8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(256, 256, 175, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.fillText(title, 256, 245);
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(sub, 256, 290);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/**
 * 1. Acoustic Guitar (INS001 - Yamaha)
 */
function buildAcousticGuitar() {
    const root = new THREE.Group();

    const spruceMat = new THREE.MeshPhysicalMaterial({
        color: 0xdca560,
        roughness: 0.24,
        metalness: 0.05,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12
    });
    const mahoganyMat = new THREE.MeshPhysicalMaterial({
        color: 0x5c2314,
        roughness: 0.28,
        metalness: 0.06,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14
    });
    const rosewoodMat = new THREE.MeshStandardMaterial({
        color: 0x26130d,
        roughness: 0.42,
        metalness: 0.05
    });
    const pickguardMat = new THREE.MeshPhysicalMaterial({
        color: 0x3f100b,
        roughness: 0.18,
        clearcoat: 1.0
    });
    const chromeMat = new THREE.MeshStandardMaterial({
        color: 0xe5e7eb,
        roughness: 0.18,
        metalness: 0.95
    });
    const stringMat = new THREE.MeshStandardMaterial({
        color: 0xe0b46f,
        roughness: 0.22,
        metalness: 0.92
    });

    // Dreadnought silhouette
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(0, -1.25);
    bodyShape.bezierCurveTo(0.85, -1.25, 1.02, -0.68, 0.78, -0.22);
    bodyShape.bezierCurveTo(0.60, 0.08, 0.44, 0.14, 0.56, 0.42);
    bodyShape.bezierCurveTo(0.72, 0.78, 0.52, 1.15, 0.14, 1.22);
    bodyShape.lineTo(-0.14, 1.22);
    bodyShape.bezierCurveTo(-0.52, 1.15, -0.72, 0.78, -0.56, 0.42);
    bodyShape.bezierCurveTo(-0.44, 0.14, -0.60, 0.08, -0.78, -0.22);
    bodyShape.bezierCurveTo(-1.02, -0.68, -0.85, -1.25, 0, -1.25);

    const bodyBackGroup = new THREE.Group();
    const backGeo = new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.34,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 4
    });
    backGeo.center();
    const backMesh = new THREE.Mesh(backGeo, mahoganyMat);
    backMesh.position.z = -0.05;
    bodyBackGroup.add(backMesh);
    root.add(bodyBackGroup);

    // Soundboard layer
    const soundboardGroup = new THREE.Group();
    const topGeo = new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.015,
        bevelSegments: 3
    });
    topGeo.center();
    const topMesh = new THREE.Mesh(topGeo, spruceMat);
    topMesh.position.z = 0.16;
    soundboardGroup.add(topMesh);

    // Soundhole dark interior + rosette ring
    const holeMesh = new THREE.Mesh(
        new THREE.CircleGeometry(0.28, 48),
        new THREE.MeshBasicMaterial({ color: 0x0b0806 })
    );
    holeMesh.position.set(0, 0.25, 0.205);
    soundboardGroup.add(holeMesh);

    const rosetteRing = new THREE.Mesh(
        new THREE.RingGeometry(0.29, 0.34, 48),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.3, metalness: 0.45 })
    );
    rosetteRing.position.set(0, 0.25, 0.207);
    soundboardGroup.add(rosetteRing);

    // Pickguard tear shape
    const pgShape = new THREE.Shape();
    pgShape.moveTo(0.18, 0.28);
    pgShape.bezierCurveTo(0.45, 0.22, 0.56, -0.10, 0.40, -0.35);
    pgShape.bezierCurveTo(0.26, -0.45, 0.18, -0.22, 0.24, -0.02);
    pgShape.bezierCurveTo(0.28, 0.12, 0.25, 0.24, 0.18, 0.28);
    const pgMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(pgShape, { depth: 0.01, bevelEnabled: false }),
        pickguardMat
    );
    pgMesh.position.z = 0.202;
    soundboardGroup.add(pgMesh);

    // Bridge & Saddle
    const bridgeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.14, 0.055), rosewoodMat);
    bridgeMesh.position.set(0, -0.58, 0.22);
    soundboardGroup.add(bridgeMesh);

    const saddleMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.025, 0.03),
        new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.2 })
    );
    saddleMesh.position.set(0, -0.55, 0.25);
    soundboardGroup.add(saddleMesh);
    root.add(soundboardGroup);

    // Neck & Fretboard Group
    const neckGroup = new THREE.Group();
    const neckShaft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.85, 0.08), mahoganyMat);
    neckShaft.position.set(0, 1.75, 0.12);
    neckGroup.add(neckShaft);

    const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.05, 0.035), rosewoodMat);
    fretboard.position.set(0, 1.65, 0.175);
    neckGroup.add(fretboard);

    for (let f = 0; f < 16; f++) {
        const yPos = 0.68 + f * 0.125;
        const fret = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.245, 8), chromeMat);
        fret.rotation.z = Math.PI / 2;
        fret.position.set(0, yPos, 0.194);
        neckGroup.add(fret);
    }

    // Headstock & Tuners
    const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.065), mahoganyMat);
    headstock.position.set(0, 2.86, 0.08);
    headstock.rotation.x = 0.14;
    neckGroup.add(headstock);

    for (let t = 0; t < 3; t++) {
        const yP = 2.72 + t * 0.13;
        [-1, 1].forEach(side => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.09, 12), chromeMat);
            post.rotation.x = Math.PI / 2;
            post.position.set(side * 0.09, yP, 0.13);
            neckGroup.add(post);

            const knob = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.025), chromeMat);
            knob.position.set(side * 0.21, yP, 0.08);
            neckGroup.add(knob);
        });
    }
    root.add(neckGroup);

    // 6 Strings Group
    const stringsGroup = new THREE.Group();
    for (let s = 0; s < 6; s++) {
        const xBottom = -0.14 + s * 0.056;
        const xTop = -0.09 + s * 0.036;
        const start = new THREE.Vector3(xBottom, -0.55, 0.255);
        const end = new THREE.Vector3(xTop, 2.66, 0.20);
        const dist = start.distanceTo(end);
        const radius = 0.0065 - s * 0.0007;
        const strMesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dist, 8), stringMat);
        strMesh.position.copy(start).add(end).multiplyScalar(0.5);
        strMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
        stringsGroup.add(strMesh);
    }
    root.add(stringsGroup);

    // Shift center of visual mass down slightly so entire guitar fits viewport nicely
    const container = new THREE.Group();
    root.position.y = -0.78;
    root.scale.setScalar(0.95);
    container.add(root);

    return {
        group: container,
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            bodyBackGroup.position.z = -k * 0.65;
            soundboardGroup.position.z = k * 0.55;
            stringsGroup.position.z = k * 1.15;
            neckGroup.position.y = k * 0.55;
            neckGroup.position.z = -k * 0.15;
        },
        updateIdle: (elapsed) => {
            stringsGroup.position.x = Math.sin(elapsed * 3.0) * 0.003;
        }
    };
}

/**
 * 2. Electric Guitar (INS017 - Fender Stratocaster Style)
 */
function buildElectricGuitar() {
    const root = new THREE.Group();

    const bodyGlossMat = new THREE.MeshPhysicalMaterial({
        color: 0xdc2626,
        roughness: 0.12,
        metalness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05
    });
    const pearlGuardMat = new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        roughness: 0.2,
        clearcoat: 0.9
    });
    const mapleMat = new THREE.MeshStandardMaterial({
        color: 0xe6be8a,
        roughness: 0.35,
        metalness: 0.04
    });
    const darkFretMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.45 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf3f4f6, roughness: 0.15, metalness: 0.96 });

    // Double cutaway Strat shape
    const s = new THREE.Shape();
    s.moveTo(0, -1.18);
    s.bezierCurveTo(0.75, -1.18, 0.85, -0.58, 0.65, -0.15);
    s.bezierCurveTo(0.55, 0.12, 0.72, 0.55, 0.50, 0.76);
    s.bezierCurveTo(0.36, 0.84, 0.28, 0.42, 0.16, 0.45);
    s.lineTo(-0.16, 0.45);
    s.bezierCurveTo(-0.24, 0.45, -0.35, 1.05, -0.56, 1.02);
    s.bezierCurveTo(-0.74, 0.98, -0.60, 0.35, -0.68, -0.12);
    s.bezierCurveTo(-0.88, -0.58, -0.75, -1.18, 0, -1.18);

    const bodyGroup = new THREE.Group();
    const bodyGeo = new THREE.ExtrudeGeometry(s, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.03,
        bevelSegments: 5
    });
    bodyGeo.center();
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyGlossMat);
    bodyGroup.add(bodyMesh);
    root.add(bodyGroup);

    // Pickguard & Electronics Group
    const electronicsGroup = new THREE.Group();
    const guardMesh = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.08, 0.025), pearlGuardMat);
    guardMesh.position.set(0.08, -0.14, 0.16);
    electronicsGroup.add(guardMesh);

    // 3 Single-coil pickups
    const pickupOffsets = [0.22, -0.04, -0.30];
    pickupOffsets.forEach((yOff, idx) => {
        const pu = new THREE.Mesh(
            new THREE.BoxGeometry(0.40, 0.10, 0.045),
            new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25 })
        );
        pu.position.set(0, yOff, 0.185);
        if (idx === 2) pu.rotation.z = -0.18;
        electronicsGroup.add(pu);
    });

    // Chrome Tremolo Bridge + Whammy Bar
    const bridgePlate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.04), chromeMat);
    bridgePlate.position.set(0, -0.60, 0.175);
    electronicsGroup.add(bridgePlate);

    const whammyArm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 10), chromeMat);
    whammyArm.rotation.z = -0.55;
    whammyArm.rotation.x = 0.25;
    whammyArm.position.set(0.32, -0.76, 0.24);
    electronicsGroup.add(whammyArm);

    // 3 Control Knobs
    for (let k = 0; k < 3; k++) {
        const knob = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.06, 0.06, 20),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 })
        );
        knob.rotation.x = Math.PI / 2;
        knob.position.set(0.28 + k * 0.07, -0.35 - k * 0.14, 0.19);
        electronicsGroup.add(knob);
    }
    root.add(electronicsGroup);

    // Neck & Fretboard Group
    const neckGroup = new THREE.Group();
    const neckShaft = new THREE.Mesh(new THREE.BoxGeometry(0.23, 2.05, 0.075), mapleMat);
    neckShaft.position.set(0, 1.50, 0.09);
    neckGroup.add(neckShaft);

    const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.98, 0.032), darkFretMat);
    fretboard.position.set(0, 1.48, 0.145);
    neckGroup.add(fretboard);

    for (let f = 0; f < 18; f++) {
        const fret = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.235, 8), chromeMat);
        fret.rotation.z = Math.PI / 2;
        fret.position.set(0, 0.56 + f * 0.105, 0.163);
        neckGroup.add(fret);
    }

    const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.52, 0.06), mapleMat);
    headstock.position.set(0.05, 2.75, 0.09);
    headstock.rotation.z = -0.10;
    neckGroup.add(headstock);

    for (let t = 0; t < 6; t++) {
        const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.08, 12), chromeMat);
        peg.position.set(-0.15, 2.55 + t * 0.08, 0.09);
        peg.rotation.z = Math.PI / 2;
        neckGroup.add(peg);
    }
    root.add(neckGroup);

    // Strings
    const stringsGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
        const x = -0.095 + i * 0.038;
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 3.10, 8), chromeMat);
        wire.position.set(x, 0.96, 0.195);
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
            bodyGroup.position.z = -k * 0.45;
            electronicsGroup.position.z = k * 0.72;
            stringsGroup.position.z = k * 1.25;
            neckGroup.position.y = k * 0.62;
        },
        updateIdle: (elapsed) => {
            whammyArm.rotation.z = -0.55 + Math.sin(elapsed * 2.2) * 0.05;
        }
    };
}

/**
 * 3. Concert Grand Piano (INS002 - Casio)
 */
function buildGrandPiano() {
    const root = new THREE.Group();

    const ebonyLacquerMat = new THREE.MeshPhysicalMaterial({
        color: 0x0d0e12,
        roughness: 0.08,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04
    });
    const goldHarpMat = new THREE.MeshStandardMaterial({
        color: 0xd9a74a,
        roughness: 0.25,
        metalness: 0.88
    });
    const brassMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.22,
        metalness: 0.92
    });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfdfcf5, roughness: 0.22 });
    const blackKeyMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.35 });

    // Wing shape for cabinet
    const wingShape = new THREE.Shape();
    wingShape.moveTo(-1.15, -1.05);
    wingShape.lineTo(1.15, -1.05);
    wingShape.lineTo(1.15, 0.15);
    wingShape.bezierCurveTo(1.15, 0.95, 0.45, 1.45, -0.35, 1.38);
    wingShape.bezierCurveTo(-0.95, 1.32, -1.15, 0.65, -1.15, 0.0);
    wingShape.closePath();

    const cabinetGroup = new THREE.Group();
    const rimGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.42,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.02,
        bevelSegments: 4
    });
    rimGeo.rotateX(Math.PI / 2);
    const cabinetMesh = new THREE.Mesh(rimGeo, ebonyLacquerMat);
    cabinetMesh.position.y = 0.22;
    cabinetGroup.add(cabinetMesh);

    // 3 Legs + Pedal Lyre
    const legCoords = [[-0.95, 0.88], [0.95, 0.88], [-0.45, -1.12]];
    legCoords.forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 1.05, 16), ebonyLacquerMat);
        leg.position.set(lx, -0.68, lz);
        cabinetGroup.add(leg);
        const caster = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), brassMat);
        caster.position.set(lx, -1.22, lz);
        cabinetGroup.add(caster);
    });

    const lyrePole = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 0.08), ebonyLacquerMat);
    lyrePole.position.set(0, -0.68, 0.82);
    cabinetGroup.add(lyrePole);
    for (let p = -1; p <= 1; p++) {
        const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.18), brassMat);
        pedal.position.set(p * 0.08, -1.15, 0.92);
        cabinetGroup.add(pedal);
    }
    root.add(cabinetGroup);

    // Golden Cast-Iron Harp & Strings
    const harpGroup = new THREE.Group();
    const harpPlate = new THREE.Mesh(
        new THREE.ExtrudeGeometry(wingShape, { depth: 0.06, bevelEnabled: false }),
        goldHarpMat
    );
    harpPlate.rotation.x = Math.PI / 2;
    harpPlate.scale.set(0.86, 0.86, 1);
    harpPlate.position.set(0, 0.26, -0.06);
    harpGroup.add(harpPlate);

    for (let i = 0; i < 16; i++) {
        const x = -0.85 + i * 0.11;
        const len = 1.65 - (i / 16) * 0.6;
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, len, 6), brassMat);
        str.rotation.x = Math.PI / 2;
        str.position.set(x, 0.30, -len * 0.32 + 0.45);
        harpGroup.add(str);
    }
    root.add(harpGroup);

    // 88-Key Keybed
    const keybedGroup = new THREE.Group();
    const keyShelf = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 0.54), ebonyLacquerMat);
    keyShelf.position.set(0, 0.02, 1.15);
    keybedGroup.add(keyShelf);

    const numWhite = 28;
    const keyW = 2.08 / numWhite;
    for (let k = 0; k < numWhite; k++) {
        const x = -1.04 + (k + 0.5) * keyW;
        const wKey = new THREE.Mesh(new THREE.BoxGeometry(keyW * 0.88, 0.05, 0.36), ivoryMat);
        wKey.position.set(x, 0.11, 1.22);
        keybedGroup.add(wKey);

        if (k % 7 !== 2 && k % 7 !== 6 && k < numWhite - 1) {
            const bKey = new THREE.Mesh(new THREE.BoxGeometry(keyW * 0.55, 0.06, 0.22), blackKeyMat);
            bKey.position.set(x + keyW * 0.5, 0.145, 1.13);
            keybedGroup.add(bKey);
        }
    }
    root.add(keybedGroup);

    // Angled Hinged Lid
    const lidGroup = new THREE.Group();
    const lidGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 3
    });
    lidGeo.rotateX(Math.PI / 2);
    const lidPivot = new THREE.Group();
    lidPivot.position.set(-1.12, 0.26, 0);
    const lidMesh = new THREE.Mesh(lidGeo, ebonyLacquerMat);
    lidMesh.position.set(1.12, 0, 0);
    lidPivot.add(lidMesh);
    lidPivot.rotation.z = 0.42;
    lidGroup.add(lidPivot);

    const propStick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 10), brassMat);
    propStick.position.set(0.75, 0.65, 0.25);
    propStick.rotation.z = -0.25;
    lidGroup.add(propStick);
    root.add(lidGroup);

    root.rotation.y = -0.45;

    return {
        group: root,
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            lidGroup.position.y = k * 0.95;
            harpGroup.position.y = k * 0.45;
            keybedGroup.position.z = k * 0.85;
            cabinetGroup.position.y = -k * 0.25;
        },
        updateIdle: (elapsed) => {
            lidPivot.rotation.z = 0.42 + Math.sin(elapsed * 1.2) * 0.025;
        }
    };
}

/**
 * 4. Studio Drum Kit (INS004 - Pearl)
 */
function buildDrumKit() {
    const root = new THREE.Group();

    const shellMat = new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        roughness: 0.14,
        metalness: 0.65,
        clearcoat: 1.0
    });
    const chromeMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.16,
        metalness: 0.96
    });
    const brassCymbalMat = new THREE.MeshStandardMaterial({
        color: 0xeab308,
        roughness: 0.22,
        metalness: 0.92,
        side: THREE.DoubleSide
    });
    const drumHeadTex = createDrumBadgeTexture('SOUNDCRAFT', 'PRO SHELL KIT');
    const headMat = new THREE.MeshStandardMaterial({ map: drumHeadTex, roughness: 0.55 });
    const batterHeadMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.55 });

    // Kick Drum Group
    const kickGroup = new THREE.Group();
    const kickShell = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.92, 48, 1, true), shellMat);
    kickShell.rotation.x = Math.PI / 2;
    kickGroup.add(kickShell);

    const kickFront = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48), headMat);
    kickFront.position.z = 0.46;
    kickGroup.add(kickFront);

    const kickBack = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48), batterHeadMat);
    kickBack.rotation.y = Math.PI;
    kickBack.position.z = -0.46;
    kickGroup.add(kickBack);

    [-0.47, 0.47].forEach(z => {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.035, 16, 48), chromeMat);
        hoop.position.z = z;
        kickGroup.add(hoop);
    });
    root.add(kickGroup);

    // Mounted Toms Group
    const tomsGroup = new THREE.Group();
    const tomSpecs = [
        { x: -0.36, y: 0.95, z: 0.12, r: 0.28, h: 0.34, rx: 0.42 },
        { x: 0.36, y: 0.95, z: 0.12, r: 0.32, h: 0.38, rx: 0.42 },
        { x: 1.05, y: 0.02, z: -0.15, r: 0.42, h: 0.62, rx: 0.06 }
    ];
    tomSpecs.forEach(t => {
        const tg = new THREE.Group();
        tg.add(new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, t.h, 36), shellMat));
        const topHead = new THREE.Mesh(new THREE.CircleGeometry(t.r * 0.98, 36), batterHeadMat);
        topHead.rotation.x = -Math.PI / 2;
        topHead.position.y = t.h / 2 + 0.005;
        tg.add(topHead);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(t.r, 0.022, 12, 36), chromeMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = t.h / 2;
        tg.add(rim);
        tg.position.set(t.x, t.y, t.z);
        tg.rotation.x = t.rx;
        tomsGroup.add(tg);
    });
    root.add(tomsGroup);

    // Snare Drum Group
    const snareGroup = new THREE.Group();
    const snareShell = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 36), chromeMat);
    snareGroup.add(snareShell);
    const snareHead = new THREE.Mesh(new THREE.CircleGeometry(0.35, 36), batterHeadMat);
    snareHead.rotation.x = -Math.PI / 2;
    snareHead.position.y = 0.115;
    snareGroup.add(snareHead);
    const snareStand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 12), chromeMat);
    snareStand.position.y = -0.52;
    snareGroup.add(snareStand);
    snareGroup.position.set(-0.98, 0.25, -0.35);
    root.add(snareGroup);

    // Brass Cymbals & Stands
    const cymbalsGroup = new THREE.Group();
    const cymSpecs = [
        { x: -1.18, y: 1.32, z: -0.05, r: 0.46, rz: -0.25 }, // Crash
        { x: 1.25, y: 1.22, z: -0.10, r: 0.58, rz: 0.22 },  // Ride
        { x: -1.45, y: 0.78, z: -0.45, r: 0.34, rz: 0 }     // Hi-hat
    ];
    cymSpecs.forEach(c => {
        const cg = new THREE.Group();
        const disc = new THREE.Mesh(new THREE.ConeGeometry(c.r, 0.05, 42, 1, true), brassCymbalMat);
        cg.add(disc);
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, c.y + 0.8, 10), chromeMat);
        stand.position.y = -(c.y + 0.8) / 2;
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
            tomsGroup.position.y = k * 0.55;
            snareGroup.position.x = -k * 0.65;
            kickGroup.position.z = k * 0.35;
        },
        updateIdle: (elapsed) => {
            cymbalsGroup.rotation.z = Math.sin(elapsed * 2.5) * 0.015;
        }
    };
}

/**
 * 5. Indian Classical Tabla Pair (INS011 - Radhe)
 */
function buildTablaPair() {
    const root = new THREE.Group();

    const copperMat = new THREE.MeshPhysicalMaterial({
        color: 0xd97742,
        roughness: 0.22,
        metalness: 0.92,
        clearcoat: 0.75
    });
    const woodMat = new THREE.MeshPhysicalMaterial({
        color: 0x7c3e1d,
        roughness: 0.32,
        metalness: 0.06,
        clearcoat: 0.82
    });
    const pudiMat = new THREE.MeshStandardMaterial({
        color: 0xf7efe1,
        roughness: 0.58
    });
    const syahiMat = new THREE.MeshStandardMaterial({
        color: 0x111215,
        roughness: 0.45,
        metalness: 0.15
    });
    const strapMat = new THREE.MeshStandardMaterial({
        map: createLeatherTexture('#f5f0e6', '#d6ccc2'),
        roughness: 0.65
    });
    const velvetRedMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 });
    const velvetBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.85 });

    // --- Left: Copper Bayan (Bass Drum) ---
    const bayanGroup = new THREE.Group();
    const bayanPts = [
        new THREE.Vector2(0.01, -0.58),
        new THREE.Vector2(0.42, -0.52),
        new THREE.Vector2(0.74, -0.18),
        new THREE.Vector2(0.76, 0.22),
        new THREE.Vector2(0.62, 0.52),
        new THREE.Vector2(0.56, 0.56)
    ];
    const bayanShell = new THREE.Mesh(new THREE.LatheGeometry(bayanPts, 48), copperMat);
    bayanGroup.add(bayanShell);

    // Bayan leather straps
    for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.95, 8), strapMat);
        strap.position.set(Math.cos(ang) * 0.71, 0.05, Math.sin(ang) * 0.71);
        strap.rotation.z = Math.cos(ang) * 0.15;
        strap.rotation.x = -Math.sin(ang) * 0.15;
        bayanGroup.add(strap);
    }

    const bayanHeadGroup = new THREE.Group();
    const bayanPudi = new THREE.Mesh(new THREE.CylinderGeometry(0.59, 0.59, 0.04, 48), pudiMat);
    bayanPudi.position.y = 0.57;
    bayanHeadGroup.add(bayanPudi);
    const bayanRim = new THREE.Mesh(new THREE.TorusGeometry(0.59, 0.045, 16, 48), strapMat);
    bayanRim.rotation.x = Math.PI / 2;
    bayanRim.position.y = 0.57;
    bayanHeadGroup.add(bayanRim);

    const bayanSyahiGroup = new THREE.Group();
    const bayanSyahi = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.015, 36), syahiMat);
    bayanSyahi.position.set(-0.14, 0.592, 0.06);
    bayanSyahiGroup.add(bayanSyahi);

    const bayanRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.11, 20, 48), velvetRedMat);
    bayanRing.rotation.x = Math.PI / 2;
    bayanRing.position.y = -0.62;

    bayanGroup.position.x = -0.82;
    bayanHeadGroup.position.x = -0.82;
    bayanSyahiGroup.position.x = -0.82;
    bayanRing.position.x = -0.82;

    // --- Right: Sheesham Dayan (Treble Drum) ---
    const dayanGroup = new THREE.Group();
    const dayanPts = [
        new THREE.Vector2(0.01, -0.58),
        new THREE.Vector2(0.46, -0.54),
        new THREE.Vector2(0.50, -0.15),
        new THREE.Vector2(0.44, 0.30),
        new THREE.Vector2(0.38, 0.55)
    ];
    const dayanShell = new THREE.Mesh(new THREE.LatheGeometry(dayanPts, 48), woodMat);
    dayanGroup.add(dayanShell);

    const gatteGroup = new THREE.Group();
    for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const block = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.26, 12), woodMat);
        block.position.set(Math.cos(ang) * 0.49, -0.18, Math.sin(ang) * 0.49);
        gatteGroup.add(block);
    }
    for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.96, 8), strapMat);
        strap.position.set(Math.cos(ang) * 0.46, 0.03, Math.sin(ang) * 0.46);
        dayanGroup.add(strap);
    }

    const dayanHeadGroup = new THREE.Group();
    const dayanPudi = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.04, 48), pudiMat);
    dayanPudi.position.y = 0.56;
    dayanHeadGroup.add(dayanPudi);
    const dayanRim = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.04, 16, 48), strapMat);
    dayanRim.rotation.x = Math.PI / 2;
    dayanRim.position.y = 0.56;
    dayanHeadGroup.add(dayanRim);

    const dayanSyahiGroup = new THREE.Group();
    const dayanSyahi = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.015, 36), syahiMat);
    dayanSyahi.position.set(0, 0.582, 0);
    dayanSyahiGroup.add(dayanSyahi);

    const dayanRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.10, 20, 48), velvetBlueMat);
    dayanRing.rotation.x = Math.PI / 2;
    dayanRing.position.y = -0.62;

    dayanGroup.position.x = 0.78;
    gatteGroup.position.x = 0.78;
    dayanHeadGroup.position.x = 0.78;
    dayanSyahiGroup.position.x = 0.78;
    dayanRing.position.x = 0.78;

    root.add(bayanGroup, bayanHeadGroup, bayanSyahiGroup, bayanRing);
    root.add(dayanGroup, gatteGroup, dayanHeadGroup, dayanSyahiGroup, dayanRing);

    root.rotation.x = 0.25;

    return {
        group: root,
        setExplode: (t) => {
            const k = THREE.MathUtils.clamp(t, 0, 1);
            bayanHeadGroup.position.y = k * 0.78;
            dayanHeadGroup.position.y = k * 0.78;
            bayanSyahiGroup.position.y = k * 1.25;
            dayanSyahiGroup.position.y = k * 1.25;
            gatteGroup.scale.setScalar(1 + k * 0.35);
            bayanRing.position.y = -k * 0.55;
            dayanRing.position.y = -k * 0.55;
        },
        updateIdle: (elapsed) => {
            bayanSyahiGroup.position.y = Math.sin(elapsed * 2.2) * 0.015;
            dayanSyahiGroup.position.y = Math.cos(elapsed * 2.2) * 0.015;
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
        turntableDesc: 'Inspect the precision-curved dreadnought chamber, herringbone rosette, and rosewood fingerboard from every angle.',
        anatomyEyebrow: 'EXPLODED ACOUSTIC ANATOMY',
        anatomyTitle: 'Tonewood, layer by layer.',
        anatomyDesc: 'Scroll to separate the mahogany resonator chamber, spruce soundboard, bridge saddle, and 20-fret rosewood neck.',
        accentHex: '#F59E0B',
        rimHex: 0xf59e0b,
        camZ: 6.2,
        heroOffsetX: 1.15,
        callouts: [
            { title: 'Sitka Spruce Top', detail: 'Precision X-bracing for wide dynamic projection', pos: 'top-[24%] right-[6%]' },
            { title: 'Mahogany Neck & Rosewood', detail: '20 nickel-silver frets · Die-cast chrome tuners', pos: 'top-[52%] right-[5%]' },
            { title: 'Bone Saddle & Bridge', detail: 'Phosphor-bronze strings for rich sustain', pos: 'bottom-[20%] left-[6%]' }
        ],
        specsTitle: 'Engineered for Stage & Studio.',
        specs: [
            { val: '25.5"', label: 'Scale Length', sub: 'Full concert dreadnought projection' },
            { val: '6', label: 'Bronze Strings', sub: 'Phosphor-bronze light gauge' },
            { val: '20', label: 'Frets', sub: 'Rosewood radius fretboard' }
        ]
    },
    electric_guitar: {
        eyebrow: 'ROCK & FUSION · INS017',
        headline: 'Pure Electric Sustain.',
        subcopy: 'Contoured gloss alder double-cutaway chassis armed with three high-output pickups and synchronized tremolo bridge for blazing studio leads.',
        badge: '360° STAGE ARCHITECTURE',
        turntableTitle: 'Sculpted Double-Cutaway.',
        turntableDesc: 'Mirror-clearcoat crimson finish meets a satin C-profile maple neck engineered for effortless upper-fret access.',
        anatomyEyebrow: 'ELECTRONICS BREAKDOWN',
        anatomyTitle: 'Tone circuitry, unpacked.',
        anatomyDesc: 'Scroll through the layered separation of triple pickups, shielded pearloid pickguard, tremolo bridge, and maple neck.',
        accentHex: '#EF4444',
        rimHex: 0xef4444,
        camZ: 6.0,
        heroOffsetX: 1.15,
        callouts: [
            { title: 'Triple Alnico Pickups', detail: '5-way tonal switching · Crisp articulation', pos: 'top-[26%] right-[6%]' },
            { title: 'Synchronized Tremolo', detail: 'Steel saddles with precision pitch whammy bar', pos: 'top-[54%] left-[6%]' },
            { title: 'Maple Speed Neck', detail: '22 medium-jumbo frets · Chrome tuners', pos: 'bottom-[20%] right-[7%]' }
        ],
        specsTitle: 'Built for High-Gain Precision.',
        specs: [
            { val: '3x', label: 'Alnico Pickups', sub: 'Noise-shielded single coil array' },
            { val: '5-Way', label: 'Blade Selector', sub: 'Master volume + dual tone pots' },
            { val: '22', label: 'Jumbo Frets', sub: 'Satin-finish maple neck' }
        ]
    },
    piano: {
        eyebrow: 'CONCERT GRAND · INS002',
        headline: 'Timeless Hammer Action.',
        subcopy: 'Mirror-ebony grand rim housing an 88-key weighted ivory keybed and solid cast-iron golden harp for concert hall brilliance.',
        badge: '360° GRAND CABINET SCULPT',
        turntableTitle: 'Mirror Lacquer Elegance.',
        turntableDesc: 'From the sweeping curved rim to the propped acoustic wing lid, every detail radiates classical concert poise.',
        anatomyEyebrow: 'EXPLODED INTERNAL HARP',
        anatomyTitle: 'Crafted note by note.',
        anatomyDesc: 'Scroll to watch the hinged lid lift away from the cast-iron golden string plate and full graded hammer keybed.',
        accentHex: '#E6C77A',
        rimHex: 0xe6c77a,
        camZ: 6.5,
        heroOffsetX: 1.10,
        callouts: [
            { title: 'Acoustic Wing Lid', detail: 'High-gloss polyester lacquer · Brass prop rod', pos: 'top-[24%] right-[7%]' },
            { title: 'Cast-Iron Golden Harp', detail: 'Overstrung copper bass & high-tension steel', pos: 'top-[48%] left-[6%]' },
            { title: '88-Key Weighted Keybed', detail: 'Graded hammer action + 3 solid brass pedals', pos: 'bottom-[18%] right-[7%]' }
        ],
        specsTitle: 'Concert Hall Performance.',
        specs: [
            { val: '88', label: 'Weighted Keys', sub: 'Authentic graded hammer touch' },
            { val: '3', label: 'Brass Pedals', sub: 'Una corda · Sostenuto · Damper' },
            { val: '230', label: 'String Tension Lines', sub: 'Full harmonic overtone spectrum' }
        ]
    },
    drum_kit: {
        eyebrow: 'ACOUSTIC PERCUSSION · INS004',
        headline: 'Thunderous Live Punch.',
        subcopy: 'Full 5-piece acoustic shell pack featuring a 22" booming bass kick, twin rack toms, crisp chrome snare, and hammered brass cymbals.',
        badge: '360° FULL STAGE RIG',
        turntableTitle: 'Stage-Ready Shell Geometry.',
        turntableDesc: 'Midnight-metallic 6-ply poplar shells fitted with double-braced chrome hardware and resonant coated drumheads.',
        anatomyEyebrow: 'MODULAR KIT EXPLOSION',
        anatomyTitle: 'Rhythm architecture revealed.',
        anatomyDesc: 'Scroll through the floating separation of Crash & Ride brass cymbals, dual rack toms, snare stand, and 22" bass shell.',
        accentHex: '#38BDF8',
        rimHex: 0x38bdf8,
        camZ: 6.4,
        heroOffsetX: 1.05,
        callouts: [
            { title: 'Hammered Brass Cymbals', detail: '20" Ride, 16" Crash & responsive Hi-Hats', pos: 'top-[24%] right-[6%]' },
            { title: 'Twin Mounted Rack Toms', detail: 'Deep resonant tuning with heavy chrome hoops', pos: 'top-[50%] left-[6%]' },
            { title: '22" Punch Kick Drum', detail: 'Midnight lacquer shell · Low-end studio thump', pos: 'bottom-[18%] right-[7%]' }
        ],
        specsTitle: 'Pro Studio Drum Specifications.',
        specs: [
            { val: '5-Pc', label: 'Acoustic Shell Pack', sub: 'Kick, Snare, 2 Rack Toms & Floor Tom' },
            { val: '6-Ply', label: 'Poplar & Birch', sub: 'Precision 45-degree bearing edges' },
            { val: '3x', label: 'Brass Cymbals', sub: 'Boom stands + Hi-hat clutch included' }
        ]
    },
    tabla: {
        eyebrow: 'INDIAN CLASSICAL · INS011',
        headline: 'Sacred Taal & Resonance.',
        subcopy: 'Hand-hammered copper Bayan bass drum paired with seasoned Sheesham hardwood Dayan, tuned with traditional Syahi paste for authentic Hindustani rhythms.',
        badge: '360° CLASSICAL HERITAGE',
        turntableTitle: 'Artisanal Copper & Wood.',
        turntableDesc: 'Braided leather Baddi lacing and wooden Gatte tuning blocks hold crisp micro-pitch stability across every raga.',
        anatomyEyebrow: 'EXPLODED TABLA ANATOMY',
        anatomyTitle: 'Bayan & Dayan unpacked.',
        anatomyDesc: 'Scroll to inspect the layered floating Pudi goat-skin heads, black Syahi tuning spots, wooden Gatte blocks, and velvet rings.',
        accentHex: '#FB923C',
        rimHex: 0xfb923c,
        camZ: 5.5,
        heroOffsetX: 1.0,
        callouts: [
            { title: 'Bayan (Copper Bass)', detail: 'Off-center Syahi for deep pitch modulation', pos: 'top-[28%] left-[6%]' },
            { title: 'Dayan (Sheesham Wood)', detail: 'Centered Syahi tuned cleanly to concert Sa', pos: 'top-[32%] right-[6%]' },
            { title: 'Gatte & Velvet Rings', detail: 'Hardwood tuning dowels · Padded Chutta base', pos: 'bottom-[20%] right-[8%]' }
        ],
        specsTitle: 'Concert Hindustani Specifications.',
        specs: [
            { val: '3.2 kg', label: 'Heavy Copper Bayan', sub: 'Rich harmonic bass glide (Ghe)' },
            { val: '5.5"', label: 'Dayan Head Diameter', sub: 'Seasoned Sheesham hardwood shell' },
            { val: '16-Ply', label: 'Goat-Skin Pudi', sub: 'Hand-applied iron Syahi masala' }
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
        this.scene.environmentIntensity = 1.2;

        const w = window.innerWidth;
        const h = window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(w, h);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;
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

        // 3-Point Studio Lighting
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
        this.keyLight = new THREE.DirectionalLight(0xfff4e0, 1.5);
        this.keyLight.position.set(4, 6, 6);
        this.rimLight = new THREE.DirectionalLight(0xf59e0b, 1.9);
        this.rimLight.position.set(-5, 3, -4);
        this.fillLight = new THREE.DirectionalLight(0x60a5fa, 0.85);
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

        // Act 2: 360 degree turntable between 18% and 52% scroll
        const turntableAngle = smoothStepRange(0.16, 0.52, w) * Math.PI * 2;

        // Act 3: Exploded view between 48% and 88% scroll
        const explodeIn = smoothStepRange(0.46, 0.64, w);
        const explodeOut = smoothStepRange(0.78, 0.94, w);
        const explodeFactor = Math.max(0, explodeIn - explodeOut);

        if (this.activeModel) {
            this.activeModel.setExplode(explodeFactor);
            this.activeModel.updateIdle(elapsed);

            const isDesktop = window.innerWidth >= 1024;
            const heroShift = (1 - smoothStepRange(0.08, 0.24, w)) * (isDesktop ? spec.heroOffsetX : 0);
            const hoverBob = Math.sin(elapsed * 1.4) * 0.04;

            this.activeModel.group.position.x = heroShift;
            this.activeModel.group.position.y = hoverBob;
            this.activeModel.group.rotation.y = turntableAngle + this.dragOffset.rotY + this.pointer.x * 0.16 + explodeFactor * 0.35;
            this.activeModel.group.rotation.x = 0.08 + this.dragOffset.rotX + this.pointer.y * 0.10 + explodeFactor * 0.14;
            this.activeModel.group.rotation.z = Math.sin(elapsed * 0.5) * 0.02;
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
