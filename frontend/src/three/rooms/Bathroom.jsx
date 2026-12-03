import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Surface } from '../surfaces'

// ── Room: 15 wide (x: -7.5 to +7.5) × 7 deep (z: -4.5 to +2.5) × 4 tall ──
// Partition 1 at x = -2.5  (Basin | Toilet)
// Partition 2 at x = +2.5  (Toilet | Bathing)
// Zone x centres: Basin = -5, Toilet = 0, Bathing = +5

function BasinFurniture() {
  const tileWhite = <meshStandardMaterial color="#f0ede8" roughness={0.3} />
  const chrome    = <meshStandardMaterial color="#c0c0c0" roughness={0.1} metalness={0.8} />
  const dark      = <meshStandardMaterial color="#3a3028" roughness={0.5} />
  const mirror    = <meshStandardMaterial color="#c8d8d8" roughness={0.05} metalness={0.4} />

  return (
    <group>
      <mesh position={[-5, 0.45, -3.5]} castShadow>
        <boxGeometry args={[3.5, 0.9, 0.65]} />{dark}
      </mesh>
      <mesh position={[-5, 0.95, -3.4]}>
        <boxGeometry args={[3.5, 0.06, 0.85]} />{tileWhite}
      </mesh>
      <mesh position={[-5, 0.99, -3.4]}>
        <boxGeometry args={[0.65, 0.09, 0.5]} />
        <meshStandardMaterial color="#e8e4de" roughness={0.2} />
      </mesh>
      <mesh position={[-5, 1.2, -3.7]}>
        <boxGeometry args={[0.04, 0.4, 0.04]} />{chrome}
      </mesh>
      <mesh position={[-5, 2.1, -4.47]}>
        <boxGeometry args={[2.0, 1.1, 0.04]} />{mirror}
      </mesh>
      <mesh position={[-5, 2.1, -4.45]}>
        <boxGeometry args={[2.1, 1.2, 0.03]} />{chrome}
      </mesh>
    </group>
  )
}

function ToiletFurniture() {
  const tileWhite = <meshStandardMaterial color="#f0ede8" roughness={0.3} />
  const chrome    = <meshStandardMaterial color="#c0c0c0" roughness={0.1} metalness={0.8} />

  return (
    <group>
      <mesh position={[0, 0.3, -3.5]} castShadow>
        <boxGeometry args={[0.5, 0.6, 0.75]} />{tileWhite}
      </mesh>
      <mesh position={[0, 0.85, -4.1]}>
        <boxGeometry args={[0.45, 0.45, 0.2]} />{tileWhite}
      </mesh>
      <mesh position={[0, 0.63, -3.5]}>
        <boxGeometry args={[0.46, 0.04, 0.72]} />
        <meshStandardMaterial color="#f5f2ee" roughness={0.3} />
      </mesh>
      <mesh position={[1.5, 1.0, -2.5]}>
        <boxGeometry args={[0.08, 0.08, 0.3]} />{chrome}
      </mesh>
    </group>
  )
}

function BathFurniture() {
  const chrome = <meshStandardMaterial color="#c0c0c0" roughness={0.1} metalness={0.8} />

  return (
    <group>
      <mesh position={[5, 2.0, -4.1]}>
        <boxGeometry args={[0.05, 2.0, 0.05]} />{chrome}
      </mesh>
      <mesh position={[5, 2.8, -3.85]}>
        <boxGeometry args={[0.35, 0.06, 0.45]} />{chrome}
      </mesh>
      <mesh position={[3.8, 1.3, -4.42]}>
        <boxGeometry args={[0.08, 0.3, 0.08]} />{chrome}
      </mesh>
      <mesh position={[5, 0.01, -3.0]}>
        <boxGeometry args={[0.2, 0.02, 0.2]} />
        <meshStandardMaterial color="#888" roughness={0.3} metalness={0.6} />
      </mesh>
    </group>
  )
}

