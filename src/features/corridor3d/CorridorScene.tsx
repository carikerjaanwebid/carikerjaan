import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildArchRib,
  buildPlayerAvatar,
  buildPosterDisplay,
  buildPottedPlant,
  type PosterDisplayRig,
} from './models';
import { CORRIDOR_WIDTH } from './posterLayout';
import {
  createContactShadowTexture,
  createFloorTexture,
  createOverheadSignTexture,
  createPosterTexture,
  createWallTexture,
} from './textures';
import { optimizeCloudinaryUrl } from '../../config/cloudinary';
import type { CorridorBounds, CorridorPosterItem, JoystickVector } from './types';

interface CorridorSceneProps {
  posters: CorridorPosterItem[];
  bounds: CorridorBounds;
  joystickRef: MutableRefObject<JoystickVector>;
  resetCameraNonce: number;
  paused: boolean;
  onNearbyPosterChange: (poster: CorridorPosterItem | null) => void;
  onSelectPoster: (poster: CorridorPosterItem) => void;
  onReady: () => void;
  onError: (message: string) => void;
}

// Reusable scratch vectors allocated once at module scope (zero GC in loop)
const _camTargetPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _currentLook = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();

function detectSoftwareWebGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function CorridorScene({
  posters,
  bounds,
  joystickRef,
  resetCameraNonce,
  paused,
  onNearbyPosterChange,
  onSelectPoster,
  onReady,
  onError,
}: CorridorSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onNearbyRef = useRef(onNearbyPosterChange);
  const onSelectRef = useRef(onSelectPoster);
  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  const pausedRef = useRef(paused);
  const camYawTargetRef = useRef(0);
  const camPitchTargetRef = useRef(0.24);

  useEffect(() => {
    onNearbyRef.current = onNearbyPosterChange;
  }, [onNearbyPosterChange]);

  useEffect(() => {
    onSelectRef.current = onSelectPoster;
  }, [onSelectPoster]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (resetCameraNonce > 0) {
      camYawTargetRef.current = 0;
      camPitchTargetRef.current = 0.24;
    }
  }, [resetCameraNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isDisposed = false;
    let frameId = 0;
    const isSoftwareGl = detectSoftwareWebGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      onErrorRef.current(
        'Perangkat atau browser Anda belum mendukung WebGL 3D. Silakan gunakan tampilan normal.'
      );
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialW = container.clientWidth || window.innerWidth;
    const initialH = container.clientHeight || window.innerHeight;
    renderer.setSize(initialW, initialH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Bright modern exhibition hall atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeff4f9);
    scene.fog = new THREE.Fog(0xeff4f9, 16, Math.max(42, bounds.corridorLength + 12));

    // Studio reflection environment (RoomEnvironment) for crisp metal trims
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(56, initialW / initialH, 0.1, 120);

    // Balanced warm/cool studio lighting rig (max 1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(0xf4f8ff, 0xd8e0ec, 1.15);
    hemiLight.position.set(0, 14, bounds.centerZ);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e8, 1.35);
    keyLight.position.set(5, 11, 8);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 55;
      keyLight.shadow.camera.left = -10;
      keyLight.shadow.camera.right = 10;
      keyLight.shadow.camera.top = 18;
      keyLight.shadow.camera.bottom = -18;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
    rimLight.position.set(-4, 7, bounds.minZ - 6);
    scene.add(rimLight);

    // Procedural architectural textures
    const floorTex = createFloorTexture(maxAniso, CORRIDOR_WIDTH, bounds.corridorLength);
    const wallTex = createWallTexture(maxAniso, bounds.corridorLength);
    const shadowTex = createContactShadowTexture();
    const entranceSignTex = createOverheadSignTexture(
      'LORONG LOKER 3D',
      'Jelajahi peluang kerja • CariKerjaan.web.id',
      maxAniso,
      '#0F172A',
      '#1D4ED8'
    );
    const endSignTex = createOverheadSignTexture(
      'TERUS MELANGKAH',
      'Temukan lebih banyak lowongan di CariKerjaan.web.id',
      maxAniso,
      '#065F46',
      '#059669'
    );

    const texturesToDispose: THREE.Texture[] = [
      floorTex,
      wallTex,
      shadowTex,
      entranceSignTex,
      endSignTex,
    ];

    // Corridor shell (floor, ceiling, left/right/back/end walls)
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.42,
      metalness: 0.06,
    });
    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(CORRIDOR_WIDTH + 0.4, bounds.corridorLength + 1),
      floorMat
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, 0, bounds.centerZ);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Clean central runner carpet strip guiding the eye forward
    const runnerMat = new THREE.MeshStandardMaterial({
      color: 0xe2ecfa,
      roughness: 0.88,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const runnerMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, bounds.corridorLength - 1.2),
      runnerMat
    );
    runnerMesh.rotation.x = -Math.PI / 2;
    runnerMesh.position.set(0, 0.012, bounds.centerZ);
    runnerMesh.receiveShadow = true;
    scene.add(runnerMesh);

    const runnerTrimMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const leftRunnerTrim = new THREE.Mesh(
      new THREE.PlaneGeometry(0.06, bounds.corridorLength - 1.2),
      runnerTrimMat
    );
    leftRunnerTrim.rotation.x = -Math.PI / 2;
    leftRunnerTrim.position.set(-1.32, 0.014, bounds.centerZ);
    const rightRunnerTrim = leftRunnerTrim.clone();
    rightRunnerTrim.position.x = 1.32;
    scene.add(leftRunnerTrim, rightRunnerTrim);

    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.9,
      metalness: 0.0,
    });
    const ceilingMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(CORRIDOR_WIDTH + 0.4, bounds.corridorLength + 1),
      ceilingMat
    );
    ceilingMesh.rotation.x = Math.PI / 2;
    ceilingMesh.position.set(0, bounds.height, bounds.centerZ);
    scene.add(ceilingMesh);

    // Twin continuous LED light strips along the ceiling centerline flanks
    const longStripMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const stripGeo = new THREE.BoxGeometry(0.22, 0.04, bounds.corridorLength - 2);
    const leftCeilStrip = new THREE.Mesh(stripGeo, longStripMat);
    leftCeilStrip.position.set(-2.35, bounds.height - 0.04, bounds.centerZ);
    const rightCeilStrip = leftCeilStrip.clone();
    rightCeilStrip.position.x = 2.35;
    scene.add(leftCeilStrip, rightCeilStrip);

    // Left and right gallery walls
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.82,
      metalness: 0.02,
    });
    const sideWallGeo = new THREE.PlaneGeometry(bounds.corridorLength + 1, bounds.height);
    const leftWall = new THREE.Mesh(sideWallGeo, wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-bounds.halfWidth, bounds.height / 2, bounds.centerZ);
    leftWall.receiveShadow = true;

    const rightWall = new THREE.Mesh(sideWallGeo, wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(bounds.halfWidth, bounds.height / 2, bounds.centerZ);
    rightWall.receiveShadow = true;
    scene.add(leftWall, rightWall);

    // End walls (far front wall & entrance back wall behind spawn)
    const endWallMat = new THREE.MeshStandardMaterial({
      color: 0xeef3f8,
      roughness: 0.84,
      metalness: 0.02,
    });
    const endWallGeo = new THREE.PlaneGeometry(CORRIDOR_WIDTH + 0.4, bounds.height);
    const farWallZ = bounds.centerZ - bounds.corridorLength / 2;
    const backWallZ = bounds.centerZ + bounds.corridorLength / 2;

    const farWall = new THREE.Mesh(endWallGeo, endWallMat);
    farWall.position.set(0, bounds.height / 2, farWallZ);
    scene.add(farWall);

    const backWall = new THREE.Mesh(endWallGeo, endWallMat);
    backWall.rotation.y = Math.PI;
    backWall.position.set(0, bounds.height / 2, backWallZ);
    scene.add(backWall);

    // Subtle skirting baseboards along left and right walls
    const baseboardMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.5,
      metalness: 0.25,
    });
    const baseGeo = new THREE.BoxGeometry(0.14, 0.22, bounds.corridorLength + 1);
    const leftBase = new THREE.Mesh(baseGeo, baseboardMat);
    leftBase.position.set(-bounds.halfWidth + 0.07, 0.11, bounds.centerZ);
    const rightBase = leftBase.clone();
    rightBase.position.x = bounds.halfWidth - 0.07;
    scene.add(leftBase, rightBase);

    // Overhead entrance arch sign & far-end welcome banner
    const entranceSign = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.4, 0.16),
      [
        baseboardMat,
        baseboardMat,
        baseboardMat,
        baseboardMat,
        new THREE.MeshBasicMaterial({ map: entranceSignTex }),
        baseboardMat,
      ]
    );
    entranceSign.position.set(0, 4.35, 1.85);
    scene.add(entranceSign);

    const endSign = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 1.65, 0.14),
      [
        baseboardMat,
        baseboardMat,
        baseboardMat,
        baseboardMat,
        new THREE.MeshBasicMaterial({ map: endSignTex }),
        baseboardMat,
      ]
    );
    endSign.position.set(0, 2.7, farWallZ + 0.12);
    scene.add(endSign);

    // Architectural ceiling arch ribs spaced evenly down the corridor
    const archStep = 4.6;
    for (let z = 1.6; z > farWallZ + 2.0; z -= archStep) {
      const arch = buildArchRib(CORRIDOR_WIDTH, bounds.height);
      arch.position.set(0, 0, z);
      scene.add(arch);
    }

    // Minimalist potted plants anchoring entrance corners & far wall corners
    const plantSpots: Array<[number, number]> = [
      [-bounds.halfWidth + 0.72, 2.6],
      [bounds.halfWidth - 0.72, 2.6],
      [-bounds.halfWidth + 0.85, farWallZ + 1.0],
      [bounds.halfWidth - 0.85, farWallZ + 1.0],
    ];
    for (const [px, pz] of plantSpots) {
      const plant = buildPottedPlant();
      plant.position.set(px, 0, pz);
      scene.add(plant);
    }

    // Build all framed job / placeholder posters along left & right walls
    const posterEntries: Array<{
      item: CorridorPosterItem;
      rig: PosterDisplayRig;
      glowValue: number;
    }> = [];
    const hitMeshes: THREE.Mesh[] = [];
    const posterById = new Map<string, CorridorPosterItem>();

    for (const item of posters) {
      const { texture, applyLogo } = createPosterTexture(item, maxAniso);
      texturesToDispose.push(texture);

      // Load real company logo asynchronously onto the 3D poster canvas (CORS-safe)
      const rawLogoUrl = item.job?.companyLogoUrl?.trim();
      if (item.kind === 'job' && rawLogoUrl) {
        const optimizedLogoUrl = optimizeCloudinaryUrl(rawLogoUrl, {
          width: 240,
          height: 240,
          crop: 'fit',
        });
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.referrerPolicy = 'no-referrer';
        img.onload = () => {
          if (!isDisposed) {
            applyLogo(img);
          }
        };
        img.onerror = () => {
          // Retry raw URL once if optimized transform URL fails
          if (!isDisposed && optimizedLogoUrl !== rawLogoUrl) {
            const fallbackImg = new Image();
            fallbackImg.crossOrigin = 'anonymous';
            fallbackImg.referrerPolicy = 'no-referrer';
            fallbackImg.onload = () => {
              if (!isDisposed) applyLogo(fallbackImg);
            };
            fallbackImg.src = rawLogoUrl;
          }
        };
        img.src = optimizedLogoUrl;
      }

      const rig = buildPosterDisplay(
        texture,
        item.accentColor,
        item.id,
        item.placement.side,
        item.placement.wallX,
        item.placement.z
      );
      scene.add(rig.group);
      posterEntries.push({ item, rig, glowValue: 0.35 });
      hitMeshes.push(rig.hitMesh);
      posterById.set(item.id, item);
    }

    // Build composite third-person player avatar
    const player = buildPlayerAvatar(shadowTex);
    const playerPos = { x: 0, z: Math.min(2.6, bounds.maxZ - 0.5) };
    let playerYaw = 0; // 0 faces -Z down the corridor
    let walkPhase = 0;
    let currentNearbyId: string | null = null;
    player.group.position.set(playerPos.x, 0, playerPos.z);
    scene.add(player.group);

    // Initial camera position behind and slightly above the avatar
    camera.position.set(0, 3.0, playerPos.z + 5.2);
    _currentLook.set(0, 1.55, playerPos.z - 2.0);
    camera.lookAt(_currentLook);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Keyboard input state
    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        if (!pausedRef.current) {
          keys.add(code);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
    };
    const onWindowBlur = () => {
      keys.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    // Subtle drag-to-look & click-to-open-poster on canvas
    let isDraggingCam = false;
    let dragPointerId: number | null = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragMovedDist = 0;

    const handleCanvasPointerDown = (e: PointerEvent) => {
      if (pausedRef.current) return;
      isDraggingCam = true;
      dragPointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragMovedDist = 0;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const handleCanvasPointerMove = (e: PointerEvent) => {
      if (!isDraggingCam || dragPointerId !== e.pointerId) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragMovedDist += Math.hypot(dx, dy);

      camYawTargetRef.current = THREE.MathUtils.clamp(
        camYawTargetRef.current - dx * 0.0055,
        -1.35,
        1.35
      );
      camPitchTargetRef.current = THREE.MathUtils.clamp(
        camPitchTargetRef.current + dy * 0.003,
        0.08,
        0.55
      );
    };

    const handleCanvasPointerUp = (e: PointerEvent) => {
      if (dragPointerId !== e.pointerId) return;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
      const wasTap = dragMovedDist < 10;
      isDraggingCam = false;
      dragPointerId = null;

      if (wasTap && !pausedRef.current) {
        const rect = renderer.domElement.getBoundingClientRect();
        _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.setFromCamera(_ndc, camera);
        const hits = _raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const id = String(hits[0].object.userData.posterId || '');
          const poster = posterById.get(id);
          if (poster) {
            onSelectRef.current(poster);
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handleCanvasPointerDown);
    renderer.domElement.addEventListener('pointermove', handleCanvasPointerMove);
    renderer.domElement.addEventListener('pointerup', handleCanvasPointerUp);
    renderer.domElement.addEventListener('pointercancel', handleCanvasPointerUp);

    // Resize observer
    const onResize = () => {
      if (isDisposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Frame pacing helper for software WebGL (never setTimeout right after render)
    function afterDraw(cb: () => void) {
      if (isDisposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const clock = new THREE.Clock();
    let camYaw = 0;
    let camPitch = 0.24;
    let firstFrameDrawn = false;
    const moveSpeed = 5.4;

    function tick() {
      if (isDisposed) return;
      const delta = Math.min(clock.getDelta(), 0.06);

      // Compute movement input from keyboard + virtual joystick
      let inputX = 0;
      let inputY = 0; // +1 forward (-Z), -1 backward (+Z)

      if (!pausedRef.current) {
        if (keys.has('KeyW') || keys.has('ArrowUp')) inputY += 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) inputY -= 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) inputX -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) inputX += 1;

        inputX += joystickRef.current.x;
        inputY += joystickRef.current.y;
      }

      const inputLen = Math.hypot(inputX, inputY);
      if (inputLen > 1) {
        inputX /= inputLen;
        inputY /= inputLen;
      }

      // Smoothly damp camera orbit offsets
      camYaw = THREE.MathUtils.damp(camYaw, camYawTargetRef.current, 8, delta);
      camPitch = THREE.MathUtils.damp(camPitch, camPitchTargetRef.current, 8, delta);

      const isMoving = inputLen > 0.06;
      if (isMoving) {
        // Transform input relative to camera yaw so "forward" always matches view direction
        const sinY = Math.sin(camYaw);
        const cosY = Math.cos(camYaw);
        const worldDX = inputX * cosY - inputY * sinY;
        const worldDZ = -inputX * sinY - inputY * cosY;

        playerPos.x = THREE.MathUtils.clamp(
          playerPos.x + worldDX * moveSpeed * delta,
          bounds.minX,
          bounds.maxX
        );
        playerPos.z = THREE.MathUtils.clamp(
          playerPos.z + worldDZ * moveSpeed * delta,
          bounds.minZ,
          bounds.maxZ
        );

        // Smoothly rotate avatar to face walking direction (local -Z is forward)
        const targetYaw = Math.atan2(-worldDX, -worldDZ);
        let diff = targetYaw - playerYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerYaw += diff * Math.min(1, delta * 11);

        walkPhase += delta * (7.5 + Math.min(inputLen, 1) * 4.5);
        const swing = Math.sin(walkPhase) * 0.58 * Math.min(inputLen, 1);
        player.leftLeg.rotation.x = swing;
        player.rightLeg.rotation.x = -swing;
        player.leftArm.rotation.x = -swing * 0.72;
        player.rightArm.rotation.x = swing * 0.72;
        player.body.position.y = Math.abs(Math.sin(walkPhase)) * 0.065;
      } else {
        // Gently return avatar limbs to idle posture
        player.leftLeg.rotation.x = THREE.MathUtils.damp(player.leftLeg.rotation.x, 0, 10, delta);
        player.rightLeg.rotation.x = THREE.MathUtils.damp(player.rightLeg.rotation.x, 0, 10, delta);
        player.leftArm.rotation.x = THREE.MathUtils.damp(player.leftArm.rotation.x, 0, 10, delta);
        player.rightArm.rotation.x = THREE.MathUtils.damp(player.rightArm.rotation.x, 0, 10, delta);
        player.body.position.y = THREE.MathUtils.damp(player.body.position.y, 0, 10, delta);
      }

      player.group.position.set(playerPos.x, 0, playerPos.z);
      player.group.rotation.y = playerYaw;

      // Third-person chase camera gently trailing behind & above avatar
      const camDist = 5.1;
      const horizDist = camDist * Math.cos(camPitch);
      const heightOffset = 1.65 + camDist * Math.sin(camPitch);

      _camTargetPos.set(
        THREE.MathUtils.clamp(
          playerPos.x + Math.sin(camYaw) * horizDist,
          -(bounds.halfWidth - 0.55),
          bounds.halfWidth - 0.55
        ),
        heightOffset,
        THREE.MathUtils.clamp(
          playerPos.z + Math.cos(camYaw) * horizDist,
          bounds.minZ - 1.2,
          bounds.maxZ + 1.05
        )
      );
      _camLookTarget.set(
        playerPos.x - Math.sin(camYaw) * 1.4,
        1.55,
        playerPos.z - Math.cos(camYaw) * 1.8
      );

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 7.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 7.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 7.5, delta);

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _camLookTarget.x, 9, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _camLookTarget.y, 9, delta);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _camLookTarget.z, 9, delta);
      camera.lookAt(_currentLook);

      // Keep shadow key light centered near the avatar along the corridor
      keyLight.position.z = playerPos.z + 6;
      keyLight.target.position.set(0, 0, playerPos.z - 2);
      keyLight.target.updateMatrixWorld();

      // Proximity detection to wall posters (trigger within ~3.0 units of trigger plane)
      let closestEntry: (typeof posterEntries)[number] | null = null;
      let closestDist = Infinity;

      for (const entry of posterEntries) {
        const dx = playerPos.x - entry.item.placement.triggerX;
        const dz = playerPos.z - entry.item.placement.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 2.95 && dist < closestDist) {
          closestDist = dist;
          closestEntry = entry;
        }
      }

      const nextNearbyId = closestEntry ? closestEntry.item.id : null;
      if (nextNearbyId !== currentNearbyId) {
        currentNearbyId = nextNearbyId;
        onNearbyRef.current(closestEntry ? closestEntry.item : null);
      }

      // Smoothly animate frame glow & floor strip opacity for the active nearby poster
      for (const entry of posterEntries) {
        const isActive = entry.item.id === currentNearbyId;
        const targetGlow = isActive ? 1.85 : 0.32;
        const targetStrip = isActive ? 0.52 : 0.14;
        entry.glowValue = THREE.MathUtils.damp(entry.glowValue, targetGlow, 9, delta);
        entry.rig.glowMaterial.emissiveIntensity = entry.glowValue;
        entry.rig.floorStripMat.opacity = THREE.MathUtils.damp(
          entry.rig.floorStripMat.opacity,
          targetStrip,
          9,
          delta
        );
      }

      renderer.render(scene, camera);

      if (!firstFrameDrawn) {
        firstFrameDrawn = true;
        onReadyRef.current();
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);

      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', handleCanvasPointerDown);
      renderer.domElement.removeEventListener('pointermove', handleCanvasPointerMove);
      renderer.domElement.removeEventListener('pointerup', handleCanvasPointerUp);
      renderer.domElement.removeEventListener('pointercancel', handleCanvasPointerUp);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mat = mesh.material;
          if (Array.isArray(mat)) {
            mat.forEach((m) => m.dispose());
          } else {
            mat?.dispose();
          }
        }
      });

      for (const tex of texturesToDispose) {
        tex.dispose();
      }
      envTarget.dispose();
      renderer.dispose();
      if (container && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [posters, bounds, joystickRef]);

  return <div ref={mountRef} className="w-full h-full" />;
}
