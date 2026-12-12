/*
  LiveKit Agents UI "Aura" audio visualizer, ported for this Vite + React 18 site.
  Source: https://livekit.com/ui/r/agent-audio-visualizer-aura.json (component + its two hooks),
  shader runner in ./react-shader-toy.tsx (MIT). Shader, motion curves and state mapping are verbatim.
  Port changes:
  - No Tailwind / cva / cn: the size variants become inline heights.
  - 'motion/react' -> 'framer-motion' (same API; already a dependency).
  - No @livekit/components-react: volume (0-1) is passed in instead of read via useTrackVolume.
  - Theme follows this site's <html toggle-theme="dark|light"> instead of a `dark` class.
  - React 18: no `ref` prop passthrough.
*/
import { useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ComponentProps } from 'react';
import {
  type AnimationPlaybackControls,
  type ValueAnimationTransition,
  MotionConfigContext,
  animate,
  useMotionValue,
  useMotionValueEvent,
} from 'framer-motion';
import { ReactShaderToy } from './react-shader-toy';

export type AgentState =
  | 'idle' | 'failed' | 'disconnected' | 'listening' | 'pre-connect-buffering'
  | 'thinking' | 'connecting' | 'initializing' | 'speaking';

/* ── use-agent-motion ── */
/**
 * How much an agent visualizer may move.
 * - `full`: the full animation.
 * - `calm`: still shows the agent state and reacts to the voice, with slow, small motion.
 * - `still`: no ongoing motion; each state has a steady look.
 */
export type AgentMotion = 'full' | 'calm' | 'still';

/**
 * `auto` follows the user's `prefers-reduced-motion` setting (`calm` when set, else `full`),
 * and `<MotionConfig reducedMotion="always">` from `motion/react`.
 */
export type AgentMotionPreference = AgentMotion | 'auto';

/** Share of the voice-driven motion kept in calm mode. */
export const CALM_VOICE_SHARE = 0.3;
/** Share of the ambient flow speed kept in calm mode. */
export const CALM_SPEED_SHARE = 0.05;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const subscribe = (onChange: () => void) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia &&
  window.matchMedia(REDUCED_MOTION_QUERY).matches;

/**
 * Resolves a motion preference. `auto` uses `calm` when the OS asks for reduced motion or the app
 * sets `<MotionConfig reducedMotion="always">`. `reducedMotion="never"` is Motion's default
 * (no `MotionConfig` at all reads as `never`), so it can't turn the OS setting off; pass
 * `motion="full"` for that.
 */
export function useAgentMotion(preference: AgentMotionPreference = 'auto'): AgentMotion {
  // Subscribe here rather than use Motion's useReducedMotion, which reads the OS setting once
  // (no server value, no live updates). This also covers <MotionConfig reducedMotion="user">.
  const reduced = useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
  const { reducedMotion } = useContext(MotionConfigContext);
  if (preference !== 'auto') return preference;
  return reduced || reducedMotion === 'always' ? 'calm' : 'full';
}


/** Ambient flow speed: calm drifts slowly, still stops the flow. */
export function speedForMotion(speed: number, motion: AgentMotion): number {
  if (motion === 'still') return 0;
  return motion === 'calm' ? speed * CALM_SPEED_SHARE : speed;
}

/** Scales the voice-driven part of a value around its resting value. */
export function voiceForMotion(rest: number, value: number, motion: AgentMotion): number {
  if (motion === 'still') return rest;
  return motion === 'calm' ? rest + (value - rest) * CALM_VOICE_SHARE : value;
}


/**
 * A repeating pulse between `from` and `to`: calm makes it slow and shallow, still holds the
 * midpoint. Returns the animation target and transition.
 */
export function pulseForMotion(
  from: number,
  to: number,
  transition: ValueAnimationTransition,
  motion: AgentMotion,
): { target: number | number[]; transition: ValueAnimationTransition } {
  const mid = (from + to) / 2;
  if (motion === 'still') {
    return { target: mid, transition: { duration: 0.5, ease: 'easeOut' } };
  }
  if (motion === 'calm') {
    const half = ((to - from) / 2) * CALM_VOICE_SHARE;
    const duration = (typeof transition.duration === 'number' ? transition.duration : 0.5) * 4;
    return {
      target: [mid - half, mid + half],
      transition: { ...transition, duration, ease: 'easeInOut' },
    };
  }
  return { target: [from, to], transition };
}

