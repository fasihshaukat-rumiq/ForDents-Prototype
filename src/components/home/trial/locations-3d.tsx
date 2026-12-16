"use client";

import * as React from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { Canvas, invalidate, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Line } from "@react-three/drei";
import { useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ORLANDO, STATE_OUTLINES } from "@/lib/brand-data";
import { useTweaks } from "@/components/devtools/tweaks-provider";
import { mapStore, useMapState, type StateId } from "./map-store";

/*
  The Locations map in 3D. Loaded only through next/dynamic from locations-map.tsx.
  Same projection, label spots and pin as the SVG map in brand/locations.tsx, so the first frame (flat top view) matches it.
  Scroll (progress of the map entering -> centred, spring-smoothed, reversible, the section is not pinned):
    0-.25   flat top view            .25-.5  camera tilts to ~45 degrees
    .5-.8   states rise: FL, GA, SC, NC   .8-1   the Orlando pin drops, one soft pulse, a thin ring on the ground
  Hover a state (or its list row) lifts it ~9%; the ZIP check lifts and glows the matching state.
  Labels are plain DOM over the canvas (MapLabels), moved into place every frame by Map3D. drei <Html> made a React root
  per label and unmounted it inside React's commit, which logged "synchronously unmount a root" errors in dev.
*/

// Same equirectangular projection as the SVG map (48 px per degree north-south, cos(30.8 deg) east-west).
const KX = 48 * Math.cos((30.8 * Math.PI) / 180);
const proj = ([lon, lat]: [number, number]) => [(lon + 87.8) * KX, (36.8 - lat) * 48] as const;
const VB_W = 520;
const VB_H = 570;
const IDS: StateId[] = ["FL", "GA", "SC", "NC"];
const LABEL_NUDGE: Record<StateId, [number, number]> = { FL: [-60, -40], GA: [0, 0], SC: [10, 0], NC: [0, 12] };
const H_MAX = 16;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

type StateGeo = {
  id: StateId;
  geometry: THREE.ExtrudeGeometry;
  outline: THREE.Vector3[];
  cx: number;
  cz: number;
};

/** SVG path text -> three shapes (SVGLoader) -> a unit-height extrusion lying on the ground (y 0..1), centred on the map. */
function buildStates(): StateGeo[] {
  const loader = new SVGLoader();
  return IDS.map((id) => {
    const pts = STATE_OUTLINES[id].map(proj);
    const d = "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
    const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
    const shapes = SVGLoader.createShapes(data.paths[0]);
    const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 1, bevelEnabled: false });
    geometry.translate(-VB_W / 2, -VB_H / 2, 0);
    geometry.rotateX(Math.PI / 2); // shape y (south) -> world +z, extrusion -> world -y
    geometry.translate(0, 1, 0); // sit on the ground, top face at y = 1 (scaled by the state's height)
    const outline = shapes.flatMap((s) => s.getPoints()).map((p) => new THREE.Vector3(p.x - VB_W / 2, 1.002, p.y - VB_H / 2));
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length - VB_W / 2;
    const cz = pts.reduce((a, p) => a + p[1], 0) / pts.length - VB_H / 2;
    return { id, geometry, outline, cx, cz };
  });
}

/** Turn a CSS colour (var(), color-mix, oklab ...) into a THREE colour by asking the browser. */
function resolveCss(host: HTMLElement, value: string): THREE.Color {
  const probe = document.createElement("span");
  probe.style.color = value;
  host.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  host.removeChild(probe);
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const cx = cv.getContext("2d", { willReadFrequently: true })!;
  cx.fillStyle = "#000";
  cx.fillStyle = resolved;
  cx.fillRect(0, 0, 1, 1);
  const [r, g, b] = cx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}

type Palette = { brand: THREE.Color; tint: THREE.Color; fl: THREE.Color; glow: THREE.Color };

type LabelKey = StateId | "orlando";
type LabelEls = React.RefObject<Partial<Record<LabelKey, HTMLElement | null>>>;

