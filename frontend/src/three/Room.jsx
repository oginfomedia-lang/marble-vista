import { useRef, useEffect, Suspense } from 'react'
import { useThree } from '@react-three/fiber'
import { OrbitControls, ContactShadows, useTexture } from '@react-three/drei'
import * as THREE from 'three'

/* ── Generic plain surface ───────────────────────────────────────────── */
function PlainSurface({ rotation, position, args, color = '#c8b89a' }) {
  return (
    <mesh rotation={rotation} position={position} receiveShadow>
      <planeGeometry args={args} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.04} />
    </mesh>
  )
}

/* ── Generic textured surface ────────────────────────────────────────── */
function TexturedSurface({ url, rotation, position, args, repeatX = 3, repeatY = 3 }) {
  const texture = useTexture(url)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(repeatX, repeatY)
  texture.anisotropy = 8
  return (
    <mesh rotation={rotation} position={position} receiveShadow>
      <planeGeometry args={args} />
      <meshStandardMaterial map={texture} roughness={0.35} metalness={0.05} />
    </mesh>
  )
}

/* ── Smart surface — switches plain ↔ textured ───────────────────────── */
function Surface({ url, rotation, position, args, repeatX, repeatY, plainColor }) {
  if (!url) return <PlainSurface rotation={rotation} position={position} args={args} color={plainColor} />
  return (
    <Suspense fallback={<PlainSurface rotation={rotation} position={position} args={args} color={plainColor} />}>
      <TexturedSurface url={url} rotation={rotation} position={position} args={args} repeatX={repeatX} repeatY={repeatY} />
    </Suspense>
  )
}

/* ── Gold skirting boards ─────────────────────────────────────────────── */
function SkirtingBoards() {
  const mat = <meshStandardMaterial color="#c9a84c" roughness={0.6} metalness={0.3} />
  return (
    <group>
      <mesh position={[0, 0.06, -4.45]}><boxGeometry args={[9, 0.12, 0.05]} />{mat}</mesh>
      <mesh position={[-4.45, 0.06, 0]}><boxGeometry args={[0.05, 0.12, 9]} />{mat}</mesh>
      <mesh position={[4.45, 0.06, 0]}><boxGeometry args={[0.05, 0.12, 9]} />{mat}</mesh>
    </group>
  )
}

/* ── Simple furniture ─────────────────────────────────────────────────── */
function Furniture() {
  return (
    <group>
      <mesh position={[0, 0.3, -3.2]} castShadow>
        <boxGeometry args={[3, 0.6, 1]} />
        <meshStandardMaterial color="#8b7355" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.85, -3.65]} castShadow>
        <boxGeometry args={[3, 0.7, 0.3]} />
        <meshStandardMaterial color="#8b7355" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.25, -1.5]} castShadow>
        <boxGeometry args={[1.6, 0.05, 0.8]} />
        <meshStandardMaterial color="#5a4433" roughness={0.4} metalness={0.1} />
      </mesh>
      {[[-0.7, -1.2], [-0.7, -1.8], [0.7, -1.2], [0.7, -1.8]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.12, z]} castShadow>
          <boxGeometry args={[0.05, 0.25, 0.05]} />
          <meshStandardMaterial color="#5a4433" roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

/* ── Screenshot helper ────────────────────────────────────────────────── */
export function ScreenshotHelper({ onReady }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    onReady(() => {
      gl.render(scene, camera)
      const link = document.createElement('a')
      link.download = 'marble-room-preview.png'
      link.href = gl.domElement.toDataURL('image/png')
      link.click()
    })
  }, [gl, scene, camera, onReady])
  return null
}

/* ── Full scene — accepts per-surface texture URLs ───────────────────── */
export default function Room({ floorUrl, backWallUrl, leftWallUrl, rightWallUrl }) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 4]} intensity={1.2} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-3, 4, -4]} intensity={0.3} color="#ffeedd" />

      {/* Ceiling — always plain */}
      <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial color="#f7f4ef" roughness={1} />
      </mesh>

      {/* Floor */}
      <Surface
        url={floorUrl}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        args={[9, 9]}
        repeatX={3} repeatY={3}
        plainColor="#c8b89a"
      />

      {/* Back wall */}
      <Surface
        url={backWallUrl}
        rotation={[0, 0, 0]}
        position={[0, 2.5, -4.5]}
        args={[9, 5]}
        repeatX={4} repeatY={2}
        plainColor="#f0ebe3"
      />

      {/* Left wall */}
      <Surface
        url={leftWallUrl}
        rotation={[0, Math.PI / 2, 0]}
        position={[-4.5, 2.5, 0]}
        args={[9, 5]}
        repeatX={4} repeatY={2}
        plainColor="#ede7da"
      />

      {/* Right wall */}
      <Surface
        url={rightWallUrl}
        rotation={[0, -Math.PI / 2, 0]}
        position={[4.5, 2.5, 0]}
        args={[9, 5]}
        repeatX={4} repeatY={2}
        plainColor="#ede7da"
      />

      <SkirtingBoards />
      <Furniture />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.4} scale={10} blur={2} far={4} />

      <OrbitControls
        makeDefault
        target={[0, 1.2, -1]}
        minDistance={2}
        maxDistance={10}
        maxPolarAngle={Math.PI / 2}
        enablePan={false}
      />
    </>
  )
}
