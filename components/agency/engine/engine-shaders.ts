export const strandVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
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

  void main() {
    float along = vUv.x;
    float radial = abs(vUv.y - 0.5) * 2.0;
    float core = smoothstep(1.0, 0.15, radial);
    float travel = fract(along - uTime * uSpeed + uOffset);
    float pulse = smoothstep(0.0, 0.08, travel) * smoothstep(0.28, 0.1, travel);
    float head = smoothstep(0.0, 0.18, uReveal) * smoothstep(1.05, 0.72, along - uReveal * 0.15);
    float fade = smoothstep(0.0, 0.08, along) * smoothstep(1.0, 0.86, along);
    vec3 color = mix(uColor, uHot, pulse * 0.85 + along * 0.18);
    float alpha = core * fade * head * uIntensity * (0.28 + pulse * 0.9);
    gl_FragColor = vec4(color, alpha);
  }
`

export const glassVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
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
    float fresnel = pow(1.0 - ndv, 2.6);
    float rim = pow(1.0 - ndv, 1.35);
    float channel = smoothstep(0.18, 0.0, abs(ndv - 0.22));
    float travel = fract(vUv.x * 1.15 - uTime * 0.07);
    float pulse = smoothstep(0.0, 0.1, travel) * smoothstep(0.3, 0.12, travel);
    vec3 body = uColor * (0.04 + 0.1 * ndv);
    vec3 color = body;
    color += uEdge * fresnel * 1.35;
    color += uEmit * (fresnel * 0.28 + pulse * 0.22) * uReveal;
    color += vec3(1.0, 0.93, 0.82) * rim * 0.16;
    float alpha = (0.07 + fresnel * 0.78) * (0.6 + 0.4 * uReveal);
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
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.2);
    float travel = fract(vUv.x * 1.4 - uTime * 0.08);
    float pulse = smoothstep(0.0, 0.12, travel) * smoothstep(0.34, 0.14, travel);
    float body = 0.22 + 0.55 * smoothstep(0.05, 0.7, vUv.x);
    vec3 color = uColor * (body + pulse * 0.65) + vec3(1.0, 0.86, 0.68) * fresnel * 0.35;
    gl_FragColor = vec4(color, (0.28 + fresnel * 0.4) * uReveal);
  }
`