/** Font sizes in container-width units: n px at the 520 px design width, scaled with the map like the old fontPx(n). */
const cq = (n: number) => `${((n / VB_W) * 100).toFixed(3)}cqw`;

/** The state codes and the Orlando label, as DOM over the canvas. Map3D sets each one's position every frame. */
function MapLabels({ els }: { els: LabelEls }) {
  const base: React.CSSProperties = { fontSize: cq(17), letterSpacing: cq(2), lineHeight: 1, whiteSpace: "nowrap" };
  const at = (k: LabelKey) => (el: HTMLElement | null) => void (els.current[k] = el);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 select-none overflow-hidden">
      {IDS.map((id) => (
        <span key={id} ref={at(id)} className="absolute left-0 top-0 invisible">
          <span className="block -translate-x-1/2 -translate-y-1/2 font-mono text-ink" style={base}>
            {id}
          </span>
        </span>
      ))}
      <span ref={at("orlando")} className="absolute left-0 top-0 invisible">
        <span className="flex items-center font-mono text-ink" style={{ ...base, fontSize: cq(15), letterSpacing: 0, transform: `translate(${cq(9)}, -50%)`, textShadow: "0 0 3px #fff, 0 0 3px #fff, 0 0 3px #fff, 0 0 3px #fff" }}>
          <span style={{ width: cq(29), borderTop: "1px solid currentColor", display: "inline-block" }} />
          <span style={{ marginLeft: cq(6) }}>Orlando showroom</span>
        </span>
      </span>
    </div>
  );
}