/* ── use-agent-audio-visualizer-aura ── */
const DEFAULT_SPEED = 10;
const DEFAULT_AMPLITUDE = 2;
const DEFAULT_FREQUENCY = 0.5;
const DEFAULT_SCALE = 0.2;
const DEFAULT_BRIGHTNESS = 1.5;
const DEFAULT_TRANSITION: ValueAnimationTransition = { duration: 0.5, ease: 'easeOut' };
const DEFAULT_PULSE_TRANSITION: ValueAnimationTransition = {
  duration: 0.35,
  ease: 'easeOut',
  repeat: Infinity,
  repeatType: 'mirror',
};

function useAnimatedValue<T>(initialValue: T) {
  const [value, setValue] = useState(initialValue);
  const motionValue = useMotionValue(initialValue);
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  useMotionValueEvent(motionValue, 'change', (value) => setValue(value as T));

  const animateFn = useCallback(
    (targetValue: T | T[], transition: ValueAnimationTransition) => {
      controlsRef.current = animate(motionValue, targetValue, transition);
    },
    [motionValue],
  );

  return { value, motionValue, controls: controlsRef, animate: animateFn };
}

function useAgentAudioVisualizerAura(
  state: AgentState | undefined,
  volume = 0,
  motionPreference: AgentMotionPreference = 'auto',
) {
  const motion = useAgentMotion(motionPreference);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const {
    value: scale,
    animate: animateScale,
    motionValue: scaleMotionValue,
  } = useAnimatedValue(DEFAULT_SCALE);
  const { value: amplitude, animate: animateAmplitude } = useAnimatedValue(DEFAULT_AMPLITUDE);
  const { value: frequency, animate: animateFrequency } = useAnimatedValue(DEFAULT_FREQUENCY);
  const { value: brightness, animate: animateBrightness } = useAnimatedValue(DEFAULT_BRIGHTNESS);
  // The brightness pulse: calm makes it slow and shallow, still holds the middle
  const pulseBrightness = useCallback(
    (from: number, to: number) => {
      const { target, transition } = pulseForMotion(from, to, DEFAULT_PULSE_TRANSITION, motion);
      animateBrightness(target, transition);
    },
    [motion, animateBrightness],
  );


  useEffect(() => {
    switch (state) {
      case 'idle':
      case 'failed':
      case 'disconnected':
        setSpeed(speedForMotion(10, motion));
        animateScale(0.2, DEFAULT_TRANSITION);
        animateAmplitude(1.2, DEFAULT_TRANSITION);
        animateFrequency(0.4, DEFAULT_TRANSITION);
        animateBrightness(1.0, DEFAULT_TRANSITION);
        return;
      case 'listening':
      case 'pre-connect-buffering':
        setSpeed(speedForMotion(20, motion));
        animateScale(
          0.3,
          motion === 'full' ? { type: 'spring', duration: 1.0, bounce: 0.35 } : DEFAULT_TRANSITION,
        );
        animateAmplitude(1.0, DEFAULT_TRANSITION);
        animateFrequency(0.7, DEFAULT_TRANSITION);
        pulseBrightness(1.5, 2.0);
        return;
      case 'thinking':
      case 'connecting':
      case 'initializing':
        setSpeed(speedForMotion(30, motion));
        animateScale(0.3, DEFAULT_TRANSITION);
        animateAmplitude(0.5, DEFAULT_TRANSITION);
        animateFrequency(1, DEFAULT_TRANSITION);
        pulseBrightness(0.5, 2.5);
        return;
      case 'speaking':
        setSpeed(speedForMotion(70, motion));
        animateScale(0.3, DEFAULT_TRANSITION);
        animateAmplitude(0.75, DEFAULT_TRANSITION);
        animateFrequency(1.25, DEFAULT_TRANSITION);
        animateBrightness(1.5, DEFAULT_TRANSITION);
        return;
    }
  }, [
    state,
    motion,
    pulseBrightness,
    animateScale,
    animateAmplitude,
    animateFrequency,
    animateBrightness,
  ]);

  useEffect(() => {
    if (
      state === 'speaking' &&
      volume > 0 &&
      motion !== 'still' &&
      !scaleMotionValue.isAnimating()
    ) {
      // Size follows the voice; calm keeps a small share of it around the resting size
      animateScale(voiceForMotion(0.3, 0.2 + 0.2 * volume, motion), { duration: 0 });
    }
  }, [
    state,
    volume,
    motion,
    scaleMotionValue,
    animateScale,
    animateAmplitude,
    animateFrequency,
    animateBrightness,
  ]);

  return {
    speed,
    scale,
    amplitude,
    frequency,
    brightness,
  };
}