export default function Bathroom({ applied = {} }) {
  const wallMat = <meshStandardMaterial color="#e8e0d8" roughness={0.6} />

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[-5, 8, 4]} intensity={1.0} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[0, 6, 4]} intensity={0.45} />
      <directionalLight position={[5, 8, 4]} intensity={0.8} />
      <pointLight position={[-5, 3.5, -3.5]} intensity={0.4} color="#fff5e0" />
      <pointLight position={[5, 3.5, -3.5]} intensity={0.4} color="#fff5e0" />

      {/* Ceiling */}
      <mesh position={[0, 4, -1]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[15, 7]} />
        <meshStandardMaterial color="#f9f7f4" roughness={1} />
      </mesh>

      {/* Base floor (shows in basin area and any uncovered zone) */}
      <mesh position={[0, 0, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[15, 7]} />
        <meshStandardMaterial color="#c8c0b8" roughness={0.6} />
      </mesh>

      {/* Internal partition walls */}
      <mesh position={[-2.5, 2, -2]}>{/*  Basin | Toilet  */}
        <boxGeometry args={[0.12, 4, 5]} />{wallMat}
      </mesh>
      <mesh position={[2.5, 2, -2]}>{/*  Toilet | Bathing  */}
        <boxGeometry args={[0.12, 4, 5]} />{wallMat}
      </mesh>

      {/* ── Zone 1: Wash Basin Area ────────────────────────────── */}

      {/* Back wall  (z = -4.5, x centre = -5, width 5) */}
      <Surface url={applied.basinBackWall?.url}
        rotation={[0, 0, 0]} position={[-5, 2, -4.5]}
        args={[5, 4]} repeatX={3} repeatY={2} plainColor="#f0ebe3" />

      {/* Left outer wall  (x = -7.5, full depth 7, z centre = -1) */}
      <Surface url={applied.basinLeftWall?.url}
        rotation={[0, Math.PI / 2, 0]} position={[-7.5, 2, -1]}
        args={[7, 4]} repeatX={4} repeatY={2} plainColor="#ede7da" />

      {/* Right wall — basin face of partition 1  (x = -2.57, partition depth 5, z centre = -2) */}
      <Surface url={applied.basinRightWall?.url}
        rotation={[0, -Math.PI / 2, 0]} position={[-2.57, 2, -2]}
        args={[5, 4]} repeatX={3} repeatY={2} plainColor="#ede7da" />

      {/* Countertop  (above vanity counter) */}
      <Surface url={applied.basinCountertop?.url}
        rotation={[-Math.PI / 2, 0, 0]} position={[-5, 0.985, -3.4]}
        args={[3.5, 0.85]} repeatX={3} repeatY={1} plainColor="#d4c8b8" />

      {/* ── Zone 2: Toilet Area ────────────────────────────────── */}

      {/* Back wall  (z = -4.5, x centre = 0, width 5) */}
      <Surface url={applied.toiletBackWall?.url}
        rotation={[0, 0, 0]} position={[0, 2, -4.5]}
        args={[5, 4]} repeatX={3} repeatY={2} plainColor="#f0ebe3" />

      {/* Left wall — toilet face of partition 1  (x = -2.43) */}
      <Surface url={applied.toiletLeftWall?.url}
        rotation={[0, Math.PI / 2, 0]} position={[-2.43, 2, -2]}
        args={[5, 4]} repeatX={3} repeatY={2} plainColor="#ede7da" />

      {/* Right wall — toilet face of partition 2  (x = +2.43) */}
      <Surface url={applied.toiletRightWall?.url}
        rotation={[0, -Math.PI / 2, 0]} position={[2.43, 2, -2]}
        args={[5, 4]} repeatX={3} repeatY={2} plainColor="#ede7da" />

      {/* Floor  (toilet zone: x -2.5→+2.5, z -4.5→+0.5) */}
      <Surface url={applied.toiletFloor?.url}
        rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -2]}
        args={[5, 5]} repeatX={3} repeatY={3} plainColor="#c8c4bc" />

      {/* ── Zone 3: Bathing Area ───────────────────────────────── */}

      {/* Back wall  (z = -4.5, x centre = +5, width 5) */}
      <Surface url={applied.bathBackWall?.url}
        rotation={[0, 0, 0]} position={[5, 2, -4.5]}
        args={[5, 4]} repeatX={3} repeatY={2} plainColor="#f0ebe3" />

      {/* Left wall — bathing face of partition 2  (x = +2.57) */}
      <Surface url={applied.bathLeftWall?.url}
        rotation={[0, Math.PI / 2, 0]} position={[2.57, 2, -2]}
        args={[5, 4]} repeatX={3} repeatY={2} plainColor="#ede7da" />

      {/* Right outer wall  (x = +7.5, full depth 7, z centre = -1) */}
      <Surface url={applied.bathRightWall?.url}
        rotation={[0, -Math.PI / 2, 0]} position={[7.5, 2, -1]}
        args={[7, 4]} repeatX={4} repeatY={2} plainColor="#ede7da" />

      {/* Floor  (bathing zone: x +2.5→+7.5, z -4.5→+0.5) */}
      <Surface url={applied.bathFloor?.url}
        rotation={[-Math.PI / 2, 0, 0]} position={[5, 0.006, -2]}
        args={[5, 5]} repeatX={3} repeatY={3} plainColor="#c8c4bc" />

      {/* Shower feature wall — accent tile panel 0.25 in front of bath back wall */}
      <Surface url={applied.showerWall?.url}
        rotation={[0, 0, 0]} position={[5, 2, -4.25]}
        args={[3.5, 4]} repeatX={2} repeatY={2} plainColor="#e8e4de" />

      <BasinFurniture />
      <ToiletFurniture />
      <BathFurniture />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.2} scale={18} blur={2} far={5} />
      <OrbitControls makeDefault target={[0, 1.5, -1.5]} minDistance={5} maxDistance={22} maxPolarAngle={Math.PI / 2} enablePan={false} />
    </>
  )
}
