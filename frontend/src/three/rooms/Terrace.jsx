import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Surface } from '../surfaces'

function TerraceFurniture() {
  const wall    = <meshStandardMaterial color="#c8c0b0" roughness={0.7} />
  const brick   = <meshStandardMaterial color="#b8705a" roughness={0.8} />
  const dark    = <meshStandardMaterial color="#2a2520" roughness={0.5} />
  const wood    = <meshStandardMaterial color="#7a5a3a" roughness={0.6} />
  const soil    = <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
  const green   = <meshStandardMaterial color="#2d7a2d" roughness={0.9} />
  const metal   = <meshStandardMaterial color="#888" roughness={0.3} metalness={0.6} />

  return (
    <group>
      {/* Front parapet (low, viewer side) */}
      <mesh position={[0, 0.6, 5.0]}>
        <boxGeometry args={[11, 1.2, 0.3]} />{wall}
      </mesh>
      {/* Back parapet */}
      <mesh position={[0, 0.6, -5.2]}>
        <boxGeometry args={[11, 1.2, 0.35]} />{wall}
      </mesh>
      {/* Left parapet */}
      <mesh position={[-5.2, 0.6, -0.1]}>
        <boxGeometry args={[0.35, 1.2, 10.5]} />{wall}
      </mesh>
      {/* Right parapet */}
      <mesh position={[5.2, 0.6, -0.1]}>
        <boxGeometry args={[0.35, 1.2, 10.5]} />{wall}
      </mesh>

      {/* Staircase access box (top-floor exit) */}
      <mesh position={[-3.8, 1.8, -4.0]}>
        <boxGeometry args={[2.0, 3.6, 2.2]} />{wall}
      </mesh>
      {/* Access door */}
      <mesh position={[-3.8, 0.9, -2.9]} castShadow>
        <boxGeometry args={[0.9, 1.8, 0.07]} />{dark}
      </mesh>

      {/* Pergola — 4 posts */}
      {[[2.5, 1.5], [4.5, 1.5], [2.5, 4.0], [4.5, 4.0]].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.5, z]} castShadow>
          <boxGeometry args={[0.15, 3.0, 0.15]} />{wood}
        </mesh>
      ))}
      {/* Pergola beams (lengthwise) */}
      {[1.5, 2.5, 3.5, 4.0].map((z, i) => (
        <mesh key={i} position={[3.5, 3.08, z]}>
          <boxGeometry args={[2.1, 0.1, 0.12]} />{wood}
        </mesh>
      ))}
      {/* Pergola cross beams */}
      {[2.5, 4.5].map((x, i) => (
        <mesh key={i} position={[x, 3.0, 2.75]}>
          <boxGeometry args={[0.1, 0.12, 2.6]} />{wood}
        </mesh>
      ))}

      {/* Outdoor seating under pergola */}
      <mesh position={[3.5, 0.42, 2.8]} castShadow>
        <boxGeometry args={[1.0, 0.07, 0.6]} />{wood}
      </mesh>
      <mesh position={[3.5, 0.75, 3.1]}>
        <boxGeometry args={[1.0, 0.6, 0.07]} />{wood}
      </mesh>
      {/* Side seats */}
      {[2.3, 4.7].map((x, i) => (
        <mesh key={i} position={[x, 0.42, 2.8]} castShadow>
          <boxGeometry args={[0.6, 0.07, 0.6]} />{wood}
        </mesh>
      ))}
      {/* Table */}
      <mesh position={[3.5, 0.5, 2.0]}>
        <boxGeometry args={[1.2, 0.07, 0.8]} />{dark}
      </mesh>
      {[[-0.5, 1.7], [0.5, 1.7], [-0.5, 2.3], [0.5, 2.3]].map(([dx, z], i) => (
        <mesh key={i} position={[3.5 + dx, 0.25, z]}>
          <boxGeometry args={[0.05, 0.5, 0.05]} />{dark}
        </mesh>
      ))}

      {/* Planters along back parapet */}
      {[-4.0, -1.5, 1.5, 4.0].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 0.4, -4.8]}>
            <boxGeometry args={[0.65, 0.8, 0.65]} />{brick}
          </mesh>
          <mesh position={[x, 0.85, -4.8]}>
            <boxGeometry args={[0.6, 0.1, 0.6]} />{soil}
          </mesh>
          <mesh position={[x, 1.1, -4.8]}>
            <boxGeometry args={[0.5, 0.5, 0.5]} />{green}
          </mesh>
        </group>
      ))}

      {/* Lamp posts */}
      {[[-4.5, -4.5], [4.5, -4.5]].map(([x, z], i) => (
        <group key={i}>
          <mesh position={[x, 1.5, z]}>
            <boxGeometry args={[0.07, 3.0, 0.07]} />{metal}
          </mesh>
          <mesh position={[x, 3.1, z]}>
            <boxGeometry args={[0.3, 0.14, 0.3]} />
            <meshStandardMaterial color="#f5d060" roughness={0.3} metalness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Water outlet / drain detail */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.3, 0.04, 0.3]} />{metal}
      </mesh>
    </group>
  )
}

export default function Terrace({ applied = {} }) {
  return (
    <>
      {/* Open sky */}
      <color attach="background" args={['#8ab8e0']} />

      <ambientLight intensity={1.0} />
      <directionalLight position={[5, 12, 6]} intensity={1.4} castShadow shadow-mapSize={[2048, 2048]} />
      <directionalLight position={[-5, 8, -4]} intensity={0.5} color="#fffaf0" />

      {/* Main terrace floor */}
      <Surface url={applied.mainFloor?.url} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -0.1]} args={[10.5, 10.0]} repeatX={5} repeatY={5} plainColor="#c8b89a" />

      {/* Seating area floor (pergola zone) */}
      <Surface url={applied.seatingFloor?.url} rotation={[-Math.PI / 2, 0, 0]} position={[3.5, 0.015, 2.75]} args={[2.5, 2.6]} repeatX={2} repeatY={2} plainColor="#d0c8b8" />

      {/* Parapet front face (back parapet, faces viewer) */}
      <Surface url={applied.parapetWall?.url} rotation={[0, 0, 0]} position={[0, 0.6, -5.0]} args={[10.5, 1.2]} repeatX={6} repeatY={1} plainColor="#c0b8a8" />
      {/* Left parapet inner face */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-5.0, 0.6, -0.1]} receiveShadow>
        <planeGeometry args={[10.0, 1.2]} />
        <meshStandardMaterial color="#c0b8a8" roughness={0.7} />
      </mesh>
      {/* Right parapet inner face */}
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[5.0, 0.6, -0.1]} receiveShadow>
        <planeGeometry args={[10.0, 1.2]} />
        <meshStandardMaterial color="#c0b8a8" roughness={0.7} />
      </mesh>

      {/* Feature wall — staircase access box face */}
      <Surface url={applied.featureWall?.url} rotation={[0, 0, 0]} position={[-3.8, 0.9, -2.9 + 0.004]} args={[2.0, 1.8]} repeatX={2} repeatY={1} plainColor="#f0ebe3" />

      <TerraceFurniture />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.25} scale={18} blur={3} far={5} />
      <OrbitControls makeDefault target={[0, 0.5, -0.5]} minDistance={3} maxDistance={18} maxPolarAngle={Math.PI / 2.1} enablePan={false} />
    </>
  )
}