/* ── agent-audio-visualizer-aura ── */
const DEFAULT_COLOR = '#1FD5F9';

/**
 * Upper bound for the pixel ratio the Aura shader renders at.
 *
 * The backing canvas scales in both dimensions, so fragment shader cost grows
 * quadratically with the device pixel ratio (DPR 2 is 4x the pixels of DPR 1,
 * DPR 3 is 9x). Aura's fragment shader runs multiple turbulence calculations
 * per pixel across a 36-iteration loop, so the extra work above DPR 2 buys
 * little visual gain on a continuously animated effect.
 */
const MAX_SHADER_PIXEL_RATIO = 2;

function hexToRgb(hexColor: string) {
  try {
    const rgbColor = hexColor.match(/^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/);

    if (rgbColor) {
      const [, r, g, b] = rgbColor;
      const color = [r, g, b].map((c = '00') => parseInt(c, 16) / 255);

      return color;
    }
  } catch (error) {
    console.error(
      `Invalid hex color '${hexColor}'.\nFalling back to default color '${DEFAULT_COLOR}'.`,
    );
  }

  return hexToRgb(DEFAULT_COLOR);
}

const shaderSource = `
const float TAU = 6.283185;

// Noise for dithering
vec2 randFibo(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.xx + p.yx) * p.xy);
}

// Tonemap
vec3 Tonemap(vec3 x) {
  x *= 4.0;
  return x / (1.0 + x);
}

// Luma for alpha
float luma(vec3 color) {
  return dot(color, vec3(0.299, 0.587, 0.114));
}

// RGB to HSV
vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  float e = 1.0e-10;
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

// HSV to RGB
vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

// SDF shapes
float sdCircle(vec2 st, float r) {
  return length(st) - r;
}

float sdLine(vec2 p, float r) {
  float halfLen = r * 2.0;
  vec2 a = vec2(-halfLen, 0.0);
  vec2 b = vec2(halfLen, 0.0);
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

float getSdf(vec2 st) {
  if(uShape == 1.0) return sdCircle(st, uScale);
  else if(uShape == 2.0) return sdLine(st, uScale);
  return sdCircle(st, uScale); // Default
}

vec2 turb(vec2 pos, float t, float it) {
  // Initial rotation matrix for swirl direction
  mat2 rotation = mat2(0.6, -0.25, 0.25, 0.9);
  // Secondary rotation applied each iteration (approx 53 degree rotation)
  mat2 layerRotation = mat2(0.6, -0.8, 0.8, 0.6);

  float frequency = mix(2.0, 15.0, uFrequency);
  float amplitude = uAmplitude;
  float frequencyGrowth = 1.4;
  float animTime = t * 0.1 * uSpeed;

  const int LAYERS = 4;
  for(int i = 0; i < LAYERS; i++) {
    // Calculate wave displacement for this layer
    vec2 rotatedPos = pos * rotation;
    vec2 wave = sin(frequency * rotatedPos + float(i) * animTime + it);

    // Apply displacement along rotation direction
    pos += (amplitude / frequency) * rotation[0] * wave;

    // Evolve parameters for next layer
    rotation *= layerRotation;
    amplitude *= mix(1.0, max(wave.x, wave.y), uVariance);
    frequency *= frequencyGrowth;
  }

  return pos;
}

const float ITERATIONS = 36.0;

// Light mode: opacity multiplier for the resting look, and how much of the aura remains at the
// dimmest point of a pulse (0-1)
const float LIGHT_MODE_OPACITY = 1.5;
const float LIGHT_MODE_MIN_FADE = 0.5;

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = fragCoord / iResolution.xy;

  vec3 pp = vec3(0.0);
  vec3 bloom = vec3(0.0);
  float t = iTime * 0.5;
  vec2 pos = uv - 0.5;

  vec2 prevPos = turb(pos, t, 0.0 - 1.0 / ITERATIONS);
  float spacing = mix(1.0, TAU, uSpacing);

  for(float i = 1.0; i < ITERATIONS + 1.0; i++) {
    float iter = i / ITERATIONS;
    vec2 st = turb(pos, t, iter * spacing);
    float d = abs(getSdf(st));
    float pd = distance(st, prevPos);
    prevPos = st;
    float dynamicBlur = exp2(pd * 2.0 * 1.4426950408889634) - 1.0;
    float ds = smoothstep(0.0, uBlur * 0.05 + max(dynamicBlur * uSmoothing, 0.001), d);

    // Shift color based on iteration using uColorScale
    vec3 color = uColor;
    if(uColorShift > 0.01) {
      vec3 hsv = rgb2hsv(color);
      // Shift hue by iteration
      hsv.x = fract(hsv.x + (1.0 - iter) * uColorShift * 0.3);
      color = hsv2rgb(hsv);
    }

    float invd = 1.0 / max(d + dynamicBlur, 0.001);
    pp += (ds - 1.0) * color;
    bloom += clamp(invd, 0.0, 250.0) * color;
  }

  pp *= 1.0 / ITERATIONS;

  vec3 color;

  // Dark mode (default)
  if(uMode < 0.5) {
    // use bloom effect
    bloom = bloom / (bloom + 2e4);
    color = (-pp + bloom * 3.0 * uBloom) * 1.2;
    color += (randFibo(fragCoord).x - 0.5) / 255.0;
    color = Tonemap(color);
    float alpha = luma(color) * uMix;
    fragColor = vec4(color * uMix, alpha);
  }

  // Light mode
  else {
    // no bloom effect
    color = -pp;
    color += (randFibo(fragCoord).x - 0.5) / 255.0;

    // Preserve hue by tone mapping brightness only
    float brightness = length(color);
    vec3 direction = brightness > 0.0 ? color / brightness : color;

    // Reinhard on brightness
    float factor = 2.0;
    float mappedBrightness = (brightness * factor) / (1.0 + brightness * factor);
    color = direction * mappedBrightness;

    // Boost saturation to compensate for white background bleed-through
    // When alpha < 1.0, white bleeds through making colors look desaturated
    // So we increase saturation to maintain vibrant appearance
    float gray = dot(color, vec3(0.2, 0.5, 0.1));
    float saturationBoost = 3.0;
    color = mix(vec3(gray), color, saturationBoost);

    // Clamp between 0-1
    color = clamp(color, 0.0, 1.0);

    // Fixed opacity: higher brightness would darken the aura past its resting look, and lower
    // brightness alone would let the light background through and wash the color out
    float alpha = mappedBrightness * LIGHT_MODE_OPACITY;

    // Dimmer moments in a pulse (uMix < 1.0) fade toward the background instead. Scaling color and
    // alpha together blends the resting look with the background (the canvas composites as
    // premultiplied alpha), so it gets lighter without shifting hue. Resting states keep fade = 1.0.
    float fade = mix(LIGHT_MODE_MIN_FADE, 1.0, smoothstep(0.5, 1.0, uMix));
    fragColor = vec4(color * fade, alpha * fade);
  }
}`;

