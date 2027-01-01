import * as THREE from "three";

export interface Robot3DAnimationState {
  isMoving: boolean;
  headingDeg: number;
  cameraBearingDeg: number;
  leanDeg: number;
  hop: number;
}

export interface AgentRun3DRobotController {
  element: HTMLDivElement;
  updateState: (next: Partial<Robot3DAnimationState>) => void;
  setVisible: (visible: boolean) => void;
  dispose: () => void;
}

/**
 * Self-contained Three.js 3D GDG Robot rendered onto a transparent canvas inside
 * a MapLibre HTML Marker. Avoids WebGL2 state clashes with MapLibre GL JS v6 while
 * giving crisp 3D lighting, articulated running legs/arms, heading rotation,
 * dust puffs, and a pulsing radar ring.
 */
export function create3DRobotController(): AgentRun3DRobotController {
  const SIZE = 128;

  const element = document.createElement("div");
  element.className = "pointer-events-none select-none";
  element.style.width = `${SIZE}px`;
  element.style.height = `${SIZE}px`;
  element.setAttribute("aria-label", "3D GDG workshop robot runner");

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(0, 2.5, 8.2);
  camera.lookAt(0, 1.45, 0);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(SIZE, SIZE);
  renderer.setClearColor(0x000000, 0);
  element.appendChild(renderer.domElement);

  // Soft diorama daylight lighting
  const hemi = new THREE.HemisphereLight(0xfffdf8, 0x64748b, 1.45);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(4, 9, 6);
  const rimLight = new THREE.DirectionalLight(0x8aa8ff, 0.65);
  rimLight.position.set(-5, 4, -5);
  scene.add(hemi, keyLight, rimLight);

  // Materials — clean matte clay/toy GDG look
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf7f5f0,
    roughness: 0.35,
    metalness: 0.06,
  });
  const hoodieMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.62,
    metalness: 0.05,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.12,
    metalness: 0.35,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1a4bff, roughness: 0.38 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xffd000, roughness: 0.38 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x00a859, roughness: 0.38 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xe6392e, roughness: 0.38 });

  const container = new THREE.Group();
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);
  container.add(root);
  scene.add(container);

  // Translucent pulsing radar ring at feet
  const radarGeo = new THREE.RingGeometry(0.92, 1.32, 36);
  const radarMat = new THREE.MeshBasicMaterial({
    color: 0x1a4bff,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const radarRing = new THREE.Mesh(radarGeo, radarMat);
  radarRing.rotation.x = -Math.PI / 2;
  radarRing.position.y = 0.04;
  container.add(radarRing);

  // Ground contact shadow
  const shadowGeo = new THREE.CircleGeometry(0.84, 28);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x111210,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;
  container.add(shadowDisc);

  // Legs with sneakers
  const makeLeg = (xOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.72, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.56, 12), whiteMat);
    thigh.position.y = -0.28;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.52), blueMat);
    shoe.position.set(0, -0.6, 0.12);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.54), yellowMat);
    sole.position.set(0, -0.7, 0.12);
    pivot.add(thigh, shoe, sole);
    return pivot;
  };
  const leftLeg = makeLeg(-0.28);
  const rightLeg = makeLeg(0.28);
  bodyTilt.add(leftLeg, rightLeg);

  // Hoodie torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 1.05, 18), hoodieMat);
  torso.position.y = 1.24;
  bodyTilt.add(torso);

  // GDG 4-colour chest stripe
  const stripeColors = [blueMat, redMat, yellowMat, greenMat];
  stripeColors.forEach((mat, i) => {
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), mat);
    dot.position.set(-0.27 + i * 0.18, 1.32, 0.64);
    bodyTilt.add(dot);
  });

  // Arms
  const makeArm = (xOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 1.62, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.62, 12), hoodieMat);
    sleeve.position.y = -0.28;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), whiteMat);
    hand.position.y = -0.64;
    pivot.add(sleeve, hand);
    return pivot;
  };
  const leftArm = makeArm(-0.74);
  const rightArm = makeArm(0.74);
  bodyTilt.add(leftArm, rightArm);

  // Rounded white helmet head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.76, 22, 18), whiteMat);
  head.scale.set(1.06, 0.92, 0.96);
  head.position.y = 2.38;
  bodyTilt.add(head);

  // Glossy dark visor
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.64, 18, 14), visorMat);
  visor.scale.set(0.95, 0.64, 0.45);
  visor.position.set(0, 2.36, 0.52);
  bodyTilt.add(visor);

  // Glowing cyan eyes
  const eyeGeo = new THREE.SphereGeometry(0.12, 12, 12);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.scale.set(1.1, 0.85, 0.45);
  leftEye.position.set(-0.22, 2.4, 0.78);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.scale.set(1.1, 0.85, 0.45);
  rightEye.position.set(0.22, 2.4, 0.78);
  bodyTilt.add(leftEye, rightEye);

  // Ear headphone discs
  const earGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.14, 16);
  const leftEar = new THREE.Mesh(earGeo, redMat);
  leftEar.rotation.z = Math.PI / 2;
  leftEar.position.set(-0.82, 2.38, 0);
  const rightEar = new THREE.Mesh(earGeo, yellowMat);
  rightEar.rotation.z = Math.PI / 2;
  rightEar.position.set(0.82, 2.38, 0);
  bodyTilt.add(leftEar, rightEar);

  // Antenna + glowing blue orb
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.48, 8), whiteMat);
  stem.position.y = 3.24;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), blueMat);
  orb.position.y = 3.52;
  bodyTilt.add(stem, orb);

  // Trailing golden dust puffs behind sneakers while running
  const dustPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.2 - i * 0.03, 10, 10),
      new THREE.MeshBasicMaterial({
        color: 0xffd000,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      }),
    );
    puff.visible = false;
    container.add(puff);
    dustPuffs.push(puff);
  }

  const state: Robot3DAnimationState = {
    isMoving: false,
    headingDeg: 0,
    cameraBearingDeg: 0,
    leanDeg: 0,
    hop: 0,
  };

  let visible = true;
  let disposed = false;
  let rafId = 0;

  const animate = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    if (!visible) return;

    // Idle/waving: face straight toward the viewer (-16° toward start panel).
    // Running: add 180° so the robot faces forward down the road (away from the chase camera).
    const relDeg = state.headingDeg - state.cameraBearingDeg;
    const targetYaw = state.isMoving
      ? ((relDeg + 180) * Math.PI) / 180
      : (-16 * Math.PI) / 180;
    const yawDiff = Math.atan2(
      Math.sin(targetYaw - container.rotation.y),
      Math.cos(targetYaw - container.rotation.y),
    );
    container.rotation.y += yawDiff * 0.14;

    if (state.isMoving) {
      const phase = now * 0.014;
      const stride = Math.sin(phase);
      const bounce = Math.abs(Math.sin(phase)) * 0.24;
      root.position.y = bounce + state.hop;
      leftLeg.rotation.x = stride * 0.9;
      rightLeg.rotation.x = -stride * 0.9;
      leftArm.rotation.x = -stride * 0.85;
      rightArm.rotation.x = stride * 0.85;
      leftArm.rotation.z = 0;
      rightArm.rotation.z = 0;
      bodyTilt.rotation.x = 0.2;
      bodyTilt.rotation.y = stride * 0.08;
      bodyTilt.rotation.z = (state.leanDeg * Math.PI) / 180;

      dustPuffs.forEach((puff, idx) => {
        const cycle = (now * 0.0045 + idx * 0.33) % 1;
        puff.visible = true;
        puff.position.set((idx - 1) * 0.22, 0.18 + cycle * 0.4, -0.7 - cycle * 1.4);
        const s = 1 - cycle * 0.65;
        puff.scale.set(s, s, s);
        (puff.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.72;
      });
    } else {
      // Friendly wave right at the user (arm raised cleanly in front/side)
      const wave = Math.sin(now * 0.009);
      root.position.y = Math.abs(Math.sin(now * 0.003)) * 0.07 + state.hop;
      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
      leftArm.rotation.x = -0.35;
      leftArm.rotation.z = 0.25;
      rightArm.rotation.x = -2.25;
      rightArm.rotation.z = -0.45 + wave * 0.35;
      bodyTilt.rotation.x = 0;
      bodyTilt.rotation.y = 0;
      bodyTilt.rotation.z = (state.leanDeg * Math.PI) / 180;
      dustPuffs.forEach((puff) => {
        puff.visible = false;
      });
    }

    const pulse = 1 + 0.14 * Math.sin(now * 0.005);
    radarRing.scale.set(pulse, pulse, 1);

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return {
    element,
    updateState(next) {
      Object.assign(state, next);
    },
    setVisible(nextVisible) {
      visible = nextVisible;
      element.style.display = nextVisible ? "block" : "none";
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      element.remove();
    },
  };
}
