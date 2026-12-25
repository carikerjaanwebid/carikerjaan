import * as THREE from 'three';

export interface PlayerAvatarRig {
  group: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  shadow: THREE.Mesh;
}

export interface PosterDisplayRig {
  group: THREE.Group;
  glowMaterial: THREE.MeshStandardMaterial;
  floorStripMat: THREE.MeshBasicMaterial;
  hitMesh: THREE.Mesh;
}

export function buildPlayerAvatar(contactShadowTex: THREE.CanvasTexture): PlayerAvatarRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  // Materials with varied roughness/metalness per Three.js PBR guide
  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.62,
    metalness: 0.05,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.85,
    metalness: 0.0,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.78,
    metalness: 0.04,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf1c27d,
    roughness: 0.68,
    metalness: 0.0,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.45,
    metalness: 0.08,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.38,
    metalness: 0.12,
  });
  const bagMat = new THREE.MeshStandardMaterial({
    color: 0x059669,
    roughness: 0.72,
    metalness: 0.05,
  });
  const buckleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.85,
  });

  // Ground contact shadow plane directly at y = 0.015
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.65,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.018;
  group.add(shadow);

  // Legs (pivot at hip y = 0.72 so swinging feels natural)
  const makeLeg = (offsetX: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(offsetX, 0.72, 0);

    const legGeo = new THREE.CapsuleGeometry(0.11, 0.42, 4, 8);
    const legMesh = new THREE.Mesh(legGeo, pantsMat);
    legMesh.position.y = -0.32;
    legMesh.castShadow = true;
    legPivot.add(legMesh);

    const shoeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.13, 0.32), shoeMat);
    shoeMesh.position.set(0, -0.65, -0.05);
    shoeMesh.castShadow = true;
    legPivot.add(shoeMesh);

    return legPivot;
  };
  const leftLeg = makeLeg(-0.15);
  const rightLeg = makeLeg(0.15);
  body.add(leftLeg, rightLeg);

  // Torso (corporate blue jacket + inner white collar + subtle tie)
  const torsoMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.4, 5, 10), jacketMat);
  torsoMesh.scale.set(1.06, 1.0, 0.78);
  torsoMesh.position.y = 1.04;
  torsoMesh.castShadow = true;
  body.add(torsoMesh);

  const collarMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.12), shirtMat);
  collarMesh.position.set(0, 1.32, -0.18);
  body.add(collarMesh);

  // Backpack (great visual anchor from third-person behind camera)
  const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.18), bagMat);
  bagBody.position.set(0, 1.08, 0.25);
  bagBody.castShadow = true;
  body.add(bagBody);

  const bagFlap = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.12, 0.2), bagMat);
  bagFlap.position.set(0, 1.24, 0.25);
  body.add(bagFlap);

  const bagBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), buckleMat);
  bagBuckle.position.set(0, 1.16, 0.36);
  body.add(bagBuckle);

  // Arms (pivot at shoulder y = 1.30)
  const makeArm = (offsetX: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(offsetX, 1.3, 0);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.34, 4, 8), jacketMat);
    sleeve.position.y = -0.24;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), skinMat);
    hand.position.y = -0.48;
    armPivot.add(hand);

    return armPivot;
  };
  const leftArm = makeArm(-0.37);
  const rightArm = makeArm(0.37);
  body.add(leftArm, rightArm);

  // Head + Hair + Eyes (facing forward -Z)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 8), skinMat);
  neck.position.y = 1.44;
  body.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), skinMat);
  head.position.y = 1.68;
  head.castShadow = true;
  body.add(head);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.position.y = 1.7;
  hairCap.rotation.x = 0.12;
  body.add(hairCap);

  const eyeGeo = new THREE.SphereGeometry(0.028, 6, 6);
  const leftEye = new THREE.Mesh(eyeGeo, hairMat);
  leftEye.position.set(-0.085, 1.69, -0.22);
  const rightEye = new THREE.Mesh(eyeGeo, hairMat);
  rightEye.position.set(0.085, 1.69, -0.22);
  body.add(leftEye, rightEye);

  return { group, body, leftLeg, rightLeg, leftArm, rightArm, shadow };
}

