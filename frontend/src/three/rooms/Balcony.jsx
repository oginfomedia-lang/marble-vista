import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Surface } from '../surfaces'

function BalconyFurniture() {
  const railing = <meshStandardMaterial color="#aaaaaa" roughness={0.2} metalness={0.7} />
  const glass   = <meshStandardMaterial color="#c8e0e8" roughness={0.05} metalness={0.1} transparent opacity={0.3} />
  const wood    = <meshStandardMaterial color="#8b6a4a" roughness={0.6} />
  const dark    = <meshStandardMaterial color="#3a2a1e" roughness={0.5} />
  const soil    = <meshStandardMaterial color="#3a2a1a" roughness={0.9} />
  const green   = <meshStandardMaterial color="#3d7a3d" roughness={0.9} />
  const doorGlass = <meshStandardMaterial color="#c8e0e8" roughness={0.05} transparent opacity={0.45} />

  return (
    <group>
      {/* Sliding door (back wall) */}
      <mesh position={[0, 1.3, -4.42]}>
        <boxGeometry args={[1.9, 2.6, 0.06]} />{doorGlass}
      </mesh>
      {/* Door frame */}
      <mesh position={[0, 1.3, -4.4]}>
        <boxGeometry args={[2.1, 2.8, 0.08]} />
        <meshStandardMaterial color="#8b7355" roughness={0.5} />
      </mesh>

      {/* Front railing — top bar */}
      <mesh position={[0, 1.1, 1.3]}>
        <boxGeometry args={[8.5, 0.09, 0.09]} />{railing}
      </mesh>
      {/* Front railing — bottom bar */}
      <mesh position={[0, 0.08, 1.3]}>
        <boxGeometry args={[8.5, 0.07, 0.07]} />{railing}
      </mesh>
      {/* Front railing — glass panels (8 panels) */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[-3.5 + i * 1.0, 0.6, 1.3]}>
          <boxGeometry args={[0.9, 1.0, 0.04]} />{glass}
        </mesh>
      ))}
      {/* Corner posts */}
      {[-4.2, 4.2].map((x, i) => (
        <mesh key={i} position={[x, 0.6, 1.3]}>
          <boxGeometry args={[0.08, 1.2, 0.08]} />{railing}
        </mesh>
      ))}

      {/* Left railing (side) */}
      <mesh position={[-4.2, 1.1, -1.5]}>
        <boxGeometry args={[0.09, 0.09, 5.6]} />{railing}
      </mesh>
      <mesh position={[-4.2, 0.08, -1.5]}>
        <boxGeometry args={[0.07, 0.07, 5.6]} />{railing}
      </mesh>
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[-4.2, 0.6, -3.8 + i * 1.1]}>
          <boxGeometry args={[0.04, 1.0, 0.9]} />{glass}
        </mesh>
      ))}

      {/* Right railing (side) */}
      <mesh position={[4.2, 1.1, -1.5]}>
        <boxGeometry args={[0.09, 0.09, 5.6]} />{railing}
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 3.2, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.5, 6]} />
        <meshStandardMaterial color="#f5f0e8" roughness={1} />
      </mesh>

      {/* Outdoor chairs */}
      {/* Chair 1 */}
      <mesh position={[-2.5, 0.42, -2.0]} castShadow>
        <boxGeometry args={[0.6, 0.06, 0.6]} />{wood}
      </mesh>
      <mesh position={[-2.5, 0.75, -2.35]} castShadow>
        <boxGeometry args={[0.6, 0.6, 0.06]} />{wood}
      </mesh>
      {/* Chair 2 */}
      <mesh position={[2.5, 0.42, -2.0]} castShadow>
        <boxGeometry args={[0.6, 0.06, 0.6]} />{wood}
      </mesh>
      <mesh position={[2.5, 0.75, -2.35]} castShadow>
        <boxGeometry args={[0.6, 0.6, 0.06]} />{wood}
      </mesh>

      {/* Small table */}
      <mesh position={[0, 0.5, -2.0]} castShadow>
        <boxGeometry args={[1.0, 0.06, 0.6]} />{dark}
      </mesh>
      {/* Table legs */}
      {[[-0.45, -1.8], [-0.45, -2.2], [0.45, -1.8], [0.45, -2.2]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.25, z]}>
          <boxGeometry args={[0.04, 0.5, 0.04]} />{dark}
        </mesh>
      ))}

      {/* Planters */}
      <mesh position={[-3.5, 0.3, 0.6]}>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
        <meshStandardMaterial color="#8a7050" roughness={0.7} />
      </mesh>
      <mesh position={[-3.5, 0.65, 0.6]}>
        <boxGeometry args={[0.5, 0.1, 0.5]} />{soil}
      </mesh>
      <mesh position={[-3.5, 0.85, 0.6]}>
        <boxGeometry args={[0.4, 0.4, 0.4]} />{green}
      </mesh>
      <mesh position={[3.5, 0.3, 0.6]}>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
        <meshStandardMaterial color="#8a7050" roughness={0.7} />
      </mesh>
      <mesh position={[3.5, 0.65, 0.6]}>
        <boxGeometry args={[0.5, 0.1, 0.5]} />{soil}
      </mesh>
      <mesh position={[3.5, 0.85, 0.6]}>
        <boxGeometry args={[0.4, 0.4, 0.4]} />{green}
      </mesh>
    </group>
  )
}

export default function Balcony({ applied = {} }) {
  return (
    <>
      {/* Bright outdoor sky */}
      <color attach="background" args={['#c8e4f4']} />

      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 10, 6]} intensity={1.2} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-2, 5, 2]} intensity={0.4} color="#fffaf0" />

      <Surface url={applied.floor?.url} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -1.5]} args={[8.5, 6.0]} repeatX={4} repeatY={3} plainColor="#c8b89a" />
      <Surface url={applied.backWall?.url} rotation={[0, 0, 0]} position={[0, 2.0, -4.5]} args={[8.5, 4.0]} repeatX={4} repeatY={2} plainColor="#f0ebe3" />
      <Surface url={applied.leftWall?.url} rotation={[0, Math.PI / 2, 0]} position={[-4.2, 2.0, -1.5]} args={[6.0, 4.0]} repeatX={4} repeatY={2} plainColor="#ede7da" />
      <Surface url={applied.rightWall?.url} rotation={[0, -Math.PI / 2, 0]} position={[4.2, 2.0, -1.5]} args={[6.0, 4.0]} repeatX={4} repeatY={2} plainColor="#ede7da" />

      <BalconyFurniture />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.3} scale={12} blur={2} far={4} />
      <OrbitControls makeDefault target={[0, 1.0, -1.5]} minDistance={2} maxDistance={12} maxPolarAngle={Math.PI / 2} enablePan={false} />
    </>
  )
}
