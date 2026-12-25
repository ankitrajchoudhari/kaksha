"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { istTime } from "@/domain/time";
import { useVisible } from "./use-visible";

export interface BoardMessage {
  heading: string;
  title: string;
  when: string;
}

const COLOR = {
  wall: "#eef6f3",
  dado: "#4d8a78",
  floor: "#d9c7a8",
  wood: "#c08a4e",
  woodDark: "#8a5a2c",
  board: "#17513f",
  navy: "#263a66",
  steel: "#8c99a8",
  marigold: "#f5b429",
  ribbon: "#c0253d",
  paper: "#fbfcfa",
};

const ROOM = { width: 9, depth: 8, height: 4.6 };
const FRONT_ROW = { x: -2.35, z: -0.4 };
const BENCHES = Array.from({ length: 6 }, (_, i) => ({
  x: FRONT_ROW.x + (i % 2) * 3.6 + 0.5,
  z: FRONT_ROW.z + Math.floor(i / 2) * 1.75,
}));
const BAG_COLORS = [COLOR.ribbon, COLOR.navy, COLOR.marigold, COLOR.board];

interface BlockProps {
  size: [number, number, number];
  position: [number, number, number];
  color: string;
  rotation?: [number, number, number];
  round?: number;
}

function Block({ size, position, color, rotation, round = 0.04 }: BlockProps) {
  const [w, h, d] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, 2, Math.min(round, w / 2, h / 2, d / 2)), [w, h, d, round]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={position} rotation={rotation} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  );
}

function wrap(pen: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const last = lines.at(-1);
    if (last && pen.measureText(`${last} ${word}`).width <= maxWidth) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** Writes the next class on the board, once the web font is ready. */
function useBoardTexture({ heading, title, when }: BoardMessage) {
  const invalidate = useThree((state) => state.invalidate);
  const { canvas, texture } = useMemo(() => {
    const surface = Object.assign(document.createElement("canvas"), { width: 1280, height: 560 });
    const map = new THREE.CanvasTexture(surface);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return { canvas: surface, texture: map };
  }, []);

  useEffect(() => {
    let current = true;
    const family = '"Anek Latin Variable"';
    const draw = () => {
      const pen = canvas.getContext("2d");
      if (!current || !pen) return;
      pen.fillStyle = COLOR.board;
      pen.fillRect(0, 0, canvas.width, canvas.height);
      // Yesterday's lesson, not quite wiped off.
      pen.strokeStyle = "rgba(238,245,240,0.05)";
      pen.lineWidth = 46;
      for (let i = 0; i < 5; i += 1) {
        pen.beginPath();
        pen.ellipse(260 + i * 210, 290, 190, 120 + (i % 3) * 40, 0.4, 0, Math.PI * 1.3);
        pen.stroke();
      }
      pen.fillStyle = "#f7cf6d";
      pen.font = `600 50px ${family}`;
      pen.fillText(heading, 80, 112);
      pen.fillStyle = "#eef5f0";
      pen.font = `700 104px ${family}`;
      wrap(pen, title, 1120).slice(0, 3).forEach((line, index) => pen.fillText(line, 76, 232 + index * 104));
      pen.font = `500 52px ${family}`;
      pen.fillText(when, 80, 512);
      texture.needsUpdate = true;
      invalidate();
    };
    draw();
    document.fonts.load(`700 104px ${family}`).then(draw, () => undefined);
    return () => {
      current = false;
    };
  }, [canvas, texture, heading, title, when, invalidate]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Board({ message }: { message: BoardMessage }) {
  const texture = useBoardTexture(message);
  return (
    <group position={[-0.55, 2.55, -ROOM.depth / 2 + 0.2]}>
      <Block size={[5.7, 2.6, 0.12]} position={[0, 0, 0]} color={COLOR.woodDark} />
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[5.45, 2.385]} />
        <meshStandardMaterial map={texture} roughness={0.95} />
      </mesh>
      <Block size={[5.7, 0.07, 0.26]} position={[0, -1.33, 0.16]} color={COLOR.wood} />
      {[-1.9, -1.55, 1.6].map((x, i) => (
        <Block key={x} size={[0.26, 0.05, 0.05]} position={[x, -1.27, 0.2]} color={i === 1 ? COLOR.marigold : COLOR.paper} />
      ))}
      <Block size={[0.42, 0.13, 0.17]} position={[2.2, -1.23, 0.2]} color={COLOR.navy} />
    </group>
  );
}

/** Shows the real time in India. */
function WallClock() {
  const hour = useRef<THREE.Group>(null);
  const minute = useRef<THREE.Group>(null);
  useEffect(() => {
    const set = () => {
      const [h = 0, m = 0] = istTime(new Date().toISOString()).split(":").map(Number);
      if (hour.current) hour.current.rotation.z = -((h % 12) + m / 60) * (Math.PI / 6);
      if (minute.current) minute.current.rotation.z = -m * (Math.PI / 30);
    };
    set();
    const timer = setInterval(set, 15_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <group position={[3.4, 3.5, -ROOM.depth / 2 + 0.2]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.12, 40]} />
        <meshStandardMaterial color={COLOR.navy} />
      </mesh>
      <mesh position={[0, 0, 0.065]}>
        <circleGeometry args={[0.43, 40]} />
        <meshStandardMaterial color={COLOR.paper} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6).map((angle) => (
        <mesh key={angle} position={[Math.sin(angle) * 0.36, Math.cos(angle) * 0.36, 0.07]}>
          <circleGeometry args={[0.022, 10]} />
          <meshBasicMaterial color={COLOR.navy} />
        </mesh>
      ))}
      <group ref={hour} position={[0, 0, 0.085]}>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.05, 0.24, 0.02]} />
          <meshBasicMaterial color={COLOR.navy} />
        </mesh>
      </group>
      <group ref={minute} position={[0, 0, 0.1]}>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.032, 0.34, 0.02]} />
          <meshBasicMaterial color={COLOR.ribbon} />
        </mesh>
      </group>
    </group>
  );
}

