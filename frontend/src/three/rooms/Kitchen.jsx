import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Surface } from '../surfaces'

function KitchenFurniture() {
  const cabColor = '#6b5744'
  const topColor = '#d4c8b8'
  const cab = <meshStandardMaterial color={cabColor} roughness={0.6} />
  const top = <meshStandardMaterial color={topColor} roughness={0.3} metalness={0.1} />
  const steel = <meshStandardMaterial color="#aaaaaa" roughness={0.2} metalness={0.7} />

  return (
    <group>
      {/* Base cabinets — back wall */}
      <mesh position={[0, 0.45, -4.1]} castShadow>
        <boxGeometry args={[7, 0.9, 0.7]} />{cab}
      </mesh>
      {/* Counter top — back wall */}
      <mesh position={[0, 0.95, -4.0]} castShadow>
        <boxGeometry args={[7, 0.05, 0.9]} />{top}
      </mesh>

      {/* Base cabinets — left wall */}
      <mesh position={[-4.1, 0.45, -1.5]} castShadow>
        <boxGeometry args={[0.7, 0.9, 5]} />{cab}
      </mesh>
      {/* Counter top — left wall */}
      <mesh position={[-4.0, 0.95, -1.5]} castShadow>
        <boxGeometry args={[0.9, 0.05, 5]} />{top}
      </mesh>

      {/* Upper cabinets — back wall */}
      <mesh position={[0, 2.85, -4.3]}>
        <boxGeometry args={[7, 0.9, 0.5]} />{cab}
      </mesh>
      {/* Upper cabinets — left wall */}
      <mesh position={[-4.25, 2.85, -1.5]}>
        <boxGeometry args={[0.5, 0.9, 5]} />{cab}
      </mesh>

      {/* Range hood */}
      <mesh position={[1.0, 2.1, -4.1]}>
        <boxGeometry args={[1.2, 0.5, 0.45]} />
        <meshStandardMaterial color="#888" roughness={0.3} metalness={0.6} />
      </mesh>

      {/* Sink basin */}
      <mesh position={[-1.5, 0.98, -3.95]}>
        <boxGeometry args={[0.8, 0.08, 0.6]} />{steel}
      </mesh>

      {/* Faucet post */}
      <mesh position={[-1.5, 1.2, -4.08]}>
        <boxGeometry args={[0.04, 0.4, 0.04]} />{steel}
      </mesh>
    </group>
  )
}

export default function Kitchen({ applied = {} }) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[2, 6, 3]} intensity={1.0} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-2, 4, -3]} intensity={0.4} color="#fff5e0" />

      <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial color="#f8f5f0" roughness={1} />
      </mesh>

      <Surface url={applied.floor?.url} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} args={[9, 9]} repeatX={3} repeatY={3} plainColor="#c8b89a" />
      <Surface url={applied.backWall?.url} rotation={[0, 0, 0]} position={[0, 2.5, -4.5]} args={[9, 5]} repeatX={4} repeatY={2} plainColor="#f0ebe3" />
      {/* Backsplash strip — counter top (y≈0.95) to upper cabinet bottom (y≈2.3) */}
      <Surface url={applied.backsplash?.url} rotation={[0, 0, 0]} position={[0, 1.625, -4.49]} args={[7, 1.35]} repeatX={5} repeatY={2} plainColor="#f0ebe3" />
      <Surface url={applied.leftWall?.url} rotation={[0, Math.PI / 2, 0]} position={[-4.5, 2.5, 0]} args={[9, 5]} repeatX={4} repeatY={2} plainColor="#ede7da" />
      {/* Right wall — plain */}
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[4.5, 2.5, 0]} receiveShadow>
        <planeGeometry args={[9, 5]} />
        <meshStandardMaterial color="#ede7da" roughness={0.4} />
      </mesh>

      {/* Counter top surface — back wall counter */}
      <Surface
        url={applied.counterTop?.url}
        rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.985, -4.0]}
        args={[7, 0.9]} repeatX={8} repeatY={1}
        plainColor="#d4c8b8"
      />
      {/* Counter top surface — left wall counter */}
      <Surface
        url={applied.counterTop?.url}
        rotation={[-Math.PI / 2, 0, 0]} position={[-4.0, 0.985, -1.5]}
        args={[0.9, 5]} repeatX={1} repeatY={6}
        plainColor="#d4c8b8"
      />

      <KitchenFurniture />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.3} scale={10} blur={2} far={4} />
      <OrbitControls makeDefault target={[0, 1.2, -1]} minDistance={2} maxDistance={10} maxPolarAngle={Math.PI / 2} enablePan={false} />
    </>
  )
}
