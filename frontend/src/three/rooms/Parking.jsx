import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Surface } from '../surfaces'

function ParkingStructure() {
  const concrete = <meshStandardMaterial color="#b8b0a0" roughness={0.8} />
  const dark     = <meshStandardMaterial color="#2a2520" roughness={0.6} />
  const car      = <meshStandardMaterial color="#2a4a6a" roughness={0.3} metalness={0.4} />
  const tire     = <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
  const glass    = <meshStandardMaterial color="#aacccc" roughness={0.05} metalness={0.1} transparent opacity={0.35} />
  const metal    = <meshStandardMaterial color="#c0c0c0" roughness={0.2} metalness={0.7} />
  const green    = <meshStandardMaterial color="#2d7a2d" roughness={0.9} />

  return (
    <group>
      {/* Roof slab */}
      <mesh position={[0, 3.6, -1.0]}>
        <boxGeometry args={[11.0, 0.22, 10.0]} />
        <meshStandardMaterial color="#c8c0b0" roughness={0.9} />
      </mesh>

      {/* 4 structural pillars */}
      {[[-3.5, -4.0], [3.5, -4.0], [-3.5, 2.0], [3.5, 2.0]].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.8, z]} castShadow>
          <boxGeometry args={[0.5, 3.6, 0.5]} />
          {concrete}
        </mesh>
      ))}

      {/* Back wall */}
      <mesh position={[0, 1.8, -6.0]} receiveShadow>
        <planeGeometry args={[11.0, 3.6]} />
        <meshStandardMaterial color="#d8d0c8" roughness={0.6} />
      </mesh>

      {/* Gate — left panel */}
      <mesh position={[-2.6, 1.3, 2.5]}>
        <boxGeometry args={[4.6, 2.6, 0.06]} />
        <meshStandardMaterial color="#8b7050" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* Gate — right panel */}
      <mesh position={[2.6, 1.3, 2.5]}>
        <boxGeometry args={[4.6, 2.6, 0.06]} />
        <meshStandardMaterial color="#8b7050" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* Gate frame */}
      <mesh position={[0, 1.5, 2.48]}>
        <boxGeometry args={[11, 3.0, 0.1]} />{dark}
      </mesh>
      {/* Gate opening strip */}
      <mesh position={[0, 2.95, 2.48]}>
        <boxGeometry args={[11, 0.1, 0.09]} />{metal}
      </mesh>

      {/* Car body (parked off to right, leaving floor visible) */}
      <mesh position={[2.5, 0.42, -2.8]} castShadow>
        <boxGeometry args={[2.1, 0.75, 4.5]} />{car}
      </mesh>
      {/* Car cabin */}
      <mesh position={[2.5, 1.0, -2.5]} castShadow>
        <boxGeometry args={[1.75, 0.65, 2.5]} />{car}
      </mesh>
      {/* Car windshields */}
      <mesh position={[2.5, 0.95, -1.2]}>
        <boxGeometry args={[1.65, 0.6, 0.06]} />{glass}
      </mesh>
      <mesh position={[2.5, 0.95, -3.8]}>
        <boxGeometry args={[1.65, 0.6, 0.06]} />{glass}
      </mesh>
      {/* Car side windows */}
      <mesh position={[1.6, 1.0, -2.5]}>
        <boxGeometry args={[0.05, 0.5, 2.0]} />{glass}
      </mesh>
      <mesh position={[3.4, 1.0, -2.5]}>
        <boxGeometry args={[0.05, 0.5, 2.0]} />{glass}
      </mesh>
      {/* Wheels */}
      {[[-0.95, -1.2], [-0.95, -4.4], [0.95, -1.2], [0.95, -4.4]].map(([dx, z], i) => (
        <mesh key={i} position={[2.5 + dx, 0.22, z]}>
          <boxGeometry args={[0.22, 0.44, 0.44]} />{tire}
        </mesh>
      ))}
      {/* Headlights */}
      <mesh position={[2.5, 0.42, -0.56]}>
        <boxGeometry args={[1.5, 0.3, 0.06]} />
        <meshStandardMaterial color="#f8f0d0" roughness={0.1} metalness={0.3} />
      </mesh>

      {/* Entrance ceiling lights */}
      {[-3.5, 0, 3.5].map((x, i) => (
        <mesh key={i} position={[x, 3.5, 2.0]}>
          <boxGeometry args={[1.0, 0.08, 0.3]} />
          <meshStandardMaterial color="#f0e8c0" roughness={0.2} metalness={0.4} />
        </mesh>
      ))}

      {/* Drainage channel center strip */}
      <mesh position={[0, 0.01, -1.0]}>
        <boxGeometry args={[0.2, 0.02, 10.0]} />{metal}
      </mesh>

      {/* Greenery beside driveway */}
      <mesh position={[-5.0, 0.3, 4.5]}>
        <boxGeometry args={[0.8, 0.6, 0.8]} />
        <meshStandardMaterial color="#8a6a40" roughness={0.8} />
      </mesh>
      <mesh position={[-5.0, 0.7, 4.5]}>
        <boxGeometry args={[0.6, 0.6, 0.6]} />{green}
      </mesh>
      <mesh position={[5.0, 0.3, 4.5]}>
        <boxGeometry args={[0.8, 0.6, 0.8]} />
        <meshStandardMaterial color="#8a6a40" roughness={0.8} />
      </mesh>
      <mesh position={[5.0, 0.7, 4.5]}>
        <boxGeometry args={[0.6, 0.6, 0.6]} />{green}
      </mesh>
    </group>
  )
}

