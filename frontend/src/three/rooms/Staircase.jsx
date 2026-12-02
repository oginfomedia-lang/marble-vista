import { OrbitControls } from '@react-three/drei'
import { Surface } from '../surfaces'

const NUM_STEPS = 10
const RISE = 0.22
const RUN  = 0.30
const SW   = 2.8   // stair width
const Z0   = -1.0  // z-position where step 0 begins

function StaircaseStructure() {
  const concrete = <meshStandardMaterial color="#c0b8aa" roughness={0.7} />
  const wall     = <meshStandardMaterial color="#f0ebe3" roughness={0.5} />
  const wood     = <meshStandardMaterial color="#8b6a4a" roughness={0.5} metalness={0.1} />
  const gold     = <meshStandardMaterial color="#c9a84c" roughness={0.3} metalness={0.5} />

  return (
    <group>
      {/* Structural body under each step — cascading blocks */}
      {Array.from({ length: NUM_STEPS }).map((_, i) => (
        <mesh key={i} position={[0, ((i + 1) * RISE) / 2, Z0 - (i + 0.5) * RUN]}>
          <boxGeometry args={[SW, (i + 1) * RISE, RUN]} />
          {concrete}
        </mesh>
      ))}

      {/* Landing platform */}
      <mesh position={[0, NUM_STEPS * RISE / 2, Z0 - NUM_STEPS * RUN - 0.5]}>
        <boxGeometry args={[SW, NUM_STEPS * RISE, 1.0]} />
        {concrete}
      </mesh>

      {/* Under-stair wall (closed) */}
      <mesh position={[-SW / 2 - 0.1, (NUM_STEPS * RISE) / 2, Z0 - (NUM_STEPS * RUN) / 2]}>
        <boxGeometry args={[0.08, NUM_STEPS * RISE, NUM_STEPS * RUN]} />
        {wall}
      </mesh>
      <mesh position={[SW / 2 + 0.1, (NUM_STEPS * RISE) / 2, Z0 - (NUM_STEPS * RUN) / 2]}>
        <boxGeometry args={[0.08, NUM_STEPS * RISE, NUM_STEPS * RUN]} />
        {wall}
      </mesh>

      {/* Handrail posts on right side (every 2 steps) */}
      {Array.from({ length: 6 }).map((_, p) => {
        const stepIdx = p * 2
        const py = stepIdx * RISE + 0.9
        const pz = Z0 - stepIdx * RUN
        return (
          <mesh key={p} position={[SW / 2 + 0.12, py, pz]}>
            <boxGeometry args={[0.05, 0.9, 0.05]} />{wood}
          </mesh>
        )
      })}
      {/* Handrail top bar segments (follows step profile) */}
      {Array.from({ length: NUM_STEPS }).map((_, i) => (
        <mesh key={i} position={[SW / 2 + 0.12, (i + 1) * RISE + 0.9, Z0 - (i + 0.5) * RUN]}>
          <boxGeometry args={[0.05, 0.05, RUN + 0.02]} />{wood}
        </mesh>
      ))}
      {/* Landing handrail */}
      <mesh position={[SW / 2 + 0.12, NUM_STEPS * RISE + 0.9, Z0 - NUM_STEPS * RUN - 0.5]}>
        <boxGeometry args={[0.05, 0.05, 1.05]} />{wood}
      </mesh>
      {/* Newel post at top */}
      <mesh position={[SW / 2 + 0.12, NUM_STEPS * RISE + 0.5, Z0 - NUM_STEPS * RUN - 0.02]}>
        <boxGeometry args={[0.08, 1.0, 0.08]} />{wood}
      </mesh>
      {/* Newel post at bottom */}
      <mesh position={[SW / 2 + 0.12, 0.5, Z0 - 0.02]}>
        <boxGeometry args={[0.1, 1.0, 0.1]} />{wood}
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 5.0, -2.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 6]} />
        <meshStandardMaterial color="#f7f4ef" roughness={1} />
      </mesh>
      {/* Front floor before steps */}
      <mesh position={[0, 0, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 3]} />
        <meshStandardMaterial color="#c8c0b0" roughness={0.6} />
      </mesh>
      {/* Outer left wall */}
      <mesh position={[-4.5, 2.5, -2.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[6, 5]} />
        <meshStandardMaterial color="#f0ebe3" roughness={0.5} />
      </mesh>
      {/* Outer right wall */}
      <mesh position={[4.5, 2.5, -2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[6, 5]} />
        <meshStandardMaterial color="#f0ebe3" roughness={0.5} />
      </mesh>
    </group>
  )
}

export default function Staircase({ applied = {} }) {
  const treadUrl   = applied.treads?.url || null
  const riserUrl   = applied.risers?.url || null
  const landingUrl = applied.landing?.url || null
  const sideUrl    = applied.sideWall?.url || null
  const featUrl    = applied.featureWall?.url || null

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 9, 3]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-3, 5, -4]} intensity={0.3} color="#ffeedd" />

      {/* Step treads — all share treadUrl */}
      {Array.from({ length: NUM_STEPS }).map((_, i) => (
        <Surface
          key={`t${i}`}
          url={treadUrl}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, (i + 1) * RISE + 0.004, Z0 - (i + 0.5) * RUN]}
          args={[SW, RUN]}
          repeatX={3} repeatY={1}
          plainColor="#d8d0c4"
        />
      ))}

      {/* Step risers — all share riserUrl */}
      {Array.from({ length: NUM_STEPS }).map((_, i) => (
        <Surface
          key={`r${i}`}
          url={riserUrl}
          rotation={[0, 0, 0]}
          position={[0, i * RISE + RISE / 2, Z0 - i * RUN + 0.004]}
          args={[SW, RISE]}
          repeatX={3} repeatY={1}
          plainColor="#c8c0b4"
        />
      ))}

      {/* Landing floor */}
      <Surface
        url={landingUrl}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, NUM_STEPS * RISE + 0.004, Z0 - NUM_STEPS * RUN - 0.5]}
        args={[SW, 1.0]}
        repeatX={2} repeatY={1}
        plainColor="#d0c8bc"
      />

      {/* Side wall — left wall of staircase passage */}
      <Surface
        url={sideUrl}
        rotation={[0, Math.PI / 2, 0]}
        position={[-SW / 2 - 0.15, 2.0, Z0 - (NUM_STEPS * RUN) / 2]}
        args={[NUM_STEPS * RUN + 1.0, 4.0]}
        repeatX={4} repeatY={2}
        plainColor="#ede7da"
      />

      {/* Feature wall — back wall above landing */}
      <Surface
        url={featUrl}
        rotation={[0, 0, 0]}
        position={[0, 2.5, Z0 - NUM_STEPS * RUN - 1.0 + 0.004]}
        args={[9.0, 5.0]}
        repeatX={4} repeatY={2}
        plainColor="#f0ebe3"
      />

      <StaircaseStructure />

      <OrbitControls makeDefault target={[0, 1.5, -2.5]} minDistance={2} maxDistance={12} maxPolarAngle={Math.PI / 2.2} enablePan={false} />
    </>
  )
}
