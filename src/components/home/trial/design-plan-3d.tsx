"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, invalidate, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useMotionValueEvent, type MotionValue } from "motion/react";

/*
  The Design phase floor plan in 3D. Loaded only through next/dynamic from design-plan.tsx.
  Same rooms, proportions and label spots as DesignVisual in variants/highlight-visuals.tsx (380 x 220 units).
  Story (progress 0-1, played when the card becomes the active slide, reversible):
    0-.30  flat top view (as the SVG), then the camera tilts ~40 degrees from vertical
    .30-.80 walls rise room by room (stagger ~120 ms of the 3.2 s story)
    .80-.95 chairs fade in
  Hover a room: it lifts slightly and its label highlights. No orbit, no zoom.
*/

const VB_W = 380;
const VB_H = 220;
const ROOMS = [
  { x: 10, y: 10, w: 120, h: 90, t: "Op 1", op: true },
  { x: 130, y: 10, w: 120, h: 90, t: "Op 2", op: true },
  { x: 250, y: 10, w: 120, h: 90, t: "Op 3", op: true },
  { x: 10, y: 100, w: 150, h: 110, t: "Reception" },
  { x: 160, y: 100, w: 110, h: 110, t: "Sterilization" },
  { x: 270, y: 100, w: 100, h: 110, t: "Lab" },
] as const;
const WALL_H = 14;
const WALL_T = 1.6;
const CHAIRS = [70, 190, 310];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const wx = (x: number) => x - VB_W / 2;
const wz = (y: number) => y - VB_H / 2;

/** A room's wall ring: outer rectangle with an inner hole, extruded 1 unit (scaled to the wall height later). */
function wallGeometry(r: (typeof ROOMS)[number]) {
  const shape = new THREE.Shape();
  shape.moveTo(r.x, r.y);
  shape.lineTo(r.x + r.w, r.y);
  shape.lineTo(r.x + r.w, r.y + r.h);
  shape.lineTo(r.x, r.y + r.h);
  shape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(r.x + WALL_T, r.y + WALL_T);
  hole.lineTo(r.x + WALL_T, r.y + r.h - WALL_T);
  hole.lineTo(r.x + r.w - WALL_T, r.y + r.h - WALL_T);
  hole.lineTo(r.x + r.w - WALL_T, r.y + WALL_T);
  hole.closePath();
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
  g.translate(-VB_W / 2, -VB_H / 2, 0);
  g.rotateX(Math.PI / 2);
  g.translate(0, 1, 0);
  return g;
}

