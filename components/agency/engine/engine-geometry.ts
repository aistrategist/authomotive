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
  { length: 3.55, height: 0.58, thickness: 0.052, sweep: 0.38, twist: 0.14, taper: 0.52, rise: 0.1 },
  { length: 3.32, height: 0.52, thickness: 0.048, sweep: 0.42, twist: 0.18, taper: 0.54, rise: 0.12 },
  { length: 3.08, height: 0.47, thickness: 0.044, sweep: 0.44, twist: 0.22, taper: 0.56, rise: 0.13 },
  { length: 2.82, height: 0.42, thickness: 0.04, sweep: 0.4, twist: 0.26, taper: 0.58, rise: 0.12 },
  { length: 2.52, height: 0.36, thickness: 0.036, sweep: 0.34, twist: 0.3, taper: 0.6, rise: 0.1 },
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
    const z2 = z * Math.cos(twist) - y2 * Math.sin(twist) * 0.28
    position.setXYZ(i, x - spec.length * 0.46, y2, z2)
  }
  position.needsUpdate = true
  geometry.computeVertexNormals()
}

export function createOpticalFinGeometry(spec: FinSpec, curveSegments = 36) {
  const shape = new THREE.Shape()
  const length = spec.length
  const height = spec.height
  shape.moveTo(0, -height * 0.22)
  shape.bezierCurveTo(length * 0.18, height * 0.78, length * 0.62, height * 0.7, length, height * 0.08)
  shape.bezierCurveTo(length * 0.7, -height * 0.04, length * 0.28, -height * 0.38, 0, -height * 0.22)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: spec.thickness,
    bevelEnabled: true,
    bevelThickness: spec.thickness * 0.38,
    bevelSize: spec.thickness * 0.28,
    bevelSegments: 4,
    curveSegments,
    steps: 1,
  })
  geometry.translate(0, 0, -spec.thickness / 2)
  bendBlade(geometry, spec)
  return geometry
}

export function createChannelGeometry(spec: FinSpec) {
  const curve = new THREE.CatmullRomCurve3(
    Array.from({ length: 12 }, (_, index) => {
      const u = index / 11
      return new THREE.Vector3(
        u * spec.length - spec.length * 0.46,
        spec.sweep * Math.sin(u * Math.PI) - spec.rise * u * u + spec.height * (0.16 - u * 0.1),
        Math.sin(spec.twist * u) * 0.03,
      )
    }),
  )
  return new THREE.TubeGeometry(curve, 72, spec.thickness * 0.16, 10, false)
}

export function createSpineGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.62, -0.38, -0.02),
    new THREE.Vector3(-0.82, -0.32, 0.01),
    new THREE.Vector3(0.02, -0.22, 0.03),
    new THREE.Vector3(0.86, -0.14, 0.02),
    new THREE.Vector3(1.68, -0.08, -0.01),
  ])
  return new THREE.TubeGeometry(curve, 80, 0.03, 14, false)
}

export function createFocusGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(-0.18, 0)
  shape.quadraticCurveTo(-0.05, 0.1, 0.14, 0.055)
  shape.quadraticCurveTo(0.24, 0, 0.14, -0.055)
  shape.quadraticCurveTo(-0.05, -0.1, -0.18, 0)
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.016,
    bevelSegments: 3,
    curveSegments: 20,
  })
  geometry.translate(0, 0, -0.045)
  return geometry
}

function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

export function createStrandCurve(index: number, total: number, dominant: boolean, compact: boolean) {
  const t = total <= 1 ? 0.5 : index / (total - 1)
  const startX = compact ? -2.6 : -4.35
  const spreadY = dominant ? 0.72 : 1.15
  const spreadZ = dominant ? 0.22 : 0.42
  const y0 = -0.82 + (t - 0.5) * spreadY + (hash(index + 2.4) - 0.5) * (dominant ? 0.05 : 0.1)
  const z0 = (hash(index + 7.1) - 0.5) * spreadZ
  const midY = y0 * 0.55 - 0.08
  const endX = compact ? 0.72 : 0.58

  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(startX, y0, z0),
    new THREE.Vector3(startX * 0.68, y0 * 0.9 - 0.04, z0 * 0.84),
    new THREE.Vector3(startX * 0.34, midY, z0 * 0.52),
    new THREE.Vector3(-0.35, midY * 0.4 - 0.02, z0 * 0.24),
    new THREE.Vector3(0.22, 0.08, 0.02),
    new THREE.Vector3(endX, 0.1, 0),
  ])
}

export function createRibbonGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  width: number,
  segments: number,
) {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
    const view = new THREE.Vector3(0.15, 0.08, 1).normalize()

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments
    const point = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t).normalize()
    const side = new THREE.Vector3().crossVectors(tangent, view)
    if (side.lengthSq() < 0.0001) side.set(0, 1, 0)
    side.normalize().multiplyScalar(width)
    positions.push(point.x + side.x, point.y + side.y, point.z + side.z)
    positions.push(point.x - side.x, point.y - side.y, point.z - side.z)
    uvs.push(t, 1, t, 0)
  }

  for (let i = 0; i < segments; i += 1) {
    const a = i * 2
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function createStrandGeometry(
  index: number,
  total: number,
  dominant: boolean,
  compact: boolean,
  segments = 80,
) {
  const width = dominant ? 0.016 : 0.0055
  return createRibbonGeometry(createStrandCurve(index, total, dominant, compact), width, segments)
}
