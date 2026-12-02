import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Surface, SkirtingBoards } from '../surfaces'

function BedroomFurniture() {
  const bedFrame = <meshStandardMaterial color="#5a3e2b" roughness={0.7} />
  const mattress = <meshStandardMaterial color="#f0ebe3" roughness={0.8} />
  const dark = <meshStandardMaterial color="#3a2a1e" roughness={0.5} />
  const nightstand = <meshStandardMaterial color="#6b4c33" roughness={0.6} />
  const lamp = <meshStandardMaterial color="#c9a86c" roughness={0.4} metalness={0.2} />

  return (
    <group>
      {/* Bed frame */}
      <mesh position={[0, 0.25, -3.0]} castShadow>
        <boxGeometry args={[3.2, 0.5, 2.4]} />{bedFrame}
      </mesh>
      {/* Mattress */}
      <mesh position={[0, 0.58, -3.0]} castShadow>
        <boxGeometry args={[2.9, 0.16, 2.1]} />{mattress}
      </mesh>
      {/* Pillow left */}
      <mesh position={[-0.65, 0.72, -3.9]}>
        <boxGeometry args={[0.9, 0.12, 0.55]} />
        <meshStandardMaterial color="#fff8f0" roughness={0.9} />
      </mesh>
      {/* Pillow right */}
      <mesh position={[0.65, 0.72, -3.9]}>
        <boxGeometry args={[0.9, 0.12, 0.55]} />
        <meshStandardMaterial color="#fff8f0" roughness={0.9} />
      </mesh>
      {/* Headboard */}
      <mesh position={[0, 1.3, -4.1]} castShadow>
        <boxGeometry args={[3.2, 1.6, 0.18]} />{bedFrame}
      </mesh>

      {/* Side table — left */}
      <mesh position={[-2.1, 0.38, -3.6]} castShadow>
        <boxGeometry args={[0.7, 0.55, 0.65]} />{nightstand}
      </mesh>
      {/* Side table — right */}
      <mesh position={[2.1, 0.38, -3.6]} castShadow>
        <boxGeometry args={[0.7, 0.55, 0.65]} />{nightstand}
      </mesh>
      {/* Lamp left */}
      <mesh position={[-2.1, 0.78, -3.6]}>
        <boxGeometry args={[0.08, 0.35, 0.08]} />{lamp}
      </mesh>
      <mesh position={[-2.1, 1.0, -3.6]}>
        <boxGeometry args={[0.3, 0.16, 0.3]} />{lamp}
      </mesh>
      {/* Lamp right */}
      <mesh position={[2.1, 0.78, -3.6]}>
        <boxGeometry args={[0.08, 0.35, 0.08]} />{lamp}
      </mesh>
      <mesh position={[2.1, 1.0, -3.6]}>
        <boxGeometry args={[0.3, 0.16, 0.3]} />{lamp}
      </mesh>

      {/* Wardrobe — left wall */}
      <mesh position={[-4.1, 1.5, 1.0]} castShadow>
        <boxGeometry args={[0.65, 3.0, 2.8]} />{dark}
      </mesh>
      {/* Wardrobe door line detail */}
      <mesh position={[-3.77, 1.5, 0.3]}>
        <boxGeometry args={[0.04, 2.8, 0.04]} />{nightstand}
      </mesh>
      <mesh position={[-3.77, 1.5, 1.7]}>
        <boxGeometry args={[0.04, 2.8, 0.04]} />{nightstand}
      </mesh>

      {/* Rug under bed */}
      <mesh position={[0, 0.01, -1.8]} receiveShadow>
        <boxGeometry args={[4.2, 0.02, 3.8]} />
        <meshStandardMaterial color="#8b6a4a" roughness={0.95} />
      </mesh>
    </group>
  )
}

export default function Bedroom({ applied = {} }) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 8, 4]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-2, 3, -3]} intensity={0.3} color="#ffe8cc" />

      <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial color="#f7f4ef" roughness={1} />
      </mesh>

      <Surface url={applied.floor?.url} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} args={[9, 9]} repeatX={3} repeatY={3} plainColor="#c8b89a" />
      <Surface url={applied.backWall?.url} rotation={[0, 0, 0]} position={[0, 2.5, -4.5]} args={[9, 5]} repeatX={4} repeatY={2} plainColor="#f0ebe3" />
      <Surface url={applied.leftWall?.url} rotation={[0, Math.PI / 2, 0]} position={[-4.5, 2.5, 0]} args={[9, 5]} repeatX={4} repeatY={2} plainColor="#ede7da" />
      {/* Right wall — plain */}
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[4.5, 2.5, 0]} receiveShadow>
        <planeGeometry args={[9, 5]} />
        <meshStandardMaterial color="#ede7da" roughness={0.4} />
      </mesh>

      <SkirtingBoards />
      <BedroomFurniture />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.4} scale={10} blur={2} far={4} />
      <OrbitControls makeDefault target={[0, 1.5, -1]} minDistance={2} maxDistance={10} maxPolarAngle={Math.PI / 2} enablePan={false} />
    </>
  )
}
