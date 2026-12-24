'use client'

import { useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import {
  FIN_SPECS,
  createChannelGeometry,
  createFocusGeometry,
  createOpticalFinGeometry,
  createSpineGeometry,
  createStrandGeometry,
} from './engine-geometry'
import {
  channelFragmentShader,
  channelVertexShader,
  glassFragmentShader,
  glassVertexShader,
  strandFragmentShader,
  strandVertexShader,
} from './engine-shaders'

type EngineSceneProps = {
  compact: boolean
  reduced: boolean
  paused: boolean
  pointer: MutableRefObject<{ x: number; y: number }>
  scrollFade: MutableRefObject<number>
}

const FIN_Z = [-0.46, -0.23, 0, 0.23, 0.46]
const AMBER = new THREE.Color('#FF792E')
const CHAMPAGNE = new THREE.Color('#FFD6AA')
const VIOLET = new THREE.Color('#8055F6')
const ICE = new THREE.Color('#8DBFFF')

function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.damp(current, target, lambda, dt)
}

export function EngineScene({ compact, reduced, paused, pointer, scrollFade }: EngineSceneProps) {
  const group = useRef<THREE.Group>(null)
  const focus = useRef<THREE.Mesh>(null)
  const intro = useRef(reduced ? 1 : 0)
  const elapsed = useRef(0)
  const { camera } = useThree()
  const curveSegments = compact ? 16 : 28
  const dominantCount = compact ? 4 : 5
  const fineCount = compact ? 7 : 10

  const fins = useMemo(
    () => FIN_SPECS.map((spec) => createOpticalFinGeometry(spec, curveSegments)),
    [curveSegments],
  )
  const channels = useMemo(
    () => FIN_SPECS.map((spec) => createChannelGeometry(spec)),
    [],
  )
  const spine = useMemo(() => createSpineGeometry(), [])
  const focusGeo = useMemo(() => createFocusGeometry(), [])
  const dominantStrands = useMemo(
    () =>
      Array.from({ length: dominantCount }, (_, index) =>
        createStrandGeometry(index, dominantCount, true, compact ? 40 : 72),
      ),
    [compact, dominantCount],
  )
  const fineStrands = useMemo(
    () =>
      Array.from({ length: fineCount }, (_, index) =>
        createStrandGeometry(index, fineCount, false, compact ? 28 : 48),
      ),
    [compact, fineCount],
  )

  const strandMats = useMemo(() => {
    const make = (dominant: boolean, index: number) =>
      new THREE.ShaderMaterial({
        vertexShader: strandVertexShader,
        fragmentShader: strandFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: reduced ? 1 : 0.2 },
          uIntensity: { value: dominant ? 1 : 0.55 },
          uSpeed: { value: dominant ? 0.11 : 0.07 },
          uOffset: { value: index * 0.13 },
          uColor: { value: dominant ? CHAMPAGNE.clone() : ICE.clone().lerp(CHAMPAGNE, 0.35) },
          uHot: { value: AMBER.clone() },
        },
      })
    return {
      dominant: Array.from({ length: dominantCount }, (_, index) => make(true, index)),
      fine: Array.from({ length: fineCount }, (_, index) => make(false, index + 9)),
    }
  }, [dominantCount, fineCount, reduced])

  const channelMats = useMemo(
    () =>
      FIN_SPECS.map(
        (_, index) =>
          new THREE.ShaderMaterial({
            vertexShader: channelVertexShader,
            fragmentShader: channelFragmentShader,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            uniforms: {
              uReveal: { value: reduced ? 1 : 0.15 },
              uTime: { value: 0 },
              uColor: { value: index === 4 ? AMBER.clone() : CHAMPAGNE.clone().lerp(VIOLET, index * 0.06) },
            },
          }),
      ),
    [reduced],
  )

  const glassMats = useMemo(
    () =>
      FIN_SPECS.map(
        (_, index) =>
          new THREE.ShaderMaterial({
            vertexShader: glassVertexShader,
            fragmentShader: glassFragmentShader,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            uniforms: {
              uColor: { value: new THREE.Color(index === 4 ? '#F4E4CF' : '#D5E2F0') },
              uEdge: { value: index > 2 ? CHAMPAGNE.clone() : ICE.clone().lerp(CHAMPAGNE, 0.35) },
              uEmit: { value: index === 4 ? AMBER.clone() : CHAMPAGNE.clone() },
              uReveal: { value: reduced ? 1 : 0.2 },
              uTime: { value: 0 },
            },
          }),
      ),
    [reduced],
  )

  useFrame((_, dt) => {
    const delta = Math.min(dt, 0.05)
    if (!paused && !reduced) elapsed.current += delta
    if (!reduced) intro.current = Math.min(1, intro.current + delta / 4.4)

    const t = elapsed.current
    const reveal = reduced ? 1 : intro.current
    const fade = scrollFade.current

    strandMats.dominant.forEach((mat) => {
      mat.uniforms.uTime.value = t
      mat.uniforms.uReveal.value = reveal
      mat.uniforms.uIntensity.value = (0.55 + reveal * 0.55) * fade
    })
    strandMats.fine.forEach((mat) => {
      mat.uniforms.uTime.value = t
      mat.uniforms.uReveal.value = reveal
      mat.uniforms.uIntensity.value = (0.28 + reveal * 0.32) * fade
    })
    channelMats.forEach((mat, index) => {
      const local = THREE.MathUtils.clamp((reveal - index * 0.08) / 0.7, 0, 1)
      mat.uniforms.uTime.value = t
      mat.uniforms.uReveal.value = local * fade
    })
    glassMats.forEach((mat, index) => {
      const local = THREE.MathUtils.clamp((reveal - index * 0.07) / 0.72, 0, 1)
      mat.uniforms.uTime.value = t
      mat.uniforms.uReveal.value = local * fade
    })

    if (group.current) {
      const targetX = compact || reduced ? 0 : pointer.current.y * 0.045
      const targetY = compact || reduced ? 0 : pointer.current.x * 0.06
      group.current.rotation.x = damp(group.current.rotation.x, 0.12 + targetX, 4.2, delta)
      group.current.rotation.y = damp(group.current.rotation.y, -0.42 + targetY, 4.2, delta)
      group.current.position.y = damp(group.current.position.y, compact ? -0.08 : -0.02, 3, delta)
    }

    if (focus.current) {
      const material = focus.current.material as THREE.MeshPhysicalMaterial
            material.emissiveIntensity = (0.55 + reveal * 1.55) * fade
    }

    const targetZ = compact ? 5.4 : 4.55
    camera.position.x = damp(camera.position.x, compact ? 0.15 : 0.28, 3, delta)
    camera.position.z = damp(camera.position.z, targetZ, 3, delta)
  })

  return (
    <>
      <color attach="background" args={['#07090D']} />
      <fog attach="fog" args={['#07090D', 6.5, 12]} />
      <ambientLight intensity={0.18} />
      <directionalLight position={[3.4, 2.6, 3.2]} intensity={1.35} color="#FFD6AA" />
      <directionalLight position={[-2.8, 1.2, -1.6]} intensity={0.55} color="#8DBFFF" />
      <pointLight position={[1.55, 0.04, 0.2]} intensity={1.8} color="#FF792E" distance={3.2} />
      <Environment resolution={compact ? 64 : 128} frames={1}>
        <Lightformer intensity={3.2} position={[4, 2.2, 3]} scale={[7, 2.2, 1]} color="#FFF4E4" />
        <Lightformer intensity={1.4} position={[-3.5, 1.4, -2]} scale={[4, 3, 1]} color="#8DBFFF" />
        <Lightformer intensity={1.8} position={[1.5, -2, 2.4]} scale={[5, 1.4, 1]} color="#FF792E" />
        <Lightformer intensity={0.8} position={[0, 3, -3]} scale={[6, 1, 1]} color="#8055F6" />
      </Environment>

      <group
        ref={group}
        position={compact ? [0.02, -0.06, 0] : [1.08, -0.06, 0]}
        rotation={[0.12, -0.42, -0.08]}
        scale={compact ? 0.84 : 1.02}
      >
        {dominantStrands.map((geometry, index) => (
          <mesh key={`d-${index}`} geometry={geometry} material={strandMats.dominant[index]} />
        ))}
        {fineStrands.map((geometry, index) => (
          <mesh key={`f-${index}`} geometry={geometry} material={strandMats.fine[index]} />
        ))}

        <mesh geometry={spine}>
          <meshPhysicalMaterial color="#151922" metalness={0.88} roughness={0.22} envMapIntensity={0.9} />
        </mesh>

        {fins.map((geometry, index) => (
          <mesh
            key={`fin-${index}`}
            geometry={geometry}
            material={glassMats[index]}
            position={[index * 0.02, 0.02 * index, FIN_Z[index]]}
            rotation={[0.04 * (index - 2), 0.1 * (index - 2), -0.03 * index]}
          />
        ))}

        {channels.map((geometry, index) => (
          <mesh
            key={`ch-${index}`}
            geometry={geometry}
            material={channelMats[index]}
            position={[index * 0.02, 0.02 * index, FIN_Z[index]]}
            rotation={[0.04 * (index - 2), 0.1 * (index - 2), -0.03 * index]}
          />
        ))}

        <mesh ref={focus} geometry={focusGeo} position={[1.52, 0.02, 0]} rotation={[0, 0.2, 0]}>
          <meshPhysicalMaterial
            color="#FFE7C8"
            emissive="#FF792E"
            emissiveIntensity={0.8}
            roughness={0.12}
            transmission={0.55}
            thickness={0.4}
            ior={1.5}
            clearcoat={0.6}
          />
        </mesh>
      </group>
    </>
  )
}