function gridGeometry() {
  const pts: number[] = [];
  for (let x = 0; x <= VB_W; x += 10) pts.push(wx(x), 0.05, wz(0), wx(x), 0.05, wz(VB_H));
  for (let y = 0; y <= VB_H; y += 10) pts.push(wx(0), 0.05, wz(y), wx(VB_W), 0.05, wz(y));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

function cssColor(host: HTMLElement, value: string): THREE.Color {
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

type Palette = { glow: THREE.Color; brand: THREE.Color };

/** Room labels as DOM over the canvas (drei <Html> made a React root per label and unmounted it inside React's commit,
    which logged "synchronously unmount a root" in dev). Plan positions and styles them every frame. */
const cq = (n: number) => `${((n / VB_W) * 100).toFixed(3)}cqw`;
function PlanLabels({ at }: { at: (i: number) => (el: HTMLElement | null) => void }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 select-none overflow-hidden">
      {ROOMS.map((r, i) => (
        <span key={r.t} ref={at(i)} className="invisible absolute left-0 top-0">
          <span className="block font-sans font-semibold" style={{ fontSize: cq(11), lineHeight: 1, whiteSpace: "nowrap", transform: "translate(0, -85%)", color: "#fff", opacity: 0.75, transition: "opacity 160ms ease" }}>
            {r.t}
          </span>
        </span>
      ))}
    </div>
  );
}

function Plan({ palette, progress, onReady, labelEl }: { palette: Palette; progress: React.RefObject<number>; onReady: () => void; labelEl: (i: number) => HTMLElement | null }) {
  const size = useThree((s) => s.size);
  const walls = React.useMemo(() => ROOMS.map(wallGeometry), []);
  const grid = React.useMemo(() => gridGeometry(), []);
  const groups = React.useRef<(THREE.Group | null)[]>([]);
  const lift = React.useRef<number[]>(ROOMS.map(() => 0));
  const chairMats = React.useRef<THREE.MeshStandardMaterial[]>([]);
  const plate = React.useRef<THREE.MeshBasicMaterial>(null);
  const [hot, setHot] = React.useState<number | null>(null);
  const scale = size.width / VB_W;
  const labelPos = React.useMemo(() => new THREE.Vector3(), []);

  React.useEffect(() => {
    onReady();
    invalidate();
  }, [onReady]);
  React.useEffect(() => {
    invalidate();
  }, [hot, palette, size]);

  useFrame((state, delta) => {
    const p = progress.current;
    const k = 1 - Math.pow(0.0005, delta);
    let moving = false;
    ROOMS.forEach((_, i) => {
      const g = groups.current[i];
      if (!g) return;
      // Rooms rise one after another; the 0.04 step is about 120 ms of the 3.2 s story.
      const rise = smooth(seg(p, 0.3 + i * 0.04, 0.55 + i * 0.04));
      const target = hot === i ? 2.4 : 0;
      lift.current[i] += (target - lift.current[i]) * k;
      if (Math.abs(target - lift.current[i]) > 0.01) moving = true;
      const wall = g.children[0] as THREE.Mesh;
      wall.scale.y = Math.max(0.02, WALL_H * rise);
      g.position.y = lift.current[i];
    });
    if (moving) invalidate();
    // Camera: flat top view, then ~40 degrees away from vertical (elevation 50 degrees).
    const cam = state.camera as THREE.OrthographicCamera;
    const el = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(89.9, 50, smooth(seg(p, 0.02, 0.3))));
    cam.position.set(0, 600 * Math.sin(el), 600 * Math.cos(el));
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, 0);
    cam.zoom = scale;
    cam.updateProjectionMatrix();
    if (plate.current) plate.current.opacity = 0.07 * smooth(seg(p, 0.05, 0.3));
    const chair = smooth(seg(p, 0.8, 0.95));
    chairMats.current.forEach((m) => {
      m.opacity = chair;
    });

    // Room labels: same spot as the old <Html> (top-left corner of each room, lifted with it), projected to px.
    cam.updateMatrixWorld();
    const glowCss = "#" + palette.glow.getHexString();
    ROOMS.forEach((r, i) => {
      const el = labelEl(i);
      if (!el) return;
      labelPos.set(wx(r.x + 10), 0.3 + (groups.current[i]?.position.y ?? 0), wz(r.y + 20)).project(cam);
      el.style.transform = `translate3d(${((labelPos.x + 1) / 2) * size.width}px, ${((1 - labelPos.y) / 2) * size.height}px, 0)`;
      el.style.visibility = "visible";
      const txt = el.firstElementChild as HTMLElement | null;
      if (txt) {
        txt.style.opacity = hot === i ? "1" : "0.75";
        txt.style.textShadow = hot === i ? `0 0 ${cq(6)} ${glowCss}` : "none";
      }
    });
  });

  return (
    <>
      <ambientLight intensity={1.15} />
      <directionalLight position={[-160, 320, 200]} intensity={1.1} />
      {/* the light plate with a faint grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <planeGeometry args={[VB_W, VB_H]} />
        <meshBasicMaterial ref={plate} color="#ffffff" transparent opacity={0} depthWrite={false} />
      </mesh>
      <lineSegments geometry={grid}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.1} />
      </lineSegments>
      {ROOMS.map((r, i) => (
        <group key={r.t} ref={(g) => void (groups.current[i] = g)}>
          <mesh geometry={walls[i]} scale={[1, 0.02, 1]}>
            <meshBasicMaterial attach="material-0" color={palette.glow} />
            <meshStandardMaterial attach="material-1" color={palette.glow} roughness={0.7} />
          </mesh>
          {/* floor of the room (6% glow, as the SVG) and the hover target */}
          <mesh
            position={[wx(r.x + r.w / 2), 0.15, wz(r.y + r.h / 2)]}
            rotation={[-Math.PI / 2, 0, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHot(i);
            }}
            onPointerOut={() => setHot((h) => (h === i ? null : h))}
          >
            <planeGeometry args={[r.w - WALL_T * 2, r.h - WALL_T * 2]} />
            <meshBasicMaterial color={palette.glow} transparent opacity={hot === i ? 0.16 : 0.06} depthWrite={false} />
          </mesh>
        </group>
      ))}
      {CHAIRS.map((cx) => (
        <group key={cx} position={[wx(cx), 0.3, wz(65)]}>
          <RoundedBox args={[18, 8, 34]} radius={5} smoothness={4} position={[0, 4, 0]}>
            <meshStandardMaterial ref={(m) => void (m && !chairMats.current.includes(m) && chairMats.current.push(m))} color="#ffffff" transparent opacity={0} roughness={0.6} />
          </RoundedBox>
          <mesh position={[0, 5, -21]}>
            <sphereGeometry args={[6, 24, 16]} />
            <meshStandardMaterial ref={(m) => void (m && !chairMats.current.includes(m) && chairMats.current.push(m))} color={palette.glow} transparent opacity={0} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </>
  );
}

export default function Plan3D({ progress, onReady }: { progress: MotionValue<number>; onReady: () => void }) {
  const host = React.useRef<HTMLDivElement>(null);
  const [palette, setPalette] = React.useState<Palette | null>(null);
  const value = React.useRef(0);
  const labels = React.useRef<(HTMLElement | null)[]>([]);
  const labelEl = React.useCallback((i: number) => labels.current[i] ?? null, []);
  const at = React.useCallback((i: number) => (el: HTMLElement | null) => void (labels.current[i] = el), []);
  useMotionValueEvent(progress, "change", (v) => {
    value.current = v;
    invalidate();
  });
  // Theme colours: the SVG's glow outlines; the chair blocks follow the glow accent too. Re-read when the theme changes.
  React.useEffect(() => {
    const el = host.current;
    if (!el) return;
    const read = () => setPalette({ glow: cssColor(el, "var(--fd-glow)"), brand: cssColor(el, "var(--fd-brand)") });
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
    return () => mo.disconnect();
  }, []);
  return (
    <div ref={host} className="relative size-full [container-type:inline-size]">
      {palette && (
        <Canvas
          orthographic
          dpr={[1, 1.75]}
          frameloop="demand"
          camera={{ position: [0, 600, 1], zoom: 1, near: 0.1, far: 3000 }}
          gl={{ alpha: true, antialias: true }}
          style={{ background: "transparent" }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.NoToneMapping;
          }}
        >
          <Plan palette={palette} progress={value} onReady={onReady} labelEl={labelEl} />
        </Canvas>
      )}
      {palette && <PlanLabels at={at} />}
    </div>
  );
}
