/** Home hero: "AI system universe". Four tilted, dashed rings of example systems around a glowing core. */
import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { placeLabels, type Box, type LabelItem } from '../pages/home/orbitLogic';
import { haltDamping, readPaused } from './motion';
import type { SceneProps } from './SceneShell';
import './universe.css';

export interface UniverseNode {
  id: string;
  ring: number; // 0..3
  glyph: string;
  title: string;
  app: string;
  short: string;
  color: string; // current lens colour
  status: string; // classification label for the current lens
  tierColor: string;
  explored: boolean;
}
export interface UniverseProps { nodes: UniverseNode[]; rings: string[]; onPick: (id: string) => void }

const RADII = [1.6, 2.8, 3.9, 5.0];
const SPEED = [0.12, 0.085, 0.06, 0.045];
/** sphere radius of an example */
const R = 0.25;
const ACCENT = '#8fadf6';
/** lighter step for the additive glow and the core light, so the scene keeps its brightness with the bluer accent */
const ACCENT_GLOW = '#a6bff7';
const DARK = '#171b21';
/** interface word on the core */
const CORE_WORD = 'Your AI system';
/** at most this many names show at once (the hovered one always shows) */
const MAX_LABELS = 7;
/** the one camera move on entry: from this much farther out to the fitted distance */
const DOLLY_FROM = 1.3;
const DOLLY_S = 1.1;

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,.45)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** stable small angle offset per id */
const jitter = (id: string) => (([...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7) / 997) - 0.5) * 0.5;

function Ring({ r, color }: { r: number; color: string }) {
  const line = useMemo(() => {
    const pts = new THREE.EllipseCurve(0, 0, r, r, 0, Math.PI * 2, false, 0).getPoints(160);
    const geo = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, 0, p.y)));
    const mat = new THREE.LineDashedMaterial({ color, dashSize: 0.08, gapSize: 0.12, transparent: true, opacity: 0.45 });
    const l = new THREE.Line(geo, mat);
    l.computeLineDistances();
    return l;
  }, [r, color]);
  useEffect(() => () => { line.geometry.dispose(); (line.material as THREE.Material).dispose(); }, [line]);
  return <primitive object={line} />;
}

/** Geometry shared by every node. */
interface Geo { sphere: THREE.SphereGeometry; wire: THREE.EdgesGeometry; dot: THREE.SphereGeometry }

/** the matte body of a classical model: its colour, darkened */
const matte = (c: THREE.Color) => c.clone().lerp(new THREE.Color(DARK), 0.45);

/**
 * One example. Its family shows in the material: classical models are matte, deep learning is a bright core in a
 * translucent shell, generative AI glows softly, agents carry a wireframe edge. All colours ease to the lens colour.
 */
