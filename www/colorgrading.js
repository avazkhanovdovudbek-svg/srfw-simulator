// Color grading LUT + post-processing для кинематографичной картинки
export const LUT_PRESETS = {
  cinematic: {
    contrast: 1.15,
    saturation: 1.1,
    warmth: 0.05,
    vignette: 0.3,
    lift: [0.02, 0.02, 0.04],
    gamma: [1.0, 1.0, 1.05],
    gain: [1.05, 1.02, 0.98],
  },
  neutral: {
    contrast: 1.0,
    saturation: 1.0,
    warmth: 0.0,
    vignette: 0.0,
    lift: [0, 0, 0],
    gamma: [1, 1, 1],
    gain: [1, 1, 1],
  },
  cold: {
    contrast: 1.1,
    saturation: 0.9,
    warmth: -0.08,
    vignette: 0.25,
    lift: [0.02, 0.03, 0.05],
    gamma: [0.95, 1.0, 1.05],
    gain: [0.95, 1.0, 1.08],
  }
};

export function applyColorGrading(renderer, preset = 'cinematic') {
  const p = LUT_PRESETS[preset];
  renderer.toneMappingExposure = 1.0 + (p.contrast - 1.0) * 0.5;
  // saturation через post-processing shader (добавим в bloom pass)
  return p;
}

// Шейдер для color grading (добавляется в composer chain)
export const ColorGradingShader = {
  uniforms: {
    tDiffuse: { value: null },
    uContrast: { value: 1.15 },
    uSaturation: { value: 1.1 },
    uWarmth: { value: 0.05 },
    uVignette: { value: 0.3 },
    uLift: { value: [0.02, 0.02, 0.04] },
    uGamma: { value: [1.0, 1.0, 1.05] },
    uGain: { value: [1.05, 1.02, 0.98] },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uWarmth;
    uniform float uVignette;
    uniform vec3 uLift;
    uniform vec3 uGamma;
    uniform vec3 uGain;
    varying vec2 vUv;
    
    vec3 applyLiftGammaGain(vec3 color, vec3 lift, vec3 gamma, vec3 gain) {
      color = pow(color, vec3(1.0) / gamma);
      color = color * gain + lift;
      return clamp(color, 0.0, 1.0);
    }
    
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 color = texel.rgb;
      
      // Contrast
      color = (color - 0.5) * uContrast + 0.5;
      
      // Saturation
      float luminance = dot(color, vec3(0.299, 0.587, 0.114));
      color = mix(vec3(luminance), color, uSaturation);
      
      // Warmth
      color.r += uWarmth;
      color.b -= uWarmth;
      
      // Lift/Gamma/Gain
      color = applyLiftGammaGain(color, uLift, uGamma, uGain);
      
      // Vignette
      vec2 center = vUv - 0.5;
      float vignette = 1.0 - dot(center, center) * uVignette * 2.0;
      color *= vignette;
      
      gl_FragColor = vec4(clamp(color, 0.0, 1.0), texel.a);
    }
  `
};
