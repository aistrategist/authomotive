export const strandVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const strandFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uIntensity;
  uniform float uSpeed;
  uniform float uOffset;
  uniform vec3 uColor;
  uniform vec3 uHot;
  varying vec2 vUv;
  varying vec3 vWorld;

  void main() {
    float along = vUv.x;
    float radial = abs(vUv.y - 0.5) * 2.0;
    float core = pow(1.0 - smoothstep(0.0, 1.0, radial), 1.35);
    float travel = fract(along * 1.05 - uTime * uSpeed + uOffset);
    float pulse = smoothstep(0.0, 0.06, travel) * (1.0 - smoothstep(0.08, 0.22, travel));
    float reveal = smoothstep(0.0, 0.22, uReveal) * (1.0 - smoothstep(uReveal + 0.02, uReveal + 0.18, along));
    float fade = smoothstep(0.0, 0.04, along) * (1.0 - smoothstep(0.9, 1.0, along));
    vec3 color = mix(uColor, uHot, pulse * 0.9 + along * 0.22);
    float leftFade = mix(0.12, 1.0, smoothstep(-2.6, 0.2, vWorld.x));
    float alpha = core * fade * reveal * leftFade * uIntensity * (0.72 + pulse * 0.9);
    gl_FragColor = vec4(color, alpha);
  }
`

export const glassVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`

export const glassFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uEdge;
  uniform vec3 uEmit;
  uniform float uReveal;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vView);
    float ndv = abs(dot(N, V));
    float fresnel = pow(1.0 - ndv, 2.8);
    float rim = pow(1.0 - ndv, 1.25);
    float travel = fract(vUv.x * 1.2 - uTime * 0.06);
    float pulse = smoothstep(0.0, 0.08, travel) * smoothstep(0.26, 0.1, travel);
    vec3 body = uColor * (0.09 + 0.16 * ndv);
    vec3 color = body;
    color += uEdge * fresnel * 1.55;
    color += uEmit * (fresnel * 0.34 + pulse * 0.18) * uReveal;
    color += vec3(1.0, 0.94, 0.84) * rim * 0.18;
    float alpha = (0.12 + fresnel * 0.78) * (0.64 + 0.36 * uReveal);
    gl_FragColor = vec4(color, alpha);
  }
`

export const channelVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`

export const channelFragmentShader = /* glsl */ `
  uniform float uReveal;
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.0);
    float travel = fract(vUv.x * 1.35 - uTime * 0.09);
    float pulse = smoothstep(0.0, 0.1, travel) * smoothstep(0.3, 0.12, travel);
    float body = 0.28 + 0.62 * smoothstep(0.02, 0.75, vUv.x);
    vec3 color = uColor * (body + pulse * 0.8) + vec3(1.0, 0.88, 0.7) * fresnel * 0.4;
    gl_FragColor = vec4(color, (0.34 + fresnel * 0.42) * uReveal);
  }
`
