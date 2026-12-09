(() => {
  'use strict';
  const stage = document.getElementById('inicio');
  const canvas = stage?.querySelector('.hero-nebula canvas');
  const motion = document.getElementById('hero-motion-toggle');
  if (!canvas || !motion) return;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, powerPreference:'low-power'});
  if (!gl) return;

  const vertexSource = `
    attribute vec2 point;
    void main() { gl_Position = vec4(point, 0.0, 1.0); }
  `;
  const fragmentSource = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform vec2 size;
    uniform float time;
    uniform vec2 layoutSize;
    uniform vec3 pointer;
    uniform sampler2D filmGrain;

    float ellipse(vec2 point, vec2 center, vec2 radius) {
      return length((point - center) / radius) - 1.0;
    }

    float indent(float distanceToEdge, float pressure) {
      float edge = 1.0 - smoothstep(0.10, 0.57, abs(distanceToEdge + 0.04));
      return distanceToEdge + edge * pressure;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / size;
      float portrait = 1.0 - smoothstep(0.65, 1.25, size.x / size.y);
      float rightPulse = sin(time * 0.94);
      float leftPulse = sin(time * 0.74 + 1.5);
      vec2 rightFlow = vec2(sin(uv.y * 5.4 + time * 1.40), cos(uv.x * 5.0 - time * 1.15));
      vec2 leftFlow = vec2(cos(uv.y * 5.1 - time * 1.06), sin(uv.x * 5.8 + time * 1.22));
      float right = ellipse(uv + rightFlow * 0.052,
        vec2(1.045 - cos(time * 0.82) * 0.087, 1.07 - rightPulse * 0.055),
        vec2(0.44 + 0.13 * portrait + rightPulse * 0.085, 0.62 + rightPulse * 0.090));
      float left = ellipse(uv + leftFlow * 0.044,
        vec2(-0.085 + sin(time * 0.67) * 0.077, -0.15 + leftPulse * 0.060),
        vec2(0.40 + 0.12 * portrait + leftPulse * 0.072, 0.58 + leftPulse * 0.085));
      // Use layout pixels so the cursor's radius stays circular at any aspect ratio.
      float reach = clamp(min(layoutSize.x, layoutSize.y) * 0.21, 100.0, 180.0);
      float proximity = 1.0 - smoothstep(0.0, reach, length((uv - pointer.xy) * layoutSize));
      float pressure = pointer.z * proximity * 0.30;
      right = indent(right, pressure);
      left = indent(left, pressure);

      float glow = 0.35;
      float overlap = max(glow - abs(left - right), 0.0) / glow;
      float distanceToLight = min(left, right) - overlap * overlap * glow * 0.25;

      // The same grain stays anchored to the screen throughout the animation.
      vec2 grainUV = uv * layoutSize / (128.0 * 1.20);
      float grain = texture2D(filmGrain, grainUV).r - 0.5;
      float fringe = smoothstep(-0.79, -0.46, distanceToLight)
        * (1.0 - smoothstep(0.16, 0.62, distanceToLight));
      distanceToLight += grain * fringe * 0.26;

      vec3 color = vec3(0.020, 0.027, 0.047);
      color = mix(color, vec3(0.043, 0.106, 0.239), 1.0 - smoothstep(0.03, 0.65, distanceToLight));
      color = mix(color, vec3(0.118, 0.227, 0.541), 1.0 - smoothstep(-0.10, 0.30, distanceToLight));
      color = mix(color, vec3(0.33, 0.50, 0.81), 1.0 - smoothstep(-0.28, 0.045, distanceToLight));
      color = mix(color, vec3(0.81, 0.85, 0.92), 1.0 - smoothstep(-0.55, -0.24, distanceToLight));
      color = mix(color, vec3(0.20, 0.29, 0.54), 1.0 - smoothstep(-1.04, -0.64, distanceToLight));

      // A soft ribbon sweeps across the right side independently of the two clouds.
      float ribbonCenter = 0.76 + 0.12 * sin(time * 0.83 + uv.y * 4.8)
        + (uv.y - 0.5) * 0.17;
      float ribbonDistance = abs(uv.x - ribbonCenter);
      float ribbonFade = smoothstep(0.09, 0.33, uv.y) * (1.0 - smoothstep(0.84, 1.0, uv.y));
      float ribbonGlow = (1.0 - smoothstep(0.008, 0.16, ribbonDistance)) * ribbonFade;
      float ribbonCore = (1.0 - smoothstep(0.002, 0.045, ribbonDistance)) * ribbonFade;
      color += vec3(0.050, 0.122, 0.300) * ribbonGlow * 0.64;
      color += vec3(0.24, 0.35, 0.51) * ribbonCore * 0.34;
      color += grain * ribbonGlow * 0.073;

      float grainStrength = mix(0.012, 0.23, fringe);
      color += grain * grainStrength;
      gl_FragColor = vec4(min(color, vec3(1.0)), 1.0);
    }
  `;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    gl.deleteShader(shader);
    return null;
  }

  const vertex = compile(gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertex || !fragment) return;
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  const triangle = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program, 'point');
  const size = gl.getUniformLocation(program, 'size');
  const time = gl.getUniformLocation(program, 'time');
  const layoutSize = gl.getUniformLocation(program, 'layoutSize');
  const pointerUniform = gl.getUniformLocation(program, 'pointer');

  const grainTexture = gl.createTexture();
  const grainSize = 128;
  const grainPixels = new Uint8Array(grainSize * grainSize);
  let seed = 165341;
  for (let i = 0; i < grainPixels.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    grainPixels[i] = seed >>> 24;
  }
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, grainTexture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, grainSize, grainSize, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, grainPixels);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.uniform1i(gl.getUniformLocation(program, 'filmGrain'), 0);
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);

  let playing = !preference.matches;
  let animation = 0;
  let elapsed = 1.6;
  let lastFrame = 0;
  let available = true;
  let visible = true;
  const pointer = {x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, strength: 0, velocity: 0, inside: false};

  function updatePointer(dt) {
    const follow = 1 - Math.exp(-20 * dt);
    pointer.x += (pointer.targetX - pointer.x) * follow;
    pointer.y += (pointer.targetY - pointer.y) * follow;

    // Small time steps keep the spring stable when the frame rate changes.
    const steps = Math.ceil(dt * 160);
    const step = dt / steps;
    const target = Number(pointer.inside);
    for (let i = 0; i < steps; i++) {
      const acceleration = (target - pointer.strength) * 105 - pointer.velocity * 13;
      pointer.velocity += acceleration * step;
      pointer.strength += pointer.velocity * step;
    }
  }

  function draw() {
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform1f(time, elapsed);
    gl.uniform2f(layoutSize, canvas.clientWidth, canvas.clientHeight);
    gl.uniform3f(pointerUniform, pointer.x, pointer.y, pointer.strength);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 1.5, 1600 / Math.max(canvas.clientWidth, canvas.clientHeight));
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  }

  function animate(now) {
    if (lastFrame) {
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      elapsed += dt;
      updatePointer(dt);
    }
    lastFrame = now;
    draw();
    animation = requestAnimationFrame(animate);
  }

  function sync() {
    cancelAnimationFrame(animation);
    lastFrame = 0;
    motion.title = playing ? 'Pausar animação do fundo' : 'Ativar animação do fundo';
    motion.setAttribute('aria-pressed', String(playing));
    if (available && playing && visible && !document.hidden) animation = requestAnimationFrame(animate);
  }

  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const bounds = canvas.getBoundingClientRect();
    pointer.targetX = (event.clientX - bounds.left) / bounds.width;
    pointer.targetY = 1 - (event.clientY - bounds.top) / bounds.height;
    if (Math.abs(pointer.strength) < 0.015) {
      pointer.x = pointer.targetX;
      pointer.y = pointer.targetY;
    }
    pointer.inside = true;
  });
  stage.addEventListener('pointerleave', () => { pointer.inside = false; });
  window.addEventListener('blur', () => { pointer.inside = false; });

  motion.addEventListener('click', () => { playing = !playing; sync(); });
  preference.addEventListener('change', ({matches}) => { playing = !matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) pointer.inside = false;
      sync();
    }).observe(stage);
  }
  canvas.addEventListener('webglcontextlost', () => {
    available = false;
    canvas.classList.remove('is-active');
    motion.hidden = true;
    sync();
  });
  function resizeIfAvailable() {
    if (available) resize();
  }
  if ('ResizeObserver' in window) {
    new ResizeObserver(resizeIfAvailable).observe(canvas.parentElement);
  } else {
    window.addEventListener('resize', resizeIfAvailable, {passive: true});
  }

  resize();
  canvas.classList.add('is-active');
  motion.hidden = false;
  sync();
})();