function Node({ n, angle, glow, geo, hovered, setHover, onPick }: { n: UniverseNode; angle: number; glow: THREE.Texture; geo: Geo; hovered: boolean; setHover: (h: { id: string; flip: boolean; low: boolean } | null) => void; onPick: (id: string) => void }) {
  const g = useRef<THREE.Group>(null);
  const target = useMemo(() => new THREE.Color(n.color), [n.color]);
  const mats = useMemo(() => {
    const c = new THREE.Color(n.color);
    return {
      rim: new THREE.MeshBasicMaterial({ color: c.clone(), side: THREE.BackSide }),
      halo: new THREE.SpriteMaterial({ map: glow, color: c.clone(), transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending }),
      body: n.ring === 0
        ? new THREE.MeshStandardMaterial({ color: matte(c), roughness: 1, metalness: 0 })
        : n.ring === 2
          ? new THREE.MeshStandardMaterial({ color: DARK, emissive: c.clone(), emissiveIntensity: 0.6, roughness: 0.4 })
          : new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.5, metalness: 0.15 }),
      inner: new THREE.MeshBasicMaterial({ color: c.clone() }),
      shell: new THREE.MeshStandardMaterial({ color: c.clone(), transparent: true, opacity: 0.3, roughness: 0.15, depthWrite: false }),
      wire: new THREE.LineBasicMaterial({ color: c.clone(), transparent: true, opacity: 0.9 }),
    };
  }, [glow, n.ring]); // created once per node; colours then ease to the lens colour in useFrame
  useEffect(() => () => { Object.values(mats).forEach((m) => m.dispose()); }, [mats]);
  const tint = useMemo(() => matte(target), [target]);
  const glowTo = hovered ? 0.7 : n.explored ? 0.6 : n.ring === 2 ? 0.45 : 0.22;
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 7.5); // ~400 ms to settle
    mats.rim.color.lerp(target, k);
    mats.halo.color.lerp(target, k);
    mats.halo.opacity += (glowTo - mats.halo.opacity) * k;
    mats.inner.color.lerp(target, k);
    mats.shell.color.lerp(target, k);
    mats.wire.color.lerp(target, k);
    if (n.ring === 0) mats.body.color.lerp(tint, k);
    if (n.ring === 2) mats.body.emissive.lerp(target, k);
    if (g.current) {
      const s = THREE.MathUtils.lerp(g.current.scale.x, hovered ? 1.3 : 1, 1 - Math.exp(-dt * 14));
      g.current.scale.setScalar(s);
    }
  });
  const r = RADII[n.ring];
  return (
    <group position={[Math.cos(angle) * r, 0, Math.sin(angle) * r]}>
      <group
        ref={g}
        name={`node-${n.id}`}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover({ id: n.id, flip: e.pointer.x > 0.2, low: e.pointer.y < 0 }); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHover(null); document.body.style.cursor = ''; }}
        onClick={(e) => { e.stopPropagation(); document.body.style.cursor = ''; onPick(n.id); }}
      >
        {n.ring === 1 ? (
          <>
            <mesh geometry={geo.sphere} material={mats.inner} scale={0.5} />
            <mesh geometry={geo.sphere} material={mats.shell} />
          </>
        ) : (
          <mesh geometry={geo.sphere} material={mats.body} />
        )}
        <mesh geometry={geo.sphere} material={mats.rim} scale={n.ring === 1 ? 1.08 : 1.12} />
        {n.ring === 3 && <lineSegments geometry={geo.wire} material={mats.wire} />}
        <sprite scale={n.ring === 2 || n.explored ? 1.35 : 1.05} material={mats.halo} />
        {n.explored && (
          <mesh geometry={geo.dot} position={[R * 0.9, R * 0.9, 0]}>
            <meshBasicMaterial color={ACCENT} />
          </mesh>
        )}
      </group>
      <Html center position={[0, -0.46, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <span className={`u-label ${hovered ? 'on' : ''}`} data-node={n.id}>{n.short}</span>
      </Html>
    </group>
  );
}

/** The hovered example's card, on the side away from the nearer edge, and above its name in the lower half (below it in the upper half). */
function Tip({ n, flip, low }: { n: UniverseNode; flip: boolean; low: boolean }) {
  return (
    <Html position={[flip ? -0.3 : 0.3, low ? 0.3 : -0.8, 0]} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
      <div className={`u-tip${flip ? ' u-tip--flip' : ''}${low ? ' u-tip--up' : ''}`}>
        <div className="u-tip-h"><span className="u-glyph" style={{ borderColor: n.color, color: n.color }}>{n.glyph}</span><b>{n.title}</b></div>
        <div className="u-tip-app">{n.app}</div>
        <div className="u-tip-chip"><span className="swatch" style={{ background: n.color }} />{n.status}</div>
        <div className="u-tip-cta">Click to open the simulation{n.explored ? ' · explored' : ''}</div>
      </div>
    </Html>
  );
}

