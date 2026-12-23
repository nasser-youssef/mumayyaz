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
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1.38, 0.1, 100);
  camera.position.set(0, 0.15, 11.4);
  camera.lookAt(0, 0, 0);

  function glyphTexture(kind) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    x.clearRect(0, 0, 128, 128);
    x.fillStyle = '#FBF7F0';
    x.strokeStyle = '#FBF7F0';
    if (kind === 0) { x.beginPath(); x.arc(64, 64, 26, 0, 7); x.fill(); }
    else if (kind === 1) { x.beginPath(); x.moveTo(64, 28); x.lineTo(96, 92); x.lineTo(32, 92); x.closePath(); x.fill(); }
    else if (kind === 2) { x.lineWidth = 12; x.beginPath(); x.arc(64, 64, 26, 0, 7); x.stroke(); }
    else if (kind === 3) { x.lineWidth = 9; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30); x.stroke(); } }
    else if (kind === 4) { x.fillRect(36, 40, 56, 48); }
    else if (kind === 5) { x.lineWidth = 11; x.beginPath(); x.moveTo(36, 88); x.lineTo(64, 34); x.lineTo(92, 88); x.stroke(); }
    else if (kind === 6) { x.beginPath(); x.moveTo(64, 26); x.lineTo(88, 64); x.lineTo(64, 102); x.lineTo(40, 64); x.closePath(); x.fill(); }
    else { x.lineWidth = 11; x.beginPath(); x.moveTo(40, 44); x.lineTo(88, 44); x.moveTo(40, 64); x.lineTo(88, 64); x.moveTo(40, 84); x.lineTo(88, 84); x.stroke(); }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const glyphMats = [];
  for (let k = 0; k < 8; k++) {
    glyphMats.push(new THREE.MeshPhysicalMaterial({ map: glyphTexture(k), transparent: true, roughness: 0.45, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.25 }));
  }

  const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
  const tileGeo = new THREE.PlaneGeometry(1, 1);
  const redMat = new THREE.MeshPhysicalMaterial({ color: 0xC1141F, roughness: 0.28, metalness: 0.06, clearcoat: 1, clearcoatRoughness: 0.10 });
  const darkMat = new THREE.MeshPhysicalMaterial({ color: 0x2A0A0D, roughness: 0.20, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.12 });

  const sphere = new THREE.Group();
  scene.add(sphere);
  const cubes = [];
  const R = 2.55, N = 118, gold = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = gold * i;
    const dir = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r);
    const size = 0.40 + rnd() * 0.22;
    const m = new THREE.Mesh(cubeGeo, redMat);
    m.scale.setScalar(size);
    m.position.copy(dir).multiplyScalar(R);
    m.lookAt(0, 0, 0);
    m.rotateX((rnd() - 0.5) * 0.30);
    m.rotateY((rnd() - 0.5) * 0.30);
    m.rotateZ((rnd() - 0.5) * 0.30);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.home = m.position.clone();
    m.userData.out = dir.clone().multiplyScalar(4.2 + rnd() * 3.4).add(new THREE.Vector3((rnd() - 0.5) * 2.6, (rnd() - 0.5) * 2.6, (rnd() - 0.5) * 2.0));
    m.userData.spin = new THREE.Vector3((rnd() - 0.5) * 3.2, (rnd() - 0.5) * 3.2, (rnd() - 0.5) * 3.2);
    sphere.add(m);
    cubes.push(m);

    const tile = new THREE.Mesh(tileGeo, glyphMats[Math.floor(rnd() * 8)]);
    tile.scale.setScalar(size * 0.56);
    tile.position.copy(m.position).add(dir.clone().multiplyScalar(size * 0.505));
    tile.lookAt(m.position.clone().add(dir));
    m.userData.tile = tile;
    sphere.add(tile);
    cubes.push(tile);
  }

  function starShape(points, outer, inner) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const rr = (i % 2) ? inner : outer;
      const a = i / (points * 2) * Math.PI * 2 - Math.PI / 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.9);
    const s = new THREE.Shape();
    curve.getPoints(220).forEach((p, i) => i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y));
    s.closePath();
    return s;
  }
  const starGeo = new THREE.ExtrudeGeometry(starShape(8, 1.45, 0.34), { depth: 0.34, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.10, bevelSegments: 5, curveSegments: 20 });
  starGeo.center();
  const starMat = new THREE.MeshPhysicalMaterial({ color: 0x0B0B0C, roughness: 0.13, metalness: 0.30, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.6 });
  const star = new THREE.Mesh(starGeo, starMat);
  star.castShadow = true;
  star.position.set(0, 0, 2.35);
  star.rotation.z = 0.10;
  scene.add(star);
  star.userData.home = star.position.clone();

  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), new THREE.ShadowMaterial({ color: 0x241812, opacity: 0.14 }));
  shadowPlane.position.set(0, 0, -2.6);
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);
  scene.add(new THREE.AmbientLight(0xffffff, 0.34));
  const key = new THREE.DirectionalLight(0xffffff, 3.1);
  key.position.set(4.5, 7, 7.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 10;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0005;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffe9c8, 2.0);
  rim.position.set(-6, -2.5, 4);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xd8e6ff, 1.1);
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

  let t = 0, burst = 0, target = 0, raf = null;
  const clock = new THREE.Clock();
  function tick() {
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;
    if (!reduce) sphere.rotation.y += dt * 0.16;
    burst += (target - burst) * Math.min(1, dt * 5.2);
    for (const o of cubes) {
      const ud = o.userData;
      const home = ud.home || ud.tile.userData.home;
      const out = ud.out || ud.tile.userData.out;
      if (!home) continue;
      o.position.lerpVectors(home, out, burst);
      if (ud.spin) {
        o.rotation.x = (ud.baseRotX || 0) + ud.spin.x * burst;
        o.rotation.y = (ud.baseRotY || 0) + ud.spin.y * burst;
        o.rotation.z = (ud.baseRotZ || 0) + ud.spin.z * burst;
      }
    }
    star.scale.setScalar(1 - burst * 0.45);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }
  for (const m of cubes) {
    if (m.userData.tile) {
      m.userData.tile.userData.home = m.userData.tile.position.clone();
      m.userData.tile.userData.out = m.userData.tile.position.clone().multiplyScalar(2.4);
    } else {
      m.userData.baseRotX = m.rotation.x;
      m.userData.baseRotY = m.rotation.y;
      m.userData.baseRotZ = m.rotation.z;
    }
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
  host.setAttribute('aria-label', 'Ring of keys - press to scatter');
}
