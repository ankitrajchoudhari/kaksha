"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { COIN } from "@/config/brand";

const RIM = 96;
const REST_ANGLE = -0.42;
/**
 * Gold that glows faintly on its own. Without it a face turned away from the key light, or a
 * texture the GPU dropped, renders black on some graphics cards.
 */
const GLOW = { emissive: COIN.mark, emissiveIntensity: 0.35 } as const;

/**
 * The face is drawn once and used for both colour and relief. It is drawn again whenever the
 * browser restores a lost WebGL context, which otherwise leaves the face blank.
 */
function useFaceTexture() {
  const invalidate = useThree((state) => state.invalidate);
  const canvas = useThree((state) => state.gl.domElement);
  const maps = useMemo(() => {
    const make = () => Object.assign(document.createElement("canvas"), { width: 512, height: 512 });
    const color = new THREE.CanvasTexture(make());
    color.colorSpace = THREE.SRGBColorSpace;
    return { color, relief: new THREE.CanvasTexture(make()) };
  }, []);

  useEffect(() => {
    const paint = (texture: THREE.CanvasTexture<HTMLCanvasElement>, base: string, raised: string) => {
      const pen = texture.image.getContext("2d");
      if (!pen) return;
      pen.fillStyle = base;
      pen.fillRect(0, 0, 512, 512);
      pen.strokeStyle = pen.fillStyle = raised;
      pen.lineWidth = 16;
      pen.beginPath();
      pen.arc(256, 256, 214, 0, Math.PI * 2);
      pen.stroke();
      pen.font = '700 290px "Anek Devanagari Variable"';
      pen.textAlign = "center";
      pen.fillText("क", 256, 350);
      texture.needsUpdate = true;
    };
    const draw = () => {
      paint(maps.color, COIN.face, COIN.raised);
      paint(maps.relief, "#000", "#fff");
      invalidate();
    };
    draw();
    document.fonts.load('700 290px "Anek Devanagari Variable"', "क").then(draw, () => undefined);
    canvas.addEventListener("webglcontextrestored", draw);
    return () => canvas.removeEventListener("webglcontextrestored", draw);
  }, [maps, invalidate, canvas]);

  useEffect(
    () => () => {
      maps.color.dispose();
      maps.relief.dispose();
    },
    [maps],
  );
  return maps;
}

function Coin({ spins }: { spins: number }) {
  const group = useRef<THREE.Group>(null);
  const { color, relief } = useFaceTexture();
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [spins, invalidate]);

  useFrame((_, delta) => {
    if (!group.current) return;
    const goal = REST_ANGLE + spins * Math.PI * 4;
    const next = THREE.MathUtils.damp(group.current.rotation.y, goal, 2.6, Math.min(delta, 0.05));
    group.current.rotation.y = next;
    if (Math.abs(goal - next) > 0.002) invalidate();
  });

  return (
    <group ref={group} rotation={[0.22, REST_ANGLE, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1, 1, 0.2, RIM, 1, true]} />
        <meshStandardMaterial color={COIN.rim} metalness={0.1} roughness={0.4} {...GLOW} />
      </mesh>
      {Array.from({ length: RIM / 2 }, (_, i) => (i * Math.PI * 4) / RIM).map((angle) => (
        <mesh key={angle} position={[Math.cos(angle) * 1.004, Math.sin(angle) * 1.004, 0]} rotation={[0, 0, angle]}>
          <boxGeometry args={[0.02, 0.045, 0.17]} />
          <meshStandardMaterial color={COIN.edge} {...GLOW} />
        </mesh>
      ))}
      {[0, Math.PI].map((turn) => (
        <group key={turn} rotation={[0, turn, 0]}>
          <mesh position={[0, 0, 0.101]}>
            <circleGeometry args={[1, RIM]} />
            <meshStandardMaterial color="#ffffff" map={color} bumpMap={relief} bumpScale={1.2} metalness={0.05} roughness={0.45} {...GLOW} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Each time `spins` goes up, the coin turns over twice and settles. It only draws while it moves. */
export default function CoinScene({ spins }: { spins: number }) {
  return (
    <Canvas frameloop="demand" dpr={[1, 2]} camera={{ fov: 30, position: [0, 0, 4.4] }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.9} />
      <hemisphereLight args={["#ffffff", COIN.rim, 2.2]} />
      <directionalLight position={[2.5, 3, 4]} intensity={2.4} />
      {/* A second, softer light from behind-left, so the back face is lit while it turns. */}
      <directionalLight position={[-3, 1, -4]} intensity={1.2} />
      <Coin spins={spins} />
    </Canvas>
  );
}