function RingGroup({ i, nodes, paused, color, glow, geo, hover, setHover, onPick }: { i: number; nodes: UniverseNode[]; color: string; glow: THREE.Texture; geo: Geo; hover: { id: string; flip: boolean; low: boolean } | null; setHover: (h: { id: string; flip: boolean; low: boolean } | null) => void; onPick: (id: string) => void; paused?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (ref.current && !hover && !paused) ref.current.rotation.y += SPEED[i] * dt; });
  return (
    <group ref={ref} rotation={[0, i * 0.7, 0]}>
      <Ring r={RADII[i]} color={color} />
      {nodes.map((n, k) => {
        const angle = (k / nodes.length) * Math.PI * 2 + jitter(n.id);
        const on = hover?.id === n.id;
        return (
          <group key={n.id}>
            <Node n={n} angle={angle} glow={glow} geo={geo} hovered={on} setHover={setHover} onPick={onPick} />
            {on && <group position={[Math.cos(angle) * RADII[i], 0, Math.sin(angle) * RADII[i]]}><Tip n={n} flip={hover!.flip} low={hover!.low} /></group>}
          </group>
        );
      })}
    </group>
  );
}

function Core({ glow, paused }: { glow: THREE.Texture; paused?: boolean }) {
  const s = useRef<THREE.Sprite>(null);
  useFrame(({ clock }) => { if (!paused && s.current) s.current.scale.setScalar(2.4 + Math.sin(clock.elapsedTime * 1.4) * 0.12); });
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.35, 32, 24]} />
        <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={0.6} roughness={0.4} />
      </mesh>
      <sprite ref={s} scale={2.4}>
        <spriteMaterial map={glow} color={ACCENT_GLOW} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <Html center position={[0, -0.62, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <span className="u-core">{CORE_WORD}</span>
      </Html>
    </group>
  );
}

function Rig({ hover, paused }: { hover: string | null; paused?: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const last = useRef(0);
  const { gl } = useThree();
  const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  useEffect(() => {
    // touch screens: keep page scrolling; the scene still turns on its own
    if (coarse) gl.domElement.style.touchAction = 'pan-y';
  }, [coarse, gl]);
  const wasPaused = useRef(false);
  useFrame(() => {
    const c = controls.current;
    if (!c) return;
    c.autoRotate = !hover && !paused && performance.now() - last.current > 4000;
    if (paused && !wasPaused.current) haltDamping(c);
    wasPaused.current = !!paused;
  });
  return (
    <OrbitControls
      ref={controls}
      enableZoom={false}
      enablePan={false}
      enableRotate={!coarse}
      enableDamping
      autoRotate={!paused}
      autoRotateSpeed={0.35}
      minPolarAngle={MIN_POLAR}
      maxPolarAngle={MAX_POLAR}
      onStart={() => { last.current = performance.now(); }}
      onEnd={() => { last.current = performance.now(); }}
      target={[0, 0, 0]}
    />
  );
}

/** The rectangles labels must keep clear of, in canvas pixels: the core's word, the key, the Pause button. */
function obstacles(canvas: HTMLCanvasElement, core = true): Box[] {
  const frame = canvas.closest('[data-stage-frame]') ?? canvas.parentElement;
  if (!frame) return [];
  const c = canvas.getBoundingClientRect();
  return [...frame.querySelectorAll<HTMLElement>(core ? '.u-core, [data-obstacle], .scene-pause' : '[data-obstacle]')]
    .map((el) => el.getBoundingClientRect())
    .filter((b) => b.width > 0 && b.height > 0)
    .map((b) => ({ x0: b.left - c.left - 4, x1: b.right - c.left + 4, y0: b.top - c.top - 4, y1: b.bottom - c.top + 4 }));
}

/**
 * Keeps labels readable: about eight times a second, measure every name where it is drawn, walk them nearest first,
 * and show at most a few whose box clears the names already shown, the core's word, the key and the Pause button, and
 * stays inside the frame. The hovered name always shows. Only label opacity changes, directly on the DOM, so React does not re-render.
 */
function Declutter({ ids, hover }: { ids: string[]; hover: string | null }) {
  const { scene, camera, gl } = useThree();
  const last = useRef(-1);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t - last.current < 0.12) return;
    last.current = t;
    const host = gl.domElement.closest('.universe');
    if (!host) return;
    const c = gl.domElement.getBoundingClientRect();
    const items: (LabelItem & { el: HTMLElement })[] = [];
    for (const id of ids) {
      const o = scene.getObjectByName(`node-${id}`);
      const el = host.querySelector<HTMLElement>(`.u-label[data-node="${id}"]`);
      if (!o || !el) continue;
      const b = el.getBoundingClientRect();
      items.push({ id, el, x: b.left - c.left + b.width / 2, y: b.top - c.top, w: b.width + 8, h: b.height, d: o.getWorldPosition(v).distanceTo(camera.position) });
    }
    const shown = placeLabels(items, { W: c.width, H: c.height, hover, max: MAX_LABELS, obstacles: obstacles(gl.domElement), gap: 0 });
    for (const it of items) it.el.style.opacity = shown.has(it.id) ? '' : '0';
  });
  return null;
}