function Map3D({ palette, progress, onReady, labelEl }: { palette: Palette; progress: React.RefObject<number>; onReady: () => void; labelEl: (k: LabelKey) => HTMLElement | null }) {
  const states = React.useMemo(() => buildStates(), []);
  const size = useThree((st) => st.size);
  const groups = React.useRef<Record<string, THREE.Group | null>>({});
  const tops = React.useRef<Record<string, THREE.MeshBasicMaterial | null>>({});
  const sides = React.useRef<Record<string, THREE.MeshStandardMaterial | null>>({});
  const lift = React.useRef<Record<string, number>>({ FL: 0, GA: 0, SC: 0, NC: 0 });
  const glow = React.useRef<Record<string, number>>({ FL: 0, GA: 0, SC: 0, NC: 0 });
  const dot = React.useRef<THREE.Group>(null);
  const pin = React.useRef<THREE.Group>(null);
  const ringGround = React.useRef<THREE.MeshBasicMaterial>(null);
  const pulse = React.useRef<THREE.Mesh>(null);
  const shadow = React.useRef<THREE.Group>(null);
  const dotMats = React.useRef<THREE.Material[]>([]);
  const map = useMapState();
  const scale = size.width / VB_W;
  const orlando = React.useMemo(() => {
    const [x, y] = proj(ORLANDO);
    return new THREE.Vector3(x - VB_W / 2, 0, y - VB_H / 2);
  }, []);

  React.useEffect(() => {
    onReady();
    invalidate();
  }, [onReady]);
  React.useEffect(() => {
    invalidate();
  }, [map, palette, size]);

  const sideColor = React.useMemo(() => new THREE.Color(), []);
  const topColor = React.useMemo(() => new THREE.Color(), []);
  const glowColor = React.useMemo(() => new THREE.Color(), []);
  const labelPos = React.useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const camera = state.camera;
    const p = progress.current;
    const k = 1 - Math.pow(0.0005, delta); // frame-rate independent smoothing
    let moving = false;
    IDS.forEach((id, i) => {
      const g = groups.current[id];
      if (!g) return;
      const rise = smooth(seg(p, 0.5 + i * 0.05, 0.65 + i * 0.05));
      const hot = map.hot.includes(id) ? 1 : 0;
      const hit = map.matched === id ? 1 : 0;
      const liftTarget = Math.max(hot, hit) * 0.09;
      lift.current[id] += (liftTarget - lift.current[id]) * k;
      glow.current[id] += (hit - glow.current[id]) * k;
      if (Math.abs(liftTarget - lift.current[id]) > 0.0008 || Math.abs(hit - glow.current[id]) > 0.01) moving = true;
      g.scale.y = Math.max(0.02, H_MAX * rise * (1 + lift.current[id]));
      const base = id === "FL" ? palette.fl : palette.tint;
      glowColor.copy(palette.glow);
      topColor.copy(base).lerp(glowColor, glow.current[id] * 0.8 + hot * 0.14);
      tops.current[id]?.color.copy(topColor);
      sideColor.copy(topColor).multiplyScalar(0.8); // slightly darker sides
      sides.current[id]?.color.copy(sideColor);
      if (sides.current[id]) {
        sides.current[id]!.emissive.copy(palette.brand);
        sides.current[id]!.emissiveIntensity = 0.35 * glow.current[id];
      }
    });
    if (moving) invalidate();

    // Camera: flat top view -> ~45 degrees, orthographic, same frame as the SVG at the start.
    const t = smooth(seg(p, 0.25, 0.5));
    const el = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(89.9, 45, t));
    const R = 700;
    camera.position.set(0, R * Math.sin(el), R * Math.cos(el));
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
    const cam = camera as THREE.OrthographicCamera;
    cam.zoom = scale * (1 + 0.0 * t); // same width as the SVG frame at every angle
    cam.updateProjectionMatrix();

    // Pin: a flat dot (as in the SVG) until .8, then it is replaced by a pin that drops, pulses once and rings the ground.
    const flH = (groups.current.FL?.scale.y ?? 0.02) - 0.02;
    const drop = smooth(seg(p, 0.8, 0.94));
    const swap = smooth(seg(p, 0.8, 0.84));
    if (dot.current) {
      dot.current.position.set(orlando.x, flH + 0.2, orlando.z);
      dotMats.current.forEach((m) => {
        m.opacity = 1 - swap;
      });
    }
    if (pin.current) {
      pin.current.visible = p >= 0.8;
      pin.current.position.set(orlando.x, flH + 7 + 110 * (1 - drop), orlando.z);
      pin.current.scale.setScalar(Math.max(0.001, swap));
    }
    if (ringGround.current) ringGround.current.opacity = 0.85 * smooth(seg(p, 0.86, 1));
    if (pulse.current) {
      const pt = seg(p, 0.92, 1);
      pulse.current.visible = pt > 0 && pt < 1;
      pulse.current.scale.setScalar(1 + pt * 2.6);
      (pulse.current.material as THREE.MeshBasicMaterial).opacity = 0.35 * (1 - pt);
      pulse.current.position.set(orlando.x, flH + 0.6, orlando.z);
    }
    if (shadow.current) {
      const mesh = shadow.current.children[0] as THREE.Mesh | undefined;
      const mat = mesh?.material as THREE.Material | undefined;
      if (mat) mat.opacity = 0.32 * smooth(seg(p, 0.3, 0.55));
    }

    // Labels: the same spots the drei <Html> labels used (top of each state; Orlando on top of Florida), projected to px.
    camera.updateMatrixWorld();
    const place = (k: LabelKey, x: number, z: number, h: number) => {
      const el = labelEl(k);
      if (!el) return;
      labelPos.set(x, 1.02 * h, z).project(camera);
      el.style.transform = `translate3d(${((labelPos.x + 1) / 2) * size.width}px, ${((1 - labelPos.y) / 2) * size.height}px, 0)`;
      el.style.visibility = "visible";
    };
    states.forEach((s) => place(s.id, s.cx + LABEL_NUDGE[s.id][0], s.cz + LABEL_NUDGE[s.id][1], groups.current[s.id]?.scale.y ?? 0.02));
    place("orlando", orlando.x, orlando.z, groups.current.FL?.scale.y ?? 0.02);
  });

  const lineW = Math.max(1, 1.5 * scale);

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[-300, 500, 260]} intensity={1.1} />
      {/* soft ground shadow, fading in as the camera tilts (it would show as a halo in the flat view) */}
      <group ref={shadow}>
        <ContactShadows position={[0, -0.1, 0]} opacity={0.32} scale={760} blur={2.4} far={40} resolution={512} color="#1a1a1a" />
      </group>
      {states.map((s) => (
        <group key={s.id} ref={(g) => void (groups.current[s.id] = g)} scale={[1, 0.02, 1]}>
          <mesh
            geometry={s.geometry}
            onPointerOver={(e) => {
              e.stopPropagation();
              mapStore.setHot([s.id]);
            }}
            onPointerOut={() => mapStore.setHot([])}
          >
            <meshBasicMaterial ref={(m) => void (tops.current[s.id] = m)} attach="material-0" color={s.id === "FL" ? palette.fl : palette.tint} />
            <meshStandardMaterial ref={(m) => void (sides.current[s.id] = m)} attach="material-1" color={palette.tint} roughness={0.95} metalness={0} />
          </mesh>
          <Line points={s.outline} color={palette.brand} lineWidth={lineW} />
        </group>
      ))}
      {/* flat dot, as in the SVG map */}
      <group ref={dot}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[9.5, 32]} />
          <meshBasicMaterial color="#ffffff" transparent ref={(m) => void (m && !dotMats.current.includes(m) && dotMats.current.push(m))} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <circleGeometry args={[7, 32]} />
          <meshBasicMaterial color={palette.brand} transparent ref={(m) => void (m && !dotMats.current.includes(m) && dotMats.current.push(m))} />
        </mesh>
      </group>
      {/* the pin */}
      <group ref={pin} visible={false}>
        <mesh>
          <sphereGeometry args={[7, 32, 24]} />
          <meshStandardMaterial color={palette.brand} roughness={0.4} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[7, 1.1, 8, 40]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      <mesh ref={pulse} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[9, 12, 64]} />
        <meshBasicMaterial color={palette.brand} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[orlando.x, H_MAX + 0.5, orlando.z]}>
        <ringGeometry args={[19, 20.4, 96]} />
        <meshBasicMaterial ref={ringGround} color={palette.brand} transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}

