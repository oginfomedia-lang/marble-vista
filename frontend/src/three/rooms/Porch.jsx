import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Surface } from '../surfaces'

const STEP_W = 6.0
const RISE = 0.2
const RUN  = 0.6
const NUM_STEPS = 3

function PorchFurniture() {
  const wood   = <meshStandardMaterial color="#6b4c33" roughness={0.7} />
  const stone  = <meshStandardMaterial color="#a09080" roughness={0.6} />
  const metal  = <meshStandardMaterial color="#c0c0c0" roughness={0.2} metalness={0.7} />
  const glass  = <meshStandardMaterial color="#aacccc" roughness={0.05} metalness={0.1} transparent opacity={0.35} />
  const door   = <meshStandardMaterial color="#4a3020" roughness={0.7} />
  const soil   = <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
  const green  = <meshStandardMaterial color="#3d7a3d" roughness={0.9} />

  return (
    <group>
      {/* Step structural blocks */}
      {Array.from({ length: NUM_STEPS }).map((_, i) => (
        <mesh key={i} position={[0, (i + 1) * RISE / 2, 0.5 + (NUM_STEPS - 1 - i) * RUN + RUN / 2]}>
          <boxGeometry args={[STEP_W, (i + 1) * RISE, RUN]} />
          {stone}
        </mesh>
      ))}

      {/* Porch ceiling soffit */}
      <mesh position={[0, 3.6, -1.5]}>
        <boxGeometry args={[8.0, 0.18, 5.0]} />
        <meshStandardMaterial color="#f5f0e8" roughness={0.9} />
      </mesh>

      {/* Left pillar — front-left corner of porch landing */}
      <mesh position={[-2.75, 1.8, 0.3]} castShadow>
        <boxGeometry args={[0.5, 3.6, 0.5]} />{stone}
      </mesh>
      {/* Right pillar — front-right corner of porch landing */}
      <mesh position={[2.75, 1.8, 0.3]} castShadow>
        <boxGeometry args={[0.5, 3.6, 0.5]} />{stone}
      </mesh>

      {/* Arch beam connecting pillars */}
      <mesh position={[0, 3.6, 0.3]}>
        <boxGeometry args={[5.5, 0.4, 0.5]} />{stone}
      </mesh>

      {/* Main door — right side of back wall (near right pillar) */}
      <mesh position={[2.5, 1.3, -4.42]} castShadow>
        <boxGeometry args={[1.2, 2.6, 0.08]} />{door}
      </mesh>
      {/* Door frame */}
      <mesh position={[2.5, 1.3, -4.4]}>
        <boxGeometry args={[1.4, 2.8, 0.06]} />
        <meshStandardMaterial color="#8b6a4a" roughness={0.6} />
      </mesh>
      {/* Door handle — vertical bar on left side of door */}
      <mesh position={[2.08, 1.15, -4.37]}>
        <boxGeometry args={[0.05, 0.28, 0.05]} />{metal}
      </mesh>
      <mesh position={[2.08, 1.15, -4.37]}>
        <boxGeometry args={[0.12, 0.05, 0.05]} />{metal}
      </mesh>
      {/* Glass side light — to the left of door, center wall stays open */}
      <mesh position={[1.65, 1.3, -4.41]}>
        <boxGeometry args={[0.4, 2.0, 0.05]} />{glass}
      </mesh>

      {/* Left planter */}
      <mesh position={[-3.2, 0.3, -2.5]}>
        <boxGeometry args={[0.7, 0.6, 0.7]} />{stone}
      </mesh>
      <mesh position={[-3.2, 0.65, -2.5]}>
        <boxGeometry args={[0.65, 0.1, 0.65]} />{soil}
      </mesh>
      <mesh position={[-3.2, 0.85, -2.5]}>
        <boxGeometry args={[0.5, 0.4, 0.5]} />{green}
      </mesh>
      {/* Right planter */}
      <mesh position={[3.2, 0.3, -2.5]}>
        <boxGeometry args={[0.7, 0.6, 0.7]} />{stone}
      </mesh>
      <mesh position={[3.2, 0.65, -2.5]}>
        <boxGeometry args={[0.65, 0.1, 0.65]} />{soil}
      </mesh>
      <mesh position={[3.2, 0.85, -2.5]}>
        <boxGeometry args={[0.5, 0.4, 0.5]} />{green}
      </mesh>

      {/* Bench on left */}
      <mesh position={[-3.3, 0.8, -1.8]} castShadow>
        <boxGeometry args={[1.4, 0.08, 0.5]} />{wood}
      </mesh>
      <mesh position={[-3.6, 0.5, -1.8]}>
        <boxGeometry args={[0.08, 0.5, 0.5]} />{wood}
      </mesh>
      <mesh position={[-2.9, 0.5, -1.8]}>
        <boxGeometry args={[0.08, 0.5, 0.5]} />{wood}
      </mesh>

      {/* Ceiling lights — above pillars */}
      <mesh position={[-2.75, 3.5, 0.3]}>
        <boxGeometry args={[0.3, 0.14, 0.3]} />
        <meshStandardMaterial color="#d4b060" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[2.75, 3.5, 0.3]}>
        <boxGeometry args={[0.3, 0.14, 0.3]} />
        <meshStandardMaterial color="#d4b060" roughness={0.3} metalness={0.4} />
      </mesh>

      {/* Street approach ground */}
      <mesh position={[0, 0, 2.8]} receiveShadow>
        <planeGeometry args={[9, 1.2]} />
        <meshStandardMaterial color="#c0b8a8" roughness={0.9} />
      </mesh>
    </group>
  )
}

