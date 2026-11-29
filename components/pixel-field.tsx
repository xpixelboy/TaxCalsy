"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;

uniform vec2  uRes;
uniform vec2  uPointer;
uniform float uTime;
uniform vec3  uAccent;
uniform vec3  uInk;

// 8x8 ordered (Bayer) matrix, built from the 2x2 one so it needs no lookup table.
float bayer2(vec2 a) { a = floor(a); return fract(a.x * 0.5 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(a * 0.5) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(a * 0.5) * 0.25 + bayer2(a); }

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / uRes;
  float fy = 1.0 - uv.y;
  float t = uTime;

  // two drifting octaves of value noise
  float n = noise(px * 0.055 + vec2(t * 0.11, -t * 0.07)) * 0.65
          + noise(px * 0.150 - vec2(t * 0.19, t * 0.14)) * 0.35;

  // fy is 0 at the top of the viewport. Full strength just below the header,
  // fading out by the middle of the screen where forms and tables sit.
  float fall = smoothstep(0.03, 0.12, fy) * (1.0 - smoothstep(0.30, 0.62, fy));

  // scanner band under the pointer + a slow sweep moving down the page
  float band  = exp(-pow((uv.y - uPointer.y) * 10.0, 2.0));
  float sweep = exp(-pow((uv.y - (1.0 - fract(t * 0.06))) * 14.0, 2.0));

  float v = (0.18 + n * 0.62) * fall
          + band  * 0.45 * (0.35 + n) * (0.25 + fall)
          + sweep * 0.55 * fall;

  // quantise to four levels through the dither matrix: that is the pixel look
  float q = floor(clamp(v, 0.0, 1.0) * 4.0 + bayer8(px)) / 4.0;

  vec3 col = mix(uInk, uAccent, smoothstep(0.30, 0.85, n));
  gl_FragColor = vec4(col, q);
}`;

function parseColor(value: string): [number, number, number] {
  const hex = value.trim().replace("#", "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex.slice(0, 6);
  const int = Number.parseInt(full || "000000", 16);
  return [((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255];
}

const clampPx = (n: number) => Math.min(16, Math.max(4, n));

export function PixelField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: "low-power",
      desynchronized: true,
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      canvas.classList.add("is-fallback");
      return;
    }

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      canvas.classList.add("is-fallback");
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.classList.add("is-fallback");
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uPointer = gl.getUniformLocation(program, "uPointer");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uAccent = gl.getUniformLocation(program, "uAccent");
    const uInk = gl.getUniformLocation(program, "uInk");

    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // CSS pixels per cell. Everything below works on this tiny grid, so the
    // shader shades a few thousand fragments per frame instead of millions.
    let cell = window.innerWidth < 560 ? 5 : 6;
    let width = 1;
    let height = 1;

    const resize = () => {
      width = Math.max(1, Math.round(window.innerWidth / cell));
      height = Math.max(1, Math.round(window.innerHeight / cell));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      if (uRes) gl.uniform2f(uRes, width, height);
    };

    const theme = () => ({
      accent: parseColor(getComputedStyle(document.documentElement).getPropertyValue("--accent") || "#0f6b4f"),
      ink: parseColor(getComputedStyle(document.documentElement).getPropertyValue("--ink") || "#14161a"),
    });

    let colors = theme();
    const pullColors = () => {
      colors = theme();
    };

    let targetY = 0.55;
    let pointerY = 0.55;
    let moved = false;

    const onPointer = (event: PointerEvent) => {
      targetY = 1 - Math.min(1, Math.max(0, event.clientY / window.innerHeight));
      if (!moved) {
        pointerY = targetY;
        moved = true;
      }
    };

    const draw = (seconds: number) => {
      if (uAccent) gl.uniform3f(uAccent, colors.accent[0], colors.accent[1], colors.accent[2]);
      if (uInk) gl.uniform3f(uInk, colors.ink[0], colors.ink[1], colors.ink[2]);
      if (uPointer) gl.uniform2f(uPointer, 0.5, pointerY);
      if (uTime) gl.uniform1f(uTime, seconds);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    resize();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let startedAt = 0;
    let last = 0;
    let budget = 0;
    let sampled = 0;
    let scaleCooldown = 0;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (document.hidden) {
        last = now;
        return;
      }
      if (!startedAt) startedAt = now;
      const dt = last ? now - last : 16.7;
      last = now;
      pointerY += (targetY - pointerY) * 0.16;
      draw((now - startedAt) / 1000);

      // Keep the frame under ~20ms by coarsening the grid once, never thrashing.
      if (scaleCooldown > 0) {
        scaleCooldown -= 1;
      } else if (dt < 200) {
        budget += dt;
        sampled += 1;
        if (sampled >= 45) {
          if (budget / sampled > 20 && cell < 16) {
            cell = clampPx(cell + 3);
            resize();
            scaleCooldown = 90;
          }
          budget = 0;
          sampled = 0;
        }
      }
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = 0;
      startedAt = 0;
      budget = 0;
      sampled = 0;
      frame = requestAnimationFrame(tick);
    };

    const drawStill = () => {
      cancelAnimationFrame(frame);
      resize();
      draw(6.4);
    };

    const onResize = () => {
      resize();
      if (reduce.matches) draw(6.4);
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", pullColors);

    const themeObserver = new MutationObserver(pullColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const onMotionPreference = () => (reduce.matches ? drawStill() : start());
    reduce.addEventListener("change", onMotionPreference);

    if (reduce.matches) {
      drawStill();
    } else {
      start();
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      scheme.removeEventListener("change", pullColors);
      themeObserver.disconnect();
      reduce.removeEventListener("change", onMotionPreference);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return <canvas ref={canvasRef} className="pixel-field" aria-hidden="true" />;
}
