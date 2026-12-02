import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Surface } from '../surfaces'

function BathroomFurniture() {
  const tileWhite = <meshStandardMaterial color="#f0ede8" roughness={0.3} metalness={0.0} />
  const chrome = <meshStandardMaterial color="#c0c0c0" roughness={0.1} metalness={0.8} />
  const dark = <meshStandardMaterial color="#3a3028" roughness={0.5} />
  const glass = <meshStandardMaterial color="#aacccc" roughness={0.05} metalness={0.1} transparent opacity={0.25} />

  return (
    <group>
      {/* Shower tray floor panel (back-right corner) */}
      <mesh position={[2.8, 0.06, -3.3]}>
        <boxGeometry args={[2.8, 0.12, 2.3]} />{tileWhite}
      </mesh>
      {/* Shower glass left panel */}
      <mesh position={[1.35, 1.3, -3.3]}>
        <boxGeometry args={[0.04, 2.6, 2.3]} />{glass}
      </mesh>
      {/* Shower glass front panel */}
      <mesh position={[2.8, 1.3, -2.17]}>
        <boxGeometry args={[2.8, 2.6, 0.04]} />{glass}
      </mesh>
      {/* Shower head post */}
      <mesh position={[4.0, 2.2, -4.0]}>
        <boxGeometry args={[0.05, 1.8, 0.05]} />{chrome}
      </mesh>
      {/* Shower head */}
      <mesh position={[4.0, 2.4, -3.75]}>
        <boxGeometry args={[0.3, 0.06, 0.4]} />{chrome}
      </mesh>

      {/* Vanity cabinet (left wall) */}
      <mesh position={[-3.6, 0.45, -2.5]} castShadow>
        <boxGeometry args={[1.6, 0.9, 0.65]} />{dark}
      </mesh>
      {/* Vanity counter top */}
      <mesh position={[-3.6, 0.95, -2.4]}>
        <boxGeometry args={[1.6, 0.06, 0.8]} />{tileWhite}
      </mesh>
      {/* Wash basin */}
      <mesh position={[-3.6, 0.99, -2.4]}>
        <boxGeometry args={[0.65, 0.09, 0.5]} />
        <meshStandardMaterial color="#e8e4de" roughness={0.2} />
      </mesh>
      {/* Mirror above vanity */}
      <mesh position={[-3.6, 2.0, -4.42]}>
        <boxGeometry args={[1.4, 0.9, 0.04]} />
        <meshStandardMaterial color="#c8d8d8" roughness={0.05} metalness={0.4} />
      </mesh>
      {/* Mirror frame */}
      <mesh position={[-3.6, 2.0, -4.4]}>
        <boxGeometry args={[1.5, 1.0, 0.03]} />{chrome}
      </mesh>

      {/* Toilet body (right wall, front) */}
      <mesh position={[3.6, 0.3, 1.5]} castShadow>
        <boxGeometry args={[0.5, 0.6, 0.75]} />{tileWhite}
      </mesh>
      {/* Toilet tank */}
      <mesh position={[3.6, 0.85, 1.9]}>
        <boxGeometry args={[0.45, 0.45, 0.2]} />{tileWhite}
      </mesh>
      {/* Toilet seat */}
      <mesh position={[3.6, 0.63, 1.5]}>
        <boxGeometry args={[0.46, 0.04, 0.72]} />
        <meshStandardMaterial color="#f5f2ee" roughness={0.3} />
      </mesh>
    </group>
  )
}

export default function Bathroom({ applied = {} }) {
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[2, 7, 3]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-2, 4, -2]} intensity={0.35} color="#e8f4ff" />

      <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial color="#f9f7f4" roughness={1} />
      </mesh>

      <Surface url={applied.floor?.url} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} args={[9, 9]} repeatX={4} repeatY={4} plainColor="#d0ccc4" />
      <Surface url={applied.backWall?.url} rotation={[0, 0, 0]} position={[0, 2.5, -4.5]} args={[9, 5]} repeatX={4} repeatY={2} plainColor="#f0ebe3" />
      <Surface url={applied.leftWall?.url} rotation={[0, Math.PI / 2, 0]} position={[-4.5, 2.5, 0]} args={[9, 5]} repeatX={4} repeatY={2} plainColor="#ede7da" />
      {/* Right wall — plain */}
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[4.5, 2.5, 0]} receiveShadow>
        <planeGeometry args={[9, 5]} />
        <meshStandardMaterial color="#ede7da" roughness={0.4} />
      </mesh>

      <BathroomFurniture />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.3} scale={10} blur={2} far={4} />
      <OrbitControls makeDefault target={[0, 1.2, -0.5]} minDistance={2} maxDistance={10} maxPolarAngle={Math.PI / 2} enablePan={false} />
    </>
  )
}