const TILT = THREE.MathUtils.degToRad(18);
const MIN_POLAR = THREE.MathUtils.degToRad(55);
const MAX_POLAR = THREE.MathUtils.degToRad(80);

/**
 * Sets the camera distance from the frame's shape, so the whole outer ring, its dots and the labels under them fit
 * at every turn of the auto-rotation below the key and the Pause button, then centres the drawing in the space left
 * (a projection offset, so nothing in the scene moves). Runs when the frame is resized. The fog moves with the camera.
 * On first load (not when motion is paused) the camera eases in once from a little farther out.
 */
function FitCamera({ paused }: { paused?: boolean }) {
  const { camera, size, scene, gl } = useThree();
  const fit = useRef({ d: 0, t0: -1, done: readPaused() });
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const W = size.width, H = size.height;
    if (!W || !H) return;
    // reserve the band any key laid over the top of the scene takes (the Pause button sits in a corner and is left out)
    const top = Math.min(H * 0.3, Math.max(0, ...obstacles(gl.domElement, false).filter((b) => b.y0 < H / 2).map((b) => b.y1)));
    const tilt = new THREE.Matrix4().makeRotationX(TILT);
    const RR = RADII[3] + R * 1.5; // outer ring plus a dot and its wire edge
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      for (const y of [-0.9, R * 1.5]) pts.push(new THREE.Vector3(Math.cos(a) * RR, y, Math.sin(a) * RR).applyMatrix4(tilt)); // -0.9 leaves room for a label
    }
    const polar = cam.position.angleTo(new THREE.Vector3(0, 1, 0));
    const probe = new THREE.PerspectiveCamera(cam.fov, W / H, cam.near, cam.far);
    const v = new THREE.Vector3();
    // horizontal extent and vertical range (in screen units, -1..1) over a full turn at distance d
    const extent = (d: number) => {
      let x = 0, y0 = Infinity, y1 = -Infinity;
      for (let k = 0; k < 16; k++) {
        const az = (k / 16) * Math.PI * 2;
        probe.position.set(d * Math.sin(polar) * Math.sin(az), d * Math.cos(polar), d * Math.sin(polar) * Math.cos(az));
        probe.lookAt(0, 0, 0);
        probe.updateMatrixWorld();
        for (const p of pts) {
          v.copy(p).project(probe);
          x = Math.max(x, Math.abs(v.x)); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
        }
      }
      return { x, y0, y1 };
    };
    const span = 1.8 - (2 * top) / H; // screen units left for the drawing
    const fits = (d: number) => { const e = extent(d); return e.x <= 0.92 && e.y1 - e.y0 <= span; };
    let lo = 4, hi = 40;
    for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
    const d = hi;
    const e = extent(d);
    const yc = -top / H; // the centre of the space below the reserved band
    fit.current.d = d;
    cam.position.setLength(fit.current.done ? d : d * DOLLY_FROM);
    cam.setViewOffset(W, H, 0, -((e.y0 + e.y1) / 2 - yc) * (H / 2), W, H);
    cam.updateProjectionMatrix();
    if (scene.fog instanceof THREE.Fog) { scene.fog.near = d + 0.5; scene.fog.far = d + 12.5; }
  }, [camera, scene, gl, size.width, size.height]);
  useFrame(({ clock }) => {
    const f = fit.current;
    if (f.done || !f.d) return;
    if (paused) { f.done = true; camera.position.setLength(f.d); return; }
    if (f.t0 < 0) f.t0 = clock.elapsedTime;
    const p = Math.min(1, (clock.elapsedTime - f.t0) / DOLLY_S);
    const ease = 1 - Math.pow(1 - p, 3);
    camera.position.setLength(f.d * (DOLLY_FROM - (DOLLY_FROM - 1) * ease));
    if (p >= 1) f.done = true;
  });
  return null;
}

