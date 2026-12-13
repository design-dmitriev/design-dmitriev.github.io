(() => {
  const atmosphere = document.querySelector('.portfolio-atmosphere');
  const canvas = atmosphere?.querySelector('canvas');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!canvas) return;

  const vertexSource = `
    attribute vec2 a_position;
    varying vec2 v_uv;
    void main() {
      gl_Position = vec4(a_position, 0., 1.);
      v_uv = vec2(a_position.x + 1., 1. - a_position.y) * .5;
    }
  `;
  const fragmentSource = `
    precision mediump float;
    varying vec2 v_uv;
    uniform sampler2D u_mask;
    uniform vec4 u_fit;
    uniform vec3 u_ink;
    uniform float u_phase;

    void main() {
      vec2 p = v_uv;
      float wave = sin(p.y * 9. + p.x * 2. - u_phase);
      float crossWave = sin(p.x * 7. - p.y * 3. + u_phase * .74);
      float fold = sin(p.y * 15. - p.x * 5. + u_phase * .56);
      p.x += .041 * wave + .013 * fold;
      p.y += .029 * crossWave - .008 * fold;
      float ink = texture2D(u_mask, p * u_fit.xy + u_fit.zw).a;
      gl_FragColor = vec4(u_ink * ink, ink);
    }
  `;

  let renderer;
  let pending = false;
  let request = 0;
  let previousFrame = 0;
  let phase = 0;

  function compile(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  }

  function createRenderer(source) {
    const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl || gl.isContextLost()) return null;

    const program = gl.createProgram();
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertex || !fragment) return null;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    return {
      gl,
      fit: gl.getUniformLocation(program, 'u_fit'),
      ink: gl.getUniformLocation(program, 'u_ink'),
      phase: gl.getUniformLocation(program, 'u_phase'),
      source,
    };
  }

  function resize() {
    if (!renderer) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(1, 1500 / Math.max(width, height));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const { gl, fit, source } = renderer;
    gl.viewport(0, 0, canvas.width, canvas.height);
    const cover = Math.max(width / source.width, height / source.height);
    const visibleX = width / (source.width * cover);
    const visibleY = height / (source.height * cover);
    const centerX = matchMedia('(max-width: 700px)').matches ? .57 : .5;
    gl.uniform4f(fit, visibleX, visibleY, (1 - visibleX) * centerX, (1 - visibleY) * .5);
  }

  function draw(now) {
    request = requestAnimationFrame(draw);
    if (now - previousFrame < 32) return;
    phase += previousFrame ? Math.min(now - previousFrame, 80) / 2300 : 0;
    previousFrame = now;
    const { gl, ink, phase: phaseUniform } = renderer;
    const [r, g, b] = atmosphere.style.getPropertyValue('--ink-color').match(/\d+/g) || [19, 23, 229];
    gl.uniform3f(ink, r / 255, g / 255, b / 255);
    gl.uniform1f(phaseUniform, phase + .32 * scrollY / Math.max(1, innerHeight));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!atmosphere.hasAttribute('data-flow-ready')) atmosphere.setAttribute('data-flow-ready', '');
  }

  function stop() {
    cancelAnimationFrame(request);
    request = 0;
    previousFrame = 0;
    atmosphere.removeAttribute('data-flow-ready');
  }

  function sync() {
    if (document.hidden || reducedMotion.matches) {
      stop();
      return;
    }
    if (renderer) {
      if (!request) request = requestAnimationFrame(draw);
      return;
    }
    if (pending) return;
    pending = true;
    const source = new Image();
    source.onload = () => {
      renderer = createRenderer(source);
      if (renderer) {
        resize();
        sync();
      }
    };
    source.src = new URL('folded-ink-mask.png', scriptURL);
  }

  const scriptURL = document.currentScript.src;
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    stop();
    renderer = null;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    pending = false;
    sync();
  });
  addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  sync();
})();
