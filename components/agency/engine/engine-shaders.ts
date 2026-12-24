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
  uniform vec3 uViolet;
  uniform vec4 uCopy;
  uniform float uCopyFeather;
  varying vec2 vUv;
  varying vec3 vWorld;

  vec3 preserveHue(vec3 color) {
    float peak = max(color.r, max(color.g, color.b));
    return peak > 1.0 ? color / peak : color;
  }

  void main() {
    float along = vUv.x;
    float radial = abs(vUv.y - 0.5) * 2.0;
    float core = pow(1.0 - smoothstep(0.0, 1.0, radial), 1.45);
    float travel = fract(along - uTime * uSpeed + uOffset);
    float pulse = smoothstep(0.0, 0.03, travel) * (1.0 - smoothstep(0.045, 0.24, travel));
    float reveal = smoothstep(0.0, 0.16, uReveal) * (1.0 - smoothstep(uReveal + 0.01, uReveal + 0.14, along));
    float fade = smoothstep(0.0, 0.025, along) * (1.0 - smoothstep(0.975, 1.0, along));
    float crest = smoothstep(0.52, 0.68, along) * (1.0 - smoothstep(0.7, 0.86, along));
    vec3 color = mix(uColor, uHot, pulse * 0.85 + crest * 0.18);
    color = mix(color, uViolet, (1.0 - vUv.y) * 0.16);
    color = preserveHue(color);

    float copyX = smoothstep(uCopy.x - uCopyFeather, uCopy.x, vWorld.x) *
      (1.0 - smoothstep(uCopy.z, uCopy.z + uCopyFeather, vWorld.x));
    float copyY = smoothstep(uCopy.y - uCopyFeather, uCopy.y, vWorld.y) *
      (1.0 - smoothstep(uCopy.w, uCopy.w + uCopyFeather, vWorld.y));
    float copyMask = 1.0 - 0.9 * copyX * copyY;

    float alpha = core * fade * reveal * copyMask * uIntensity * (0.58 + pulse * 1.15);
    gl_FragColor = vec4(color, alpha);
  }
`
