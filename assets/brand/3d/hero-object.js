import * as THREE from './three.module.js';
import { RoomEnvironment } from './RoomEnvironment.js';

const host = document.getElementById('hz-obj');
if (host) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = 21;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'width:100%;height:100%;display:block;cursor:pointer';
  host.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1.38, 0.1, 100);
  camera.position.set(0, 0.10, 11.8);
  camera.lookAt(0, 0, 0);

  /* ---- white marks: big, bold, legible at small size ---- */
  function markTexture(kind) {
    const S = 256;
    const c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d');
    x.clearRect(0, 0, S, S);
    x.fillStyle = '#FBF8F2'; x.strokeStyle = '#FBF8F2';
    x.lineCap = 'round'; x.lineJoin = 'round';
    const m = S * 0.5;
    if (kind === 0) { x.beginPath(); x.arc(m, m, S * 0.30, 0, 7); x.fill(); }
    else if (kind === 1) { x.beginPath(); x.moveTo(m, S * 0.17); x.lineTo(S * 0.84, S * 0.80); x.lineTo(S * 0.16, S * 0.80); x.closePath(); x.fill(); }
    else if (kind === 2) { x.lineWidth = S * 0.13; x.beginPath(); x.arc(m, m, S * 0.29, 0, 7); x.stroke(); }
    else if (kind === 3) { x.lineWidth = S * 0.12; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; x.beginPath(); x.moveTo(m, m); x.lineTo(m + Math.cos(a) * S * 0.34, m + Math.sin(a) * S * 0.34); x.stroke(); } }
    else if (kind === 4) { x.fillRect(S * 0.19, S * 0.22, S * 0.62, S * 0.56); }
    else if (kind === 5) { x.lineWidth = S * 0.13; x.beginPath(); x.moveTo(S * 0.20, S * 0.72); x.lineTo(m, S * 0.26); x.lineTo(S * 0.80, S * 0.72); x.stroke(); }
    else if (kind === 6) { x.beginPath(); x.moveTo(m, S * 0.16); x.lineTo(S * 0.84, m); x.lineTo(m, S * 0.84); x.lineTo(S * 0.16, m); x.closePath(); x.fill(); }
    else { x.lineWidth = S * 0.12; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(S * 0.20, m + i * S * 0.24); x.lineTo(S * 0.80, m + i * S * 0.24); x.stroke(); } }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  const markMats = [];
  for (let k = 0; k < 8; k++) {
    markMats.push(new THREE.MeshPhysicalMaterial({
      map: markTexture(k), transparent: true, roughness: 0.5, metalness: 0,
      clearcoat: 0.4, clearcoatRoughness: 0.3, depthWrite: false
    }));
  }

  /* ---- the ring ---- */
  const ring = new THREE.Group();
  ring.rotation.x = -0.15;
  ring.rotation.y = 0.10;
  scene.add(ring);

  const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
  const faceGeo = new THREE.PlaneGeometry(1, 1);
  const redMat = new THREE.MeshStandardMaterial({ color: 0xC1141F, roughness: 0.50, metalness: 0.0, envMapIntensity: 0.0 });

  const RC = 2.42;
  const N = 14;
  const SIZE = 0.60;
  const cubes = [];
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * RC, py = Math.sin(a) * RC;
    const s = SIZE * (0.92 + 0.16 * ((i * 7) % 5) / 4);
    const m = new THREE.Mesh(cubeGeo, redMat);
    m.scale.setScalar(s);
    m.position.set(px, py, 0);
    m.rotation.z = ((i * 37) % 7 - 3) * 0.012;
    ring.add(m);

    const face = new THREE.Mesh(faceGeo, markMats[i % 8]);
    face.scale.setScalar(0.74);
    face.position.set(0, 0, 0.505);
    m.add(face);

    m.userData.home = m.position.clone();
    const dir = new THREE.Vector2(px, py).normalize();
    m.userData.out = new THREE.Vector3(
      dir.x * (RC + 3.1 + rnd() * 2.2),
      dir.y * (RC + 3.1 + rnd() * 2.2),
      (rnd() - 0.5) * 1.6
    );
    m.userData.baseRot = m.rotation.z;
    m.userData.spin = (rnd() - 0.5) * 2.4;
    cubes.push(m);
  }

  /* ---- the star: straight edges, sharp tips, in front ---- */
  function starShape(points, outer, inner) {
    const s = new THREE.Shape();
    for (let i = 0; i < points * 2; i++) {
      const r = (i % 2) ? inner : outer;
      const a = i / (points * 2) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    s.closePath();
    return s;
  }
  const starGeo = new THREE.ExtrudeGeometry(starShape(8, 1.56, 0.40), {
    depth: 0.26, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 3, curveSegments: 1
  });
  starGeo.center();
  const starMat = new THREE.MeshPhysicalMaterial({ color: 0x0B0B0C, roughness: 0.12, metalness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.6 });
  const star = new THREE.Mesh(starGeo, starMat);
  star.position.set(0, 0, 1.05);
  star.rotation.z = 0.08;
  scene.add(star);

  /* ---- soft contact shadow behind the object ---- */
  function softShadowTexture() {
    const S = 512;
    const c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, 'rgba(36,24,18,0.26)');
    g.addColorStop(0.5, 'rgba(36,24,18,0.09)');
    g.addColorStop(1, 'rgba(36,24,18,0)');
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 5.4), new THREE.MeshBasicMaterial({ map: softShadowTexture(), transparent: true, depthWrite: false }));
  shadowPlane.position.set(0, -0.18, -1.4);
  scene.add(shadowPlane);

  /* ---- lighting ---- */
  scene.add(new THREE.AmbientLight(0xffe8e2, 0.26));
  const key = new THREE.DirectionalLight(0xffffff, 1.05);
  key.position.set(1.4, 2.2, 9.4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe9c8, 0.55);
  rim.position.set(-6, -2.5, 4);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xd8e6ff, 0.45);
  fill.position.set(-3, 4, -6);
  scene.add(fill);

  function resize() {
    const w = host.clientWidth || 600;
    const h = host.clientHeight || w / 1.38;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let burst = 0, target = 0, raf = null;
  const clock = new THREE.Clock();
  function tick() {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!reduce) ring.rotation.z += dt * 0.09;
    burst += (target - burst) * Math.min(1, dt * 5.2);
    for (const m of cubes) {
      const ud = m.userData;
      m.position.lerpVectors(ud.home, ud.out, burst);
      m.rotation.z = ud.baseRot + ud.spin * burst;
    }
    star.scale.setScalar(1 - burst * 0.4);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }
  tick();

  let returning = null;
  function scatter() {
    if (returning) clearTimeout(returning);
    target = 1;
    returning = setTimeout(() => { target = 0; }, 900);
  }
  host.addEventListener('click', scatter);
  host.addEventListener('touchstart', scatter, { passive: true });
  host.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scatter(); } });
  host.setAttribute('tabindex', '0');
  host.setAttribute('role', 'button');
  host.setAttribute('aria-label', 'Ring of marks - press to scatter');
}
