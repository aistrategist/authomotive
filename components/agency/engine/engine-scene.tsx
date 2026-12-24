'use client'

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ENGINE_ART } from './engine-art'
import {
  buildFormationFrames,
  createFilamentGeometry,
  createFormationSpine,
  type FilamentFamily,
} from './engine-geometry'
import { strandFragmentShader, strandVertexShader } from './engine-shaders'

type EngineSceneProps = {
  compact: boolean
  reduced: boolean
  paused: boolean
  pointer: MutableRefObject<{ x: number; y: number }>
  scrollFade: MutableRefObject<number>
  copyRect: MutableRefObject<{ minX: number; minY: number; maxX: number; maxY: number }>
}

function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.damp(current, target, lambda, dt)
}

function familyColor(family: FilamentFamily, index: number) {
  if (family === 'primary') return new THREE.Color(index % 3 === 0 ? ENGINE_ART.colors.primaryHot : ENGINE_ART.colors.primary)
  if (family === 'secondary') {
    return new THREE.Color(index % 5 === 0 ? ENGINE_ART.colors.violet : index % 2 === 0 ? ENGINE_ART.colors.secondary : ENGINE_ART.colors.ember)
  }
  return new THREE.Color(index % 4 === 0 ? ENGINE_ART.colors.violet : ENGINE_ART.colors.micro)
}

export function EngineScene({ compact, reduced, paused, pointer, scrollFade, copyRect }: EngineSceneProps) {
  const formation = useRef<THREE.Group>(null)
  const intro = useRef(reduced ? 1 : 0)
  const elapsed = useRef(0)
  const { camera, size } = useThree()
  const aspect = size.width / Math.max(size.height, 1)
  const samples = compact ? 120 : 200
  const counts = compact ? ENGINE_ART.counts.compact : ENGINE_ART.counts.desktop

  const frames = useMemo(() => {
    const spine = createFormationSpine(compact, aspect)
    return buildFormationFrames(spine, samples, compact, aspect)
  }, [aspect, compact, samples])

  const families = useMemo(() => {
    const make = (family: FilamentFamily, count: number, segments: number) =>
      Array.from({ length: count }, (_, index) => createFilamentGeometry(frames, index, count, family, segments))
    return {
      primary: make('primary', counts.primary, compact ? 80 : 160),
      secondary: make('secondary', counts.secondary, compact ? 64 : 130),
      micro: make('micro', counts.micro, compact ? 48 : 100),
    }
  }, [compact, counts.micro, counts.primary, counts.secondary, frames])

  const materials = useMemo(() => {
    const make = (family: FilamentFamily, count: number) =>
      Array.from({ length: count }, (_, index) => {
        const color = familyColor(family, index)
        return new THREE.ShaderMaterial({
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
            uIntensity: { value: ENGINE_ART.intensity[family] },
            uSpeed: { value: ENGINE_ART.speed[family] },
            uOffset: { value: index * (family === 'primary' ? 0.07 : 0.031) },
            uColor: { value: color },
            uHot: { value: new THREE.Color(ENGINE_ART.colors.primaryHot) },
            uViolet: { value: new THREE.Color(ENGINE_ART.colors.violet) },
            uCopy: { value: new THREE.Vector4(-10, -10, -10, -10) },
            uCopyFeather: { value: 0.18 },
          },
        })
      })
    return {
      primary: make('primary', counts.primary),
      secondary: make('secondary', counts.secondary),
      micro: make('micro', counts.micro),
    }
  }, [counts.micro, counts.primary, counts.secondary, reduced])

  useEffect(() => {
    return () => {
      ;[...families.primary, ...families.secondary, ...families.micro].forEach((geometry) => geometry.dispose())
      ;[...materials.primary, ...materials.secondary, ...materials.micro].forEach((material) => material.dispose())
    }
  }, [families, materials])

  useFrame((_, dt) => {
    const delta = Math.min(dt, 0.05)
    if (!paused && !reduced) elapsed.current += delta
    if (!reduced) intro.current = Math.min(1, intro.current + delta / 3.6)

    const t = elapsed.current
    const reveal = reduced ? 1 : intro.current
    const fade = scrollFade.current
    const copy = copyRect.current

    const apply = (list: THREE.ShaderMaterial[], family: FilamentFamily) => {
      list.forEach((mat) => {
        mat.uniforms.uTime.value = t
        mat.uniforms.uReveal.value = reveal
        mat.uniforms.uIntensity.value = ENGINE_ART.intensity[family] * fade * (compact ? 1.18 : 1)
        mat.uniforms.uCopy.value.set(copy.minX, copy.minY, copy.maxX, copy.maxY)
      })
    }
    apply(materials.primary, 'primary')
    apply(materials.secondary, 'secondary')
    apply(materials.micro, 'micro')

    if (formation.current) {
      const targetX = compact || reduced ? 0 : pointer.current.y * 0.02
      const targetY = compact || reduced ? 0 : pointer.current.x * 0.03
      formation.current.rotation.x = damp(formation.current.rotation.x, 0.06 + targetX, 4.4, delta)
      formation.current.rotation.y = damp(formation.current.rotation.y, -0.05 + targetY, 4.4, delta)
    }

    const cameraArt = compact ? ENGINE_ART.camera.compact : ENGINE_ART.camera.desktop
    camera.position.x = damp(camera.position.x, 0, 3, delta)
    camera.position.y = damp(camera.position.y, cameraArt.y, 3, delta)
    camera.position.z = damp(camera.position.z, cameraArt.z, 3, delta)
  })

  return (
    <>
      <color attach="background" args={[ENGINE_ART.background]} />
      <fog attach="fog" args={[ENGINE_ART.background, 10, 18]} />

      <group ref={formation}>
        {families.micro.map((geometry, index) => (
          <mesh key={`m-${index}`} geometry={geometry} material={materials.micro[index]} renderOrder={1} />
        ))}
        {families.secondary.map((geometry, index) => (
          <mesh key={`s-${index}`} geometry={geometry} material={materials.secondary[index]} renderOrder={2} />
        ))}
        {families.primary.map((geometry, index) => (
          <mesh key={`p-${index}`} geometry={geometry} material={materials.primary[index]} renderOrder={3} />
        ))}
      </group>
    </>
  )
}