interface AuraShaderProps {
  /**
   * Aurora wave speed
   * @default 1.0
   */
  speed?: number;

  /**
   * Turbulence amplitude
   * @default 0.5
   */
  amplitude?: number;

  /**
   * Wave frequency and complexity
   * @default 0.5
   */
  frequency?: number;

  /**
   * Shape scale
   * @default 0.3
   */
  scale?: number;

  /**
   * Shape type: 1=circle, 2=line
   * @default 1
   */
  shape?: number;

  /**
   * Edge blur/softness
   * @default 1.0
   */
  blur?: number;

  /**
   * Color of the aura in hexidecimal format.
   * @default '#1FD5F9'
   */
  color?: `#${string}`;

  /**
   * Color variation across layers (0-1)
   * Controls how much colors change between iterations
   * @default 0.5
   * @example 0.0 - minimal color variation (more uniform)
   * @example 0.5 - moderate variation (default)
   * @example 1.0 - maximum variation (rainbow effect)
   */
  colorShift?: number;

  /**
   * Brightness of the aurora (0-1)
   * @default 1.0
   */
  brightness?: number;

  /**
   * Display mode for different backgrounds
   * - 'dark': Optimized for dark backgrounds (default)
   * - 'light': Optimized for light/white backgrounds (inverts colors)
   *
   * When omitted, follows the `dark` class on `<html>`.
   */
  themeMode?: 'dark' | 'light';
}

function subscribeToDocumentTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['toggle-theme'] });
  return () => observer.disconnect();
}