export default function Porch({ applied = {} }) {
  return (
    <>
      {/* Sky */}
      <color attach="background" args={['#d0e8f0']} />

      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 10, 5]} intensity={1.3} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-3, 5, 3]} intensity={0.4} color="#fffaf0" />

      {/* Back wall */}
      <Surface
        url={applied.entranceWall?.url}
        rotation={[0, 0, 0]} position={[0, 2.25, -4.5]}
        args={[8, 4.5]} repeatX={4} repeatY={2}
        plainColor="#f0ebe3"
      />

      {/* Left side wall (accentWall) */}
      <Surface
        url={applied.accentWall?.url}
        rotation={[0, Math.PI / 2, 0]} position={[-4.0, 2.25, -1.75]}
        args={[5.5, 4.5]} repeatX={4} repeatY={2}
        plainColor="#ede7da"
      />

      {/* Right side wall — plain */}
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[4.0, 2.25, -1.75]} receiveShadow>
        <planeGeometry args={[5.5, 4.5]} />
        <meshStandardMaterial color="#ede7da" roughness={0.5} />
      </mesh>

      {/* Left pillar front face */}
      <Surface
        url={applied.pillar?.url}
        rotation={[0, 0, 0]} position={[-2.75, 1.8, 0.56]}
        args={[0.5, 3.6]} repeatX={1} repeatY={3}
        plainColor="#a09080"
      />
      {/* Right pillar front face */}
      <Surface
        url={applied.pillar?.url}
        rotation={[0, 0, 0]} position={[2.75, 1.8, 0.56]}
        args={[0.5, 3.6]} repeatX={1} repeatY={3}
        plainColor="#a09080"
      />

      {/* Porch floor */}
      <Surface
        url={applied.porchFloor?.url}
        rotation={[-Math.PI / 2, 0, 0]} position={[0, NUM_STEPS * RISE + 0.005, -1.75]}
        args={[8, 5.0]} repeatX={4} repeatY={3}
        plainColor="#c8b89a"
      />

      {/* Step treads */}
      {Array.from({ length: NUM_STEPS }).map((_, i) => (
        <Surface
          key={i}
          url={applied.steps?.url}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, (i + 1) * RISE + 0.005, 0.5 + (NUM_STEPS - 1 - i) * RUN + RUN / 2]}
          args={[STEP_W, RUN]}
          repeatX={4} repeatY={1}
          plainColor="#d0cac0"
        />
      ))}

      <PorchFurniture />

      <ContactShadows position={[0, NUM_STEPS * RISE + 0.01, 0]} opacity={0.35} scale={12} blur={2} far={4} />
      <OrbitControls makeDefault target={[0, 1.2, -1.5]} minDistance={2} maxDistance={12} maxPolarAngle={Math.PI / 2} enablePan={false} />
    </>
  )
}
