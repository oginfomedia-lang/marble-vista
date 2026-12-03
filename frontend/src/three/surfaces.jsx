import { Suspense, useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

export function PlainSurface({ rotation, position, args, color = '#c8b89a' }) {
  return (
    <mesh rotation={rotation} position={position} receiveShadow>
      <planeGeometry args={args} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.04} />
    </mesh>
  )
}

function TexturedSurface({ url, rotation, position, args, repeatX = 3, repeatY = 3 }) {
  const rawTexture = useTexture(url)
  // Clone so each surface owns its own texture instance — prevents shared-URL mutation
  // (useTexture caches by URL; mutating repeat/wrap on the cache affects every surface using the same URL)
  const texture = useMemo(() => {
    const t = rawTexture.clone()
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(repeatX, repeatY)
    t.anisotropy = 8
    t.needsUpdate = true
    return t
  }, [rawTexture, repeatX, repeatY])
  return (
    <mesh rotation={rotation} position={position} receiveShadow>
      <planeGeometry args={args} />
      <meshStandardMaterial map={texture} roughness={0.35} metalness={0.05} />
    </mesh>
  )
}

export function Surface({ url, rotation, position, args, repeatX = 3, repeatY = 3, plainColor }) {
  if (!url) return <PlainSurface rotation={rotation} position={position} args={args} color={plainColor} />
  return (
    <Suspense fallback={<PlainSurface rotation={rotation} position={position} args={args} color={plainColor} />}>
      <TexturedSurface url={url} rotation={rotation} position={position} args={args} repeatX={repeatX} repeatY={repeatY} />
    </Suspense>
  )
}

export function SkirtingBoards() {
  const mat = <meshStandardMaterial color="#c9a84c" roughness={0.6} metalness={0.3} />
  return (
    <group>
      <mesh position={[0, 0.06, -4.45]}><boxGeometry args={[9, 0.12, 0.05]} />{mat}</mesh>
      <mesh position={[-4.45, 0.06, 0]}><boxGeometry args={[0.05, 0.12, 9]} />{mat}</mesh>
      <mesh position={[4.45, 0.06, 0]}><boxGeometry args={[0.05, 0.12, 9]} />{mat}</mesh>
    </group>
  )
}
