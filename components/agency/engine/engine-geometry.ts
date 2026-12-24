import * as THREE from 'three'
import { ENGINE_ART } from './engine-art'

export type FilamentFamily = 'primary' | 'secondary' | 'micro'

export type FormationFrame = {
  u: number
  position: THREE.Vector3
  tangent: THREE.Vector3
  normal: THREE.Vector3
  binormal: THREE.Vector3
  halfHeight: number
  halfDepth: number
}

function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

function lerpTable(table: ReadonlyArray<readonly [number, number]>, x: number) {
  if (x <= table[0][0]) return table[0][1]
  for (let i = 1; i < table.length; i += 1) {
    if (x <= table[i][0]) {
      const [x0, y0] = table[i - 1]
      const [x1, y1] = table[i]
      const t = (x - x0) / Math.max(x1 - x0, 1e-6)
      return THREE.MathUtils.lerp(y0, y1, t)
    }
  }
  return table[table.length - 1][1]
}

export function screenToWorld(
  x: number,
  y: number,
  aspect: number,
  compact: boolean,
) {
  const camera = compact ? ENGINE_ART.camera.compact : ENGINE_ART.camera.desktop
  const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.z
  const halfW = halfH * aspect
  return new THREE.Vector3((x * 2 - 1) * halfW, camera.y + (1 - y * 2) * halfH, 0)
}

export function createFormationSpine(compact: boolean, aspect: number) {
  const source = compact ? ENGINE_ART.compactSpine : ENGINE_ART.spine
  const points = source.map(([x, y], index) => {
    const point = screenToWorld(x, y, aspect, compact)
    const depth = Math.sin((index / Math.max(source.length - 1, 1)) * Math.PI) * (compact ? 0.08 : 0.14)
    point.z = depth - 0.04
    return point
  })
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.35)
  curve.arcLengthDivisions = compact ? 280 : 480
  return curve
}

export function bandHalfHeight(u: number, compact: boolean, aspect: number) {
  const screenX = THREE.MathUtils.lerp(-0.08, 1.08, u)
  const band = lerpTable(ENGINE_ART.band, THREE.MathUtils.clamp(screenX, 0, 1))
  const camera = compact ? ENGINE_ART.camera.compact : ENGINE_ART.camera.desktop
  const fullH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.z
  return Math.max(band * fullH * 0.5, compact ? 0.16 : 0.22)
}

export function buildFormationFrames(
  curve: THREE.CatmullRomCurve3,
  samples: number,
  compact: boolean,
  aspect: number,
) {
  const frames: FormationFrame[] = []
  let tangent = curve.getTangentAt(0).normalize()
  let normal = new THREE.Vector3(0, 1, 0)
  normal.addScaledVector(tangent, -normal.dot(tangent)).normalize()
  let binormal = new THREE.Vector3().crossVectors(tangent, normal).normalize()

  for (let i = 0; i <= samples; i += 1) {
    const u = i / samples
    const nextTangent = curve.getTangentAt(u).normalize()
    const axis = new THREE.Vector3().crossVectors(tangent, nextTangent)
    const axisLength = axis.length()
    if (axisLength > 1e-6) {
      axis.multiplyScalar(1 / axisLength)
      const angle = Math.acos(THREE.MathUtils.clamp(tangent.dot(nextTangent), -1, 1))
      normal.applyAxisAngle(axis, angle)
      binormal.applyAxisAngle(axis, angle)
    }
    tangent = nextTangent
    normal.addScaledVector(tangent, -normal.dot(tangent)).normalize()
    binormal.crossVectors(tangent, normal).normalize()
    normal.crossVectors(binormal, tangent).normalize()

    const roll = THREE.MathUtils.degToRad(ENGINE_ART.rollDeg) * Math.sin(u * Math.PI)
    const cos = Math.cos(roll)
    const sin = Math.sin(roll)
    const rolledNormal = normal.clone().multiplyScalar(cos).addScaledVector(binormal, sin)
    const rolledBinormal = binormal.clone().multiplyScalar(cos).addScaledVector(normal, -sin)
    const halfHeight = bandHalfHeight(u, compact, aspect)

    frames.push({
      u,
      position: curve.getPointAt(u),
      tangent: tangent.clone(),
      normal: rolledNormal,
      binormal: rolledBinormal,
      halfHeight,
      halfDepth: halfHeight * ENGINE_ART.depthRatio,
    })
  }

  return frames
}

function frameAt(frames: FormationFrame[], u: number) {
  const scaled = THREE.MathUtils.clamp(u, 0, 1) * (frames.length - 1)
  const index = Math.min(frames.length - 2, Math.floor(scaled))
  const t = scaled - index
  const a = frames[index]
  const b = frames[index + 1]
  return {
    u,
    position: a.position.clone().lerp(b.position, t),
    tangent: a.tangent.clone().lerp(b.tangent, t).normalize(),
    normal: a.normal.clone().lerp(b.normal, t).normalize(),
    binormal: a.binormal.clone().lerp(b.binormal, t).normalize(),
    halfHeight: THREE.MathUtils.lerp(a.halfHeight, b.halfHeight, t),
    halfDepth: THREE.MathUtils.lerp(a.halfDepth, b.halfDepth, t),
  }
}

function filamentSample(index: number, total: number, family: FilamentFamily) {
  const t = total <= 1 ? 0.5 : index / (total - 1)
  const jitter = (hash(index + (family === 'primary' ? 1.1 : family === 'secondary' ? 4.7 : 8.3)) - 0.5) * (family === 'micro' ? 0.08 : 0.035)
  const centered = THREE.MathUtils.clamp((t - 0.5) * 2 + jitter, -1, 1)
  const familyBias = family === 'primary' ? 0.72 : family === 'secondary' ? 0.9 : 1
  const v = centered * familyBias
  const ellipse = Math.sqrt(Math.max(0, 1 - v * v * 0.78))
  const layer = family === 'primary' ? (index % 2 === 0 ? 0.42 : -0.28) : family === 'secondary' ? (index % 3 === 0 ? 0.86 : index % 3 === 1 ? -0.62 : 0.18) : hash(index + 2.4) * 1.6 - 0.8
  const depth = layer * ellipse
  const camber = (0.5 - Math.abs(centered)) * (family === 'primary' ? 0.1 : 0.05)
  return { v, depth: depth + camber }
}

export function createFilamentGeometry(
  frames: FormationFrame[],
  index: number,
  total: number,
  family: FilamentFamily,
  segments: number,
) {
  const sample = filamentSample(index, total, family)
  const halfWidth = ENGINE_ART.widths[family]
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let i = 0; i <= segments; i += 1) {
    const u = i / segments
    const frame = frameAt(frames, u)
    const center = frame.position
      .clone()
      .addScaledVector(frame.normal, frame.halfHeight * sample.v)
      .addScaledVector(frame.binormal, frame.halfDepth * sample.depth)
    const side = frame.normal.clone().multiplyScalar(halfWidth)
    positions.push(center.x + side.x, center.y + side.y, center.z + side.z)
    positions.push(center.x - side.x, center.y - side.y, center.z - side.z)
    uvs.push(u, 1, u, 0)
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