export default function Locations3D({ onReady }: { onReady: () => void }) {
  const { tweaks } = useTweaks();
  const brandHex = tweaks.colors.brand;
  const host = React.useRef<HTMLDivElement>(null);
  const [palette, setPalette] = React.useState<Palette | null>(null);
  const labels = React.useRef<Partial<Record<LabelKey, HTMLElement | null>>>({});
  const labelEl = React.useCallback((k: LabelKey) => labels.current[k] ?? null, []);
  const { scrollYProgress } = useScroll({ target: host, offset: ["start end", "center center"] });
  const smoothP = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.5 });
  const value = React.useRef(0);
  useMotionValueEvent(smoothP, "change", (v) => {
    value.current = v;
    invalidate();
  });

  // The same colours as the SVG: brand-tint fill, brand/15 over the card surface for Florida, brand strokes. Re-read when the theme changes.
  React.useEffect(() => {
    const el = host.current;
    if (!el) return;
    const brand = resolveCss(el, "var(--fd-brand)");
    const tint = resolveCss(el, "var(--color-brand-tint)");
    const surface = resolveCss(el, "var(--color-surface)");
    const fl = brand.clone().multiplyScalar(0.15).add(surface.clone().multiplyScalar(0.85));
    setPalette({ brand, tint, fl, glow: resolveCss(el, "var(--fd-glow)") });
  }, [brandHex]);

  return (
    <div ref={host} className="relative size-full [container-type:inline-size]">
      {palette && (
        <Canvas
          orthographic
          dpr={[1, 1.75]}
          frameloop="demand"
          camera={{ position: [0, 700, 1], zoom: 1, near: 0.1, far: 3000 }}
          gl={{ alpha: true, antialias: true }}
          style={{ background: "transparent" }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.NoToneMapping;
          }}
        >
          <Map3D palette={palette} progress={value} onReady={onReady} labelEl={labelEl} />
        </Canvas>
      )}
      {palette && <MapLabels els={labels} />}
    </div>
  );
}