export default function Parking({ applied = {} }) {
  return (
    <>
      {/* Covered area — keep slight outdoor tint */}
      <color attach="background" args={['#b8c8d4']} />

      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 8, 5]} intensity={1.0} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-3, 5, -3]} intensity={0.4} color="#fffaf0" />
      {/* Overhead strip lights effect */}
      <pointLight position={[0, 3.4, 0]} intensity={0.5} distance={12} color="#fff8e0" />

      {/* Parking floor (main bay) */}
      <Surface url={applied.parkingFloor?.url} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -1.0]} args={[10.5, 8.0]} repeatX={5} repeatY={4} plainColor="#c0b8a8" />

      {/* Driveway / approach (z=2.5 to z=5) */}
      <Surface url={applied.driveway?.url} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 3.75]} args={[10.5, 2.5]} repeatX={5} repeatY={1} plainColor="#c8c0b0" />

      {/* Left side wall */}
      <Surface url={applied.sideWall?.url} rotation={[0, Math.PI / 2, 0]} position={[-5.3, 1.8, -1.5]} args={[9.5, 3.6]} repeatX={4} repeatY={2} plainColor="#d8d0c8" />

      {/* Right side wall — plain */}
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[5.3, 1.8, -1.5]} receiveShadow>
        <planeGeometry args={[9.5, 3.6]} />
        <meshStandardMaterial color="#d8d0c8" roughness={0.6} />
      </mesh>

      {/* Pillar front faces (all 4 share same texture) */}
      {[[-3.5, -3.75], [3.5, -3.75], [-3.5, 2.25], [3.5, 2.25]].map(([x, z], i) => (
        <Surface
          key={i}
          url={applied.pillar?.url}
          rotation={[0, 0, 0]}
          position={[x, 1.8, z + 0.26]}
          args={[0.5, 3.6]}
          repeatX={1} repeatY={3}
          plainColor="#b8b0a0"
        />
      ))}

      {/* Entrance accent wall (above gate on right side) */}
      <Surface url={applied.entranceWall?.url} rotation={[0, 0, 0]} position={[0, 2.95, 2.5 + 0.004]} args={[11, 1.3]} repeatX={6} repeatY={1} plainColor="#f0ebe3" />

      <ParkingStructure />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.3} scale={16} blur={2.5} far={5} />
      <OrbitControls makeDefault target={[0, 1.5, -0.5]} minDistance={2} maxDistance={16} maxPolarAngle={Math.PI / 2} enablePan={false} />
    </>
  )
}