export function buildPosterDisplay(
  posterTex: THREE.CanvasTexture,
  accentHex: string,
  posterId: string,
  side: -1 | 1,
  wallX: number,
  z: number
): PosterDisplayRig {
  const group = new THREE.Group();
  // Local +Z points outward into the corridor
  group.position.set(wallX, 2.15, z);
  group.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;

  const posterW = 2.08;
  const posterH = 2.6;
  const frameThickness = 0.1;
  const frameDepth = 0.12;

  const accentColor = new THREE.Color(accentHex);

  // Subtle dark brushed metallic outer backing & frame
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.34,
    metalness: 0.72,
  });

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(posterW + frameThickness * 2, posterH + frameThickness * 2, frameDepth),
    frameMat
  );
  backing.position.z = frameDepth / 2;
  group.add(backing);

  // Glowing inner halo rim around poster frame (brightens smoothly when player approaches)
  const glowMaterial = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.1,
  });

  const topGlow = new THREE.Mesh(
    new THREE.BoxGeometry(posterW + frameThickness * 2.4, 0.055, frameDepth + 0.04),
    glowMaterial
  );
  topGlow.position.set(0, posterH / 2 + frameThickness + 0.025, frameDepth / 2 + 0.01);
  const bottomGlow = topGlow.clone();
  bottomGlow.position.y = -(posterH / 2 + frameThickness + 0.025);

  const leftGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, posterH + frameThickness * 2.4, frameDepth + 0.04),
    glowMaterial
  );
  leftGlow.position.set(-(posterW / 2 + frameThickness + 0.025), 0, frameDepth / 2 + 0.01);
  const rightGlow = leftGlow.clone();
  rightGlow.position.x = posterW / 2 + frameThickness + 0.025;

  group.add(topGlow, bottomGlow, leftGlow, rightGlow);

  // Crisp poster canvas face (slightly self-illuminated so text is effortlessly readable)
  const faceMat = new THREE.MeshStandardMaterial({
    map: posterTex,
    emissiveMap: posterTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.22,
    roughness: 0.55,
    metalness: 0.02,
  });
  const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(posterW, posterH), faceMat);
  faceMesh.position.z = frameDepth + 0.008;
  faceMesh.userData.posterId = posterId;
  group.add(faceMesh);

  // Small gallery spotlight bar overhanging top of frame
  const lampBar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.14), frameMat);
  lampBar.position.set(0, posterH / 2 + 0.34, 0.28);
  group.add(lampBar);
  const lampLed = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.025, 0.06),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  lampLed.position.set(0, posterH / 2 + 0.3, 0.31);
  group.add(lampLed);

  // Subtle floor zone marker strip right in front of the poster
  const floorStripMat = new THREE.MeshBasicMaterial({
    color: accentColor,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const floorStrip = new THREE.Mesh(new THREE.PlaneGeometry(posterW + 0.2, 0.9), floorStripMat);
  floorStrip.rotation.x = -Math.PI / 2;
  floorStrip.position.set(0, -2.13, 0.72);
  group.add(floorStrip);

  return {
    group,
    glowMaterial,
    floorStripMat,
    hitMesh: faceMesh,
  };
}

export function buildPottedPlant(): THREE.Group {
  const group = new THREE.Group();

  const potMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.48,
    metalness: 0.08,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.4,
    metalness: 0.5,
  });
  const soilMat = new THREE.MeshStandardMaterial({
    color: 0x453225,
    roughness: 0.95,
    metalness: 0.0,
  });
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x6b4f3a,
    roughness: 0.88,
    metalness: 0.0,
  });
  const leafDark = new THREE.MeshStandardMaterial({
    color: 0x059669,
    roughness: 0.65,
    metalness: 0.02,
  });
  const leafLight = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    roughness: 0.6,
    metalness: 0.02,
  });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.58, 10), potMat);
  pot.position.y = 0.29;
  pot.castShadow = true;
  group.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 6, 12), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.58;
  group.add(rim);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 10), soilMat);
  soil.position.y = 0.56;
  group.add(soil);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.65, 7), trunkMat);
  trunk.position.y = 0.88;
  group.add(trunk);

  const crown1 = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.62, 7), leafDark);
  crown1.position.y = 1.24;
  crown1.castShadow = true;
  group.add(crown1);

  const crown2 = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.55, 7), leafLight);
  crown2.position.y = 1.56;
  crown2.rotation.y = 0.4;
  group.add(crown2);

  const crown3 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 7), leafDark);
  crown3.position.y = 1.84;
  group.add(crown3);

  return group;
}

export function buildArchRib(width: number, height: number): THREE.Group {
  const group = new THREE.Group();

  const ribMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.42,
    metalness: 0.28,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.35,
    metalness: 0.5,
  });
  const ledMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
  });

  // Left and right slender architectural pilasters
  const pillarGeo = new THREE.BoxGeometry(0.22, height, 0.26);
  const leftPillar = new THREE.Mesh(pillarGeo, ribMat);
  leftPillar.position.set(-width / 2 + 0.11, height / 2, 0);
  const rightPillar = leftPillar.clone();
  rightPillar.position.x = width / 2 - 0.11;
  group.add(leftPillar, rightPillar);

  // Overhead cross beam
  const beam = new THREE.Mesh(new THREE.BoxGeometry(width, 0.28, 0.32), ribMat);
  beam.position.set(0, height - 0.14, 0);
  group.add(beam);

  // Thin corporate blue accent trim along underside of beam
  const trim = new THREE.Mesh(new THREE.BoxGeometry(width - 0.6, 0.045, 0.34), trimMat);
  trim.position.set(0, height - 0.3, 0);
  group.add(trim);

  // Crisp glowing linear LED ceiling strip
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(width - 2.4, 0.05, 0.22), ledMat);
  ledStrip.position.set(0, height - 0.31, 0);
  group.add(ledStrip);

  return group;
}