function CeilingFan({ still }: { still: boolean }) {
  const blades = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (blades.current && !still) blades.current.rotation.y -= Math.min(delta, 0.05) * 2.4;
  });
  return (
    <group position={[0.6, 4.35, 0.7]}>
      <Block size={[0.06, 0.8, 0.06]} position={[0, 0.4, 0]} color={COLOR.steel} />
      <mesh castShadow>
        <cylinderGeometry args={[0.2, 0.24, 0.18, 24]} />
        <meshStandardMaterial color={COLOR.woodDark} />
      </mesh>
      <group ref={blades}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <Block size={[1.25, 0.03, 0.24]} position={[0.8, 0, 0]} rotation={[0.14, 0, 0]} color={COLOR.woodDark} />
          </group>
        ))}
      </group>
    </group>
  );
}

function Bench({ x, z, index }: { x: number; z: number; index: number }) {
  const bag = BAG_COLORS[index % BAG_COLORS.length]!;
  return (
    <group position={[x, 0, z]}>
      <Block size={[2.5, 0.1, 0.62]} position={[0, 0.86, 0]} color={COLOR.wood} />
      <Block size={[2.5, 0.09, 0.42]} position={[0, 0.48, 0.72]} color={COLOR.wood} />
      {[-1.12, 1.12].map((side) => (
        <group key={side}>
          <Block size={[0.09, 0.84, 0.5]} position={[side, 0.42, 0]} color={COLOR.woodDark} />
          <Block size={[0.09, 0.46, 0.34]} position={[side, 0.23, 0.72]} color={COLOR.woodDark} />
        </group>
      ))}
      <Block size={[0.5, 0.05, 0.36]} position={[-0.6, 0.94, 0.02]} rotation={[0, 0.16, 0]} color={COLOR.paper} />
      {index % 2 === 0 && <Block size={[0.48, 0.05, 0.34]} position={[0.55, 0.94, 0]} rotation={[0, -0.2, 0]} color={COLOR.navy} />}
      {index % 3 !== 1 && <Block size={[0.5, 0.52, 0.26]} position={[index % 2 ? -0.7 : 0.7, 0.79, 0.74]} round={0.11} color={bag} />}
    </group>
  );
}

function TeachersDesk() {
  return (
    <group position={[2.9, 0, -2.55]}>
      <Block size={[1.9, 0.1, 0.9]} position={[0, 1.02, 0]} color={COLOR.woodDark} />
      <Block size={[1.7, 0.94, 0.07]} position={[0, 0.5, 0.34]} color={COLOR.wood} />
      <Block size={[0.07, 0.94, 0.7]} position={[-0.84, 0.5, 0]} color={COLOR.wood} />
      <Block size={[0.07, 0.94, 0.7]} position={[0.84, 0.5, 0]} color={COLOR.wood} />
      <Block size={[0.62, 0.1, 0.42]} position={[-0.45, 1.13, 0]} color={COLOR.ribbon} />
      <Block size={[0.58, 0.1, 0.4]} position={[-0.43, 1.23, 0]} rotation={[0, 0.15, 0]} color={COLOR.marigold} />
      <Block size={[0.5, 0.09, 0.36]} position={[-0.46, 1.33, 0]} rotation={[0, -0.1, 0]} color={COLOR.board} />
      {/* The brass bell */}
      <group position={[0.5, 1.07, 0.08]}>
        <mesh position={[0, 0.13, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.2, 0.26, 24]} />
          <meshStandardMaterial color={COLOR.marigold} metalness={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.38, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.045, 0.26, 12]} />
          <meshStandardMaterial color={COLOR.woodDark} />
        </mesh>
      </group>
    </group>
  );
}

