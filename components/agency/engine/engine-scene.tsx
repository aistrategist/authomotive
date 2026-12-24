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

const FIN_Z = [-0.52, -0.26, 0, 0.26, 0.52]
const AMBER = new THREE.Color('#FF792E')
const CHAMPAGNE = new THREE.Color('#FFD6AA')
const VIOLET = new THREE.Color('#8055F6')
const ICE = new THREE.Color('#8DBFFF')

function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.damp(current, target, lambda, dt)
}

export function EngineScene({ compact, reduced, paused, pointer, scrollFade }: EngineSceneProps) {
  const sculpture = useRef<THREE.Group>(null)
  const field = useRef<THREE.Group>(null)
  const focus = useRef<THREE.Mesh>(null)
  const intro = useRef(reduced ? 1 : 0)
  const elapsed = useRef(0)
  const { camera, size } = useThree()
  const curveSegments = compact ? 20 : 40
  const dominantCount = compact ? 4 : 5
  const fineCount = compact ? 10 : 18

  const fins = useMemo(
    () => FIN_SPECS.map((spec) => createOpticalFinGeometry(spec, curveSegments)),
    [curveSegments],
  )
  const channels = useMemo(() => FIN_SPECS.map((spec) => createChannelGeometry(spec)), [])
  const spine = useMemo(() => createSpineGeometry(), [])
  const focusGeo = useMemo(() => createFocusGeometry(), [])
  const dominantStrands = useMemo(
    () =>
      Array.from({ length: dominantCount }, (_, index) =>
        createStrandGeometry(index, dominantCount, true, compact, compact ? 48 : 96),
      ),
    [compact, dominantCount],
  )
  const fineStrands = useMemo(
    () =>
      Array.from({ length: fineCount }, (_, index) =>
        createStrandGeometry(index, fineCount, false, compact, compact ? 36 : 72),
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
        depthTest: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: reduced ? 1 : 0.18 },
          uIntensity: { value: dominant ? 1.35 : 0.78 },
          uSpeed: { value: dominant ? 0.09 : 0.055 },
          uOffset: { value: index * 0.11 },
          uColor: { value: dominant ? CHAMPAGNE.clone() : ICE.clone().lerp(CHAMPAGNE, 0.4) },
          uHot: { value: AMBER.clone() },
        },
      })
    return {
      dominant: Array.from({ length: dominantCount }, (_, index) => make(true, index)),
      fine: Array.from({ length: fineCount }, (_, index) => make(false, index + 8)),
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
              uColor: { value: index === 4 ? AMBER.clone() : CHAMPAGNE.clone().lerp(VIOLET, index * 0.05) },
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
              uColor: { value: new THREE.Color(index === 4 ? '#F6E6D0' : '#D7E4F2') },
              uEdge: { value: index > 2 ? CHAMPAGNE.clone() : ICE.clone().lerp(CHAMPAGNE, 0.42) },
              uEmit: { value: index === 4 ? AMBER.clone() : CHAMPAGNE.clone() },
              uReveal: { value: reduced ? 1 : 0.22 },
              uTime: { value: 0 },
            },
          }),
      ),
    [reduced],
  )

  useFrame((_, dt) => {
    const delta = Math.min(dt, 0.05)
    if (!paused && !reduced) elapsed.current += delta
    if (!reduced) intro.current = Math.min(1, intro.current + delta / 4.2)

    const t = elapsed.current
    const reveal = reduced ? 1 : intro.current
    const fade = scrollFade.current

    strandMats.dominant.forEach((mat) => {
      mat.uniforms.uTime.value = t
      mat.uniforms.uReveal.value = reveal
      mat.uniforms.uIntensity.value = (1.05 + reveal * 0.4) * fade
    })
    strandMats.fine.forEach((mat) => {
      mat.uniforms.uTime.value = t
      mat.uniforms.uReveal.value = reveal
      mat.uniforms.uIntensity.value = (0.55 + reveal * 0.32) * fade
    })
    channelMats.forEach((mat, index) => {
      const local = THREE.MathUtils.clamp((reveal - index * 0.07) / 0.7, 0, 1)
      mat.uniforms.uTime.value = t
      mat.uniforms.uReveal.value = local * fade
    })
    glassMats.forEach((mat, index) => {
      const local = THREE.MathUtils.clamp((reveal - index * 0.06) / 0.74, 0, 1)
      mat.uniforms.uTime.value = t
      mat.uniforms.uReveal.value = local * fade
    })

    if (sculpture.current) {
      const aspect = size.width / Math.max(size.height, 1)
      const wide = THREE.MathUtils.clamp((aspect - 1.45) / 0.55, 0, 1)
      const targetX = compact || reduced ? 0 : pointer.current.y * 0.035
      const targetY = compact || reduced ? 0 : pointer.current.x * 0.05
      sculpture.current.rotation.x = damp(sculpture.current.rotation.x, 0.12 + targetX, 4.4, delta)
      sculpture.current.rotation.y = damp(sculpture.current.rotation.y, -0.18 + targetY, 4.4, delta)
      sculpture.current.position.x = damp(
        sculpture.current.position.x,
        compact ? 0.02 : THREE.MathUtils.lerp(1.08, 0.48, wide),
        3.4,
        delta,
      )
    }

    if (field.current && !compact && !reduced) {
      field.current.rotation.y = damp(field.current.rotation.y, pointer.current.x * 0.02, 3.2, delta)
      field.current.rotation.x = damp(field.current.rotation.x, pointer.current.y * 0.015, 3.2, delta)
    }

    if (focus.current) {
      const material = focus.current.material as THREE.MeshPhysicalMaterial
      material.emissiveIntensity = (0.7 + reveal * 1.7) * fade
    }

    camera.position.x = damp(camera.position.x, compact ? 0.05 : 0.0, 3, delta)
    camera.position.z = damp(camera.position.z, compact ? 5.15 : 6.15, 3, delta)
  })

  return (
    <>
      <color attach="background" args={['#07090D']} />
      <fog attach="fog" args={['#07090D', 8.5, 16]} />
      <ambientLight intensity={0.16} />
      <directionalLight position={[4.2, 2.8, 3.4]} intensity={1.45} color="#FFD6AA" />
      <directionalLight position={[-3.4, 1.4, -1.8]} intensity={0.5} color="#8DBFFF" />
      <pointLight position={[1.7, 0.02, 0.25]} intensity={2.1} color="#FF792E" distance={4.2} />
      <Environment resolution={compact ? 64 : 256} frames={1}>
        <Lightformer intensity={3.6} position={[5, 2.4, 3.2]} scale={[8, 2.4, 1]} color="#FFF4E4" />
        <Lightformer intensity={1.5} position={[-4, 1.6, -2.2]} scale={[5, 3, 1]} color="#8DBFFF" />
        <Lightformer intensity={2} position={[1.8, -2.2, 2.6]} scale={[6, 1.5, 1]} color="#FF792E" />
        <Lightformer intensity={0.7} position={[0, 3.2, -3.2]} scale={[7, 1, 1]} color="#8055F6" />
      </Environment>

      <group ref={field}>
        {dominantStrands.map((geometry, index) => (
          <mesh key={`d-${index}`} geometry={geometry} material={strandMats.dominant[index]} renderOrder={3} />
        ))}
        {fineStrands.map((geometry, index) => (
          <mesh key={`f-${index}`} geometry={geometry} material={strandMats.fine[index]} renderOrder={2} />
        ))}
      </group>

      <group
        ref={sculpture}
        position={compact ? [0.08, -0.08, 0] : [0.92, 0.02, 0]}
        rotation={[0.12, -0.18, -0.02]}
        scale={compact ? 1.18 : 0.98}
      >
        <mesh geometry={spine}>
          <meshPhysicalMaterial color="#141820" metalness={0.9} roughness={0.2} envMapIntensity={1} />
        </mesh>

        {fins.map((geometry, index) => (
          <mesh
            key={`fin-${index}`}
            geometry={geometry}
            material={glassMats[index]}
            position={[index * 0.018, 0.018 * index, FIN_Z[index]]}
            rotation={[0.03 * (index - 2), 0.08 * (index - 2), -0.025 * index]}
          />
        ))}

        {channels.map((geometry, index) => (
          <mesh
            key={`ch-${index}`}
            geometry={geometry}
            material={channelMats[index]}
            position={[index * 0.018, 0.018 * index, FIN_Z[index]]}
            rotation={[0.03 * (index - 2), 0.08 * (index - 2), -0.025 * index]}
          />
        ))}

        <mesh ref={focus} geometry={focusGeo} position={[1.78, 0.02, 0]} rotation={[0, 0.18, 0]}>
          <meshPhysicalMaterial
            color="#FFE7C8"
            emissive="#FF792E"
            emissiveIntensity={1}
            roughness={0.1}
            transmission={0.5}
            thickness={0.42}
            ior={1.5}
            clearcoat={0.7}
          />
        </mesh>
      </group>
    </>
  )
}
