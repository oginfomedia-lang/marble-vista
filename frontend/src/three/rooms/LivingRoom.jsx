import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Surface, SkirtingBoards } from '../surfaces'

function Furniture() {
  return (
    <group>
      {/* Sofa seat */}
      <mesh position={[0, 0.3, -3.2]} castShadow>
        <boxGeometry args={[3, 0.6, 1]} />
        <meshStandardMaterial color="#8b7355" roughness={0.8} />
      </mesh>
      {/* Sofa back */}
      <mesh position={[0, 0.85, -3.65]} castShadow>
        <boxGeometry args={[3, 0.7, 0.3]} />
        <meshStandardMaterial color="#8b7355" roughness={0.8} />
      </mesh>
      {/* Coffee table top */}
      <mesh position={[0, 0.25, -1.5]} castShadow>
        <boxGeometry args={[1.6, 0.05, 0.8]} />
        <meshStandardMaterial color="#5a4433" roughness={0.4} metalness={0.1} />
      </mesh>
      {/* Coffee table legs */}
      {[[-0.7, -1.2], [-0.7, -1.8], [0.7, -1.2], [0.7, -1.8]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.12, z]} castShadow>
          <boxGeometry args={[0.05, 0.25, 0.05]} />
          <meshStandardMaterial color="#5a4433" roughness={0.4} />
        </mesh>
      ))}
      {/* TV unit */}
      <mesh position={[0, 0.2, -4.3]} castShadow>
        <boxGeometry args={[3.2, 0.4, 0.4]} />
        <meshStandardMaterial color="#2a2520" roughness={0.6} />
      </mesh>
      {/* TV screen */}
      <mesh position={[0, 1.2, -4.42]}>
        <boxGeometry args={[2.6, 1.5, 0.05]} />
        <meshStandardMaterial color="#111" roughness={0.1} metalness={0.3} />
      </mesh>
    </group>
  )
}

export default function LivingRoom({ applied = {} }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 4]} intensity={1.2} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-3, 4, -4]} intensity={0.3} color="#ffeedd" />

      <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial color="#f7f4ef" roughness={1} />
      </mesh>

      <Surface url={applied.floor?.url} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} args={[9, 9]} repeatX={3} repeatY={3} plainColor="#c8b89a" />
      <Surface url={applied.backWall?.url} rotation={[0, 0, 0]} position={[0, 2.5, -4.5]} args={[9, 5]} repeatX={4} repeatY={2} plainColor="#f0ebe3" />
      <Surface url={applied.leftWall?.url} rotation={[0, Math.PI / 2, 0]} position={[-4.5, 2.5, 0]} args={[9, 5]} repeatX={4} repeatY={2} plainColor="#ede7da" />
      <Surface url={applied.rightWall?.url} rotation={[0, -Math.PI / 2, 0]} position={[4.5, 2.5, 0]} args={[9, 5]} repeatX={4} repeatY={2} plainColor="#ede7da" />

      <SkirtingBoards />
      <Furniture />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.4} scale={10} blur={2} far={4} />
      <OrbitControls makeDefault target={[0, 1.2, -1]} minDistance={2} maxDistance={10} maxPolarAngle={Math.PI / 2} enablePan={false} />
    </>
  )
}