function Shell() {
  const { width, depth, height } = ROOM;
  const dado = 1.25;
  return (
    <group>
      <Block size={[width + 0.4, 0.3, depth + 0.4]} position={[0, -0.15, 0]} color={COLOR.floor} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Block key={i} size={[width, 0.012, 0.025]} position={[0, 0.004, -2.6 + i * 1.45]} color="#c2ad8a" />
      ))}
      {/* Two-tone paint, the way every school does it */}
      <Block size={[width, dado, 0.2]} position={[0, dado / 2, -depth / 2]} color={COLOR.dado} />
      <Block size={[width, height - dado, 0.2]} position={[0, dado + (height - dado) / 2, -depth / 2]} color={COLOR.wall} />
      <Block size={[0.2, dado, depth]} position={[-width / 2, dado / 2, 0]} color={COLOR.dado} />
      <Block size={[0.2, height - dado, depth]} position={[-width / 2, dado + (height - dado) / 2, 0]} color={COLOR.wall} />
      {[-1.5, 1.6].map((z) => (
        <group key={z} position={[-width / 2 + 0.11, 2.75, z]} rotation={[0, Math.PI / 2, 0]}>
          <Block size={[2.1, 1.9, 0.08]} position={[0, 0, 0]} color={COLOR.paper} />
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[1.85, 1.65]} />
            <meshBasicMaterial color="#bfe0ee" />
          </mesh>
          <Block size={[0.07, 1.7, 0.06]} position={[0, 0, 0.06]} color={COLOR.paper} />
          {[-0.6, -0.3, 0, 0.3, 0.6].map((y) => (
            <Block key={y} size={[1.9, 0.03, 0.03]} position={[0, y, 0.1]} color={COLOR.steel} />
          ))}
        </group>
      ))}
    </group>
  );
}

const VIEW = { angle: 0.6, height: 7, distance: 20.6, target: new THREE.Vector3(-0.1, 1.5, -0.1) };
const SWING = 0.32;

/** Drag to look around. The camera eases back when you let go. */
function CameraRig({ drag, still }: { drag: RefObject<number>; still: boolean }) {
  const angle = useRef(VIEW.angle);
  const { camera, size } = useThree();
  useFrame((_, delta) => {
    const goal = VIEW.angle - drag.current * SWING;
    angle.current = still ? goal : THREE.MathUtils.damp(angle.current, goal, 5, Math.min(delta, 0.05));
    // Step back on tall screens so the whole room still fits.
    const distance = VIEW.distance * Math.max(1, 1.3 / (size.width / size.height));
    camera.position.set(Math.sin(angle.current) * distance, VIEW.height, Math.cos(angle.current) * distance);
    camera.lookAt(VIEW.target);
  });
  return null;
}

export default function ClassroomScene({ message, still }: { message: BoardMessage; still: boolean }) {
  const holder = useRef<HTMLDivElement>(null);
  const visible = useVisible(holder);
  const drag = useRef(0);
  const start = useRef<number | null>(null);
  const redraw = useRef<() => void>(() => undefined);

  const release = () => {
    start.current = null;
    drag.current = 0;
    redraw.current();
  };

  return (
    <div
      ref={holder}
      className="size-full cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={(event) => {
        start.current = event.clientX;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (start.current === null) return;
        const width = event.currentTarget.clientWidth || 1;
        drag.current = THREE.MathUtils.clamp(((event.clientX - start.current) / width) * 2.4, -1, 1.6);
        redraw.current();
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        frameloop={!visible ? "never" : still ? "demand" : "always"}
        camera={{ fov: 28, near: 1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        onCreated={({ invalidate }) => {
          redraw.current = () => invalidate();
        }}
      >
        <CameraRig drag={drag} still={still} />
        <hemisphereLight args={["#ffffff", "#d5dcd8", 2]} />
        <directionalLight
          position={[6.5, 10, 7]}
          intensity={2.1}
          color="#fff3da"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={9}
          shadow-camera-bottom={-9}
          shadow-bias={-0.0006}
          shadow-normalBias={0.03}
        />
        <Shell />
        <Board message={message} />
        <WallClock />
        <CeilingFan still={still} />
        <TeachersDesk />
        {BENCHES.map((bench, index) => (
          <Bench key={index} {...bench} index={index} />
        ))}
      </Canvas>
    </div>
  );
}