function getDocumentThemeMode() {
  return document.documentElement.getAttribute('toggle-theme') === 'light' ? 'light' : 'dark';
}

/** Follows this site's `toggle-theme` attribute on <html>, so Aura flips with the theme toggle. */
function useDocumentThemeMode() {
  return useSyncExternalStore(subscribeToDocumentTheme, getDocumentThemeMode, () => 'dark' as const);
}

function AuraShader({
  shape = 1.0,
  speed = 1.0,
  amplitude = 0.5,
  frequency = 0.5,
  scale = 0.2,
  blur = 1.0,
  color = DEFAULT_COLOR,
  colorShift = 1.0,
  brightness = 1.0,
  themeMode: themeModeProp,
  ...props
}: AuraShaderProps & ComponentProps<'div'>) {
  const documentThemeMode = useDocumentThemeMode();
  const themeMode = themeModeProp ?? documentThemeMode;
  const rgbColor = useMemo(() => hexToRgb(color), [color]);
  const devicePixelRatio = Math.min(globalThis.devicePixelRatio ?? 1, MAX_SHADER_PIXEL_RATIO);

  return (
    <div {...props}>
      <ReactShaderToy
        fs={shaderSource}
        devicePixelRatio={devicePixelRatio}
        uniforms={{
          // Aurora wave speed
          uSpeed: { type: '1f', value: speed },
          // Edge blur/softness
          uBlur: { type: '1f', value: blur },
          // Shape scale
          uScale: { type: '1f', value: scale },
          // Shape type: 1=circle, 2=line
          uShape: { type: '1f', value: shape },
          // Wave frequency and complexity
          uFrequency: { type: '1f', value: frequency },
          // Turbulence amplitude
          uAmplitude: { type: '1f', value: amplitude },
          // Light intensity (bloom)
          uBloom: { type: '1f', value: 0.0 },
          // Brightness of the aurora (0-1)
          uMix: { type: '1f', value: brightness },
          // Color variation across layers (0-1)
          uSpacing: { type: '1f', value: 0.5 },
          // Color palette offset - shifts colors along the gradient (0-1)
          uColorShift: { type: '1f', value: colorShift },
          // Color variation across layers (0-1)
          uVariance: { type: '1f', value: 0.1 },
          // Smoothing of the aurora (0-1)
          uSmoothing: { type: '1f', value: 1.0 },
          // Display mode: 0=dark background, 1=light background
          uMode: { type: '1f', value: themeMode === 'light' ? 1.0 : 0.0 },
          // Color
          uColor: { type: '3fv', value: rgbColor ?? [0, 0.7, 1] },
        }}
        onError={(error) => {
          console.error('Shader error:', error);
        }}
        onWarning={(warning) => {
          console.warn('Shader warning:', warning);
        }}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
}


const SIZE_PX = { icon: 24, sm: 56, md: 112, lg: 224, xl: 448 } as const;

export interface AgentAudioVisualizerAuraProps {
  /** @defaultValue 'lg' */
  size?: keyof typeof SIZE_PX;
  /** @default 'connecting' */
  state?: AgentState;
  /** @defaultValue '#1FD5F9' */
  color?: `#${string}`;
  /** @defaultValue 0.05 */
  colorShift?: number;
  /** Defaults to the page theme. */
  themeMode?: 'dark' | 'light';
  /** Agent voice volume, 0-1. Drives the aura's size while speaking. */
  volume?: number;
  /** `auto` follows prefers-reduced-motion. */
  motion?: AgentMotionPreference;
}

export function AgentAudioVisualizerAura({
  size = 'lg',
  state = 'connecting',
  color = DEFAULT_COLOR,
  colorShift = 0.05,
  volume,
  motion = 'auto',
  themeMode,
  style,
  ...props
}: AgentAudioVisualizerAuraProps & ComponentProps<'div'>) {
  const { speed, scale, amplitude, frequency, brightness } = useAgentAudioVisualizerAura(state, volume, motion);

  return (
    <AuraShader
      data-lk-state={state}
      blur={0.2}
      color={color}
      colorShift={colorShift}
      speed={speed}
      scale={scale}
      themeMode={themeMode}
      amplitude={amplitude}
      frequency={frequency}
      brightness={brightness}
      style={{ height: SIZE_PX[size], aspectRatio: '1 / 1', ...style }}
      {...props}
    />
  );
}