/** moves the whole system up a little as the page scrolls (reads like the camera dropping) */
function Parallax({ children, paused }: { children: React.ReactNode; paused?: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!g.current) return;
    const p = Math.min(1, Math.max(0, window.scrollY / 700));
    g.current.position.y = paused ? p * 0.6 : THREE.MathUtils.lerp(g.current.position.y, p * 0.6, 0.12); // paused: no easing that goes on after the scroll
  });
  return <group ref={g}>{children}</group>;
}

export default function Universe({ nodes, rings, onPick, active, paused }: UniverseProps & SceneProps) {
  const glow = useMemo(glowTexture, []);
  const geo = useMemo<Geo>(() => ({
    sphere: new THREE.SphereGeometry(R, 32, 20),
    wire: new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R * 1.45, 0)),
    dot: new THREE.SphereGeometry(0.06, 12, 8),
  }), []);
  const [hover, setHover] = useState<{ id: string; flip: boolean; low: boolean } | null>(null);
  const byRing = useMemo(() => [0, 1, 2, 3].map((i) => nodes.filter((n) => n.ring === i)), [nodes]);
  useEffect(() => () => { glow.dispose(); Object.values(geo).forEach((g) => g.dispose()); document.body.style.cursor = ''; }, [glow, geo]);
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ fov: 40, position: [0, 3.2, 9], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene, camera }) => {
        // test hook: renderer info, the on-screen position of a node and the camera distance
        (window as unknown as { __universe?: object }).__universe = {
          frames: () => gl.info.render.frame,
          project: (id: string) => {
            const o = scene.getObjectByName(`node-${id}`);
            if (!o) return null;
            const v = o.getWorldPosition(new THREE.Vector3()).project(camera);
            const r = gl.domElement.getBoundingClientRect();
            return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
          },
          distance: () => camera.position.length(),
        };
      }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <fog attach="fog" args={['#0f1216', 10, 22]} />
      <ambientLight intensity={0.6} />
      <pointLight position={[0, 0, 0]} intensity={18} color={ACCENT_GLOW} distance={9} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />
      <Parallax paused={paused}>
        <group rotation={[TILT, 0, 0]}>
          <Core glow={glow} paused={paused} />
          {byRing.map((ns, i) => (
            <RingGroup key={i} i={i} nodes={ns} color={rings[i]} glow={glow} geo={geo} hover={hover} setHover={setHover} onPick={onPick} paused={paused} />
          ))}
        </group>
      </Parallax>
      <FitCamera paused={paused} />
      <Rig hover={hover?.id ?? null} paused={paused} />
      <Declutter ids={nodes.map((n) => n.id)} hover={hover?.id ?? null} />
    </Canvas>
  );
}
