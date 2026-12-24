import * as THREE from 'three'

export type FinSpec = {
  length: number
  height: number
  thickness: number
  sweep: number
  twist: number
  taper: number
  rise: number
}

export const FIN_SPECS: FinSpec[] = [
  { length: 2.95, height: 0.46, thickness: 0.048, sweep: 0.34, twist: 0.16, taper: 0.55, rise: 0.12 },
  { length: 2.78, height: 0.42, thickness: 0.044, sweep: 0.36, twist: 0.2, taper: 0.57, rise: 0.13 },
  { length: 2.6, height: 0.38, thickness: 0.04, sweep: 0.38, twist: 0.24, taper: 0.59, rise: 0.14 },
  { length: 2.4, height: 0.34, thickness: 0.036, sweep: 0.34, twist: 0.28, taper: 0.61, rise: 0.13 },
  { length: 2.16, height: 0.3, thickness: 0.032, sweep: 0.3, twist: 0.32, taper: 0.63, rise: 0.11 },
]

function bendBlade(geometry: THREE.BufferGeometry, spec: FinSpec) {
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const u = THREE.MathUtils.clamp(x / spec.length, 0, 1)
    const sweep = spec.sweep * Math.sin(u * Math.PI)
    const drop = spec.rise * u * u
    const twist = spec.twist * u
    const y2 = y + sweep - drop
    const z2 = z * Math.cos(twist) - y2 * Math.sin(twist) * 0.42
    const y3 = y2 * Math.cos(twist * 0.18)
    position.setXYZ(i, x - spec.length * 0.42, y3, z2)
  }
  position.needsUpdate = true
  geometry.computeVertexNormals()
}

export function createOpticalFinGeometry(spec: FinSpec, curveSegments = 28) {
  const shape = new THREE.Shape()
  const length = spec.length
  const height = spec.height
  shape.moveTo(0, -height * 0.3)
  shape.bezierCurveTo(length * 0.16, height * 0.95, length * 0.58, height * 0.82, length, height * 0.1)
  shape.bezierCurveTo(length * 0.72, -height * 0.06, length * 0.3, -height * 0.46, 0, -height * 0.3)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: spec.thickness,
    bevelEnabled: true,
    bevelThickness: spec.thickness * 0.32,
    bevelSize: spec.thickness * 0.24,
    bevelSegments: 3,
    curveSegments,
    steps: 1,
  })
  geometry.translate(0, 0, -spec.thickness / 2)
  bendBlade(geometry, spec)
  return geometry
}

export function createChannelGeometry(spec: FinSpec) {
  const curve = new THREE.CatmullRomCurve3(
    Array.from({ length: 9 }, (_, index) => {
      const u = index / 8
      const x = u * spec.length - spec.length * 0.42
      const y =
        spec.sweep * Math.sin(u * Math.PI) -
        spec.rise * u * u +
        spec.height * (0.18 - u * 0.12)
      const z = Math.sin(spec.twist * u) * 0.04
      return new THREE.Vector3(x, y, z)
    }),
  )
  return new THREE.TubeGeometry(curve, 48, spec.thickness * 0.18, 8, false)
}

export function createSpineGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.38, -0.42, -0.04),
    new THREE.Vector3(-0.7, -0.36, 0.0),
    new THREE.Vector3(0.05, -0.26, 0.03),
    new THREE.Vector3(0.78, -0.18, 0.02),
    new THREE.Vector3(1.48, -0.12, -0.01),
  ])
  return new THREE.TubeGeometry(curve, 56, 0.034, 12, false)
}

export function createFocusGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(-0.16, 0)
  shape.quadraticCurveTo(-0.04, 0.09, 0.12, 0.05)
  shape.quadraticCurveTo(0.2, 0, 0.12, -0.05)
  shape.quadraticCurveTo(-0.04, -0.09, -0.16, 0)
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 16,
  })
  geometry.translate(0, 0, -0.04)
  return geometry
}

function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

export function createStrandCurve(index: number, total: number, dominant: boolean) {
  const t = total <= 1 ? 0.5 : index / (total - 1)
  const spread = dominant ? 0.28 : 0.5
  const y0 = (t - 0.5) * spread + (hash(index + 3.1) - 0.5) * (dominant ? 0.04 : 0.08)
  const z0 = (hash(index + 8.7) - 0.5) * (dominant ? 0.22 : 0.4)
  const y1 = y0 * 0.45 + 0.03
  const z1 = z0 * 0.4

  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.18, y0 + 0.14, z0),
    new THREE.Vector3(-0.72, y0 * 0.8 + 0.09, z0 * 0.75),
    new THREE.Vector3(-0.28, y1, z1),
    new THREE.Vector3(0.52, y1 * 0.5 + 0.02, z1 * 0.45),
    new THREE.Vector3(1.18, 0.02, 0.01),
    new THREE.Vector3(1.52, 0.01, 0),
  ])
}

export function createStrandGeometry(
  index: number,
  total: number,
  dominant: boolean,
  tubular = 56,
) {
  const radius = dominant ? 0.008 : 0.0026
  return new THREE.TubeGeometry(createStrandCurve(index, total, dominant), tubular, radius, 5, false)
}
