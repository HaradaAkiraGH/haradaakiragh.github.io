// Coordinates are in wingspans. The transparent 3:2 texture rests in a square
// with room for the wrist and the outer fingers to travel on the downstroke.
const vertex = `#version 300 es
in vec2 uv;
uniform float time;
out vec2 tex;
out float light;

vec2 turn(vec2 p, float angle) {
  float c = cos(angle), s = sin(angle);
  return vec2(c*p.x - s*p.y, s*p.x + c*p.y);
}

void main() {
  tex = uv;
  vec2 flatPoint = (uv - .5) * vec2(1., 2./3.);
  float side = sign(flatPoint.x);
  vec3 p = vec3(abs(flatPoint.x), flatPoint.y, 0.);

  // The head and ears remain rigid. Blend the web into the shoulder and
  // reduce its travel along the inner trailing edge attached to the feet.
  float shoulder = .092 + .045 * (1. - smoothstep(-.17, -.08, p.y));
  float reach = smoothstep(shoulder, shoulder + .087, p.x);
  float web = smoothstep(.02, .24, p.y);
  float weight = reach * (1. - web * (1. - smoothstep(.08, .33, p.x)));
  float phase = time * 3.45 + .22 * sin(time * 1.72) + .09 * side;
  float beat = .5 - .5 * cos(phase);
  float wrist = .5 - .5 * cos(phase - .68 - .36 * web);

  // Bend at the wrist first, then rotate the whole arm about the shoulder.
  // The fingers follow a fraction of a beat later and fold toward the viewer.
  const vec3 joint = vec3(.24, -.195, 0.);
  float tip = smoothstep(.215, .34, p.x);
  vec3 hand = p - joint;
  hand.xz = turn(hand.xz, tip * (.09 + .65 * wrist));
  hand.xy = turn(hand.xy, tip * (-.13 + .36 * wrist));
  p = joint + hand;
  vec3 arm = vec3(shoulder, -.06, 0.);
  p -= arm;
  p.xz = turn(p.xz, weight * (-.31 + .74 * beat));
  p.xy = turn(p.xy, weight * (-.14 + .39 * beat));
  p += arm;
  p.x *= side;
  p.xy = turn(p.xy, .035 * sin(time * 1.72) - .028 * sin(phase));
  p.y += .014 * sin(time * 1.72) + .009 * cos(phase - .5);
  light = 1. + weight * (.075 - .21 * wrist + .13 * side * sin(phase));
  float depth = 1. - .46 * p.z;
  gl_Position = vec4(p.xy * vec2(1.70, -1.70), -p.z, depth);
}`;

const fragment = `#version 300 es
precision mediump float;
in vec2 tex;
in float light;
uniform sampler2D skin;
out vec4 color;
void main() {
  color = texture(skin, tex);
  color.rgb *= light;
}`;

function mesh(columns = 64, rows = 32) {
  const vertices = new Float32Array(columns * rows * 12);
  let offset = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const u = x / columns, v = y / rows;
      const right = (x + 1) / columns, bottom = (y + 1) / rows;
      vertices.set([u, v, right, v, u, bottom, u, bottom, right, v, right, bottom], offset);
      offset += 12;
    }
  }
  return vertices;
}

export function startFlight(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext('webgl2', { depth: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  const geometry = mesh();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, geometry, gl.STATIC_DRAW);
  const uv = gl.getAttribLocation(program, 'uv');
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);

  const skin = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, skin);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  const time = gl.getUniformLocation(program, 'time');

  let elapsed = 0;
  let previous = 0;
  let animation = 0;
  const paint = () => {
    gl.uniform1f(time, elapsed / 1000);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, geometry.length / 2);
  };
  const resize = new ResizeObserver(() => {
    const side = Math.min(1280, Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio, 1.5)));
    canvas.width = canvas.height = side;
    gl.viewport(0, 0, side, side);
    paint();
    canvas.dataset.ready = 'true';
  });
  resize.observe(canvas);

  const interval = 1000 / 60;
  const tick = (now: number) => {
    animation = requestAnimationFrame(tick);
    const delta = now - previous;
    if (delta < interval - .25) return;
    const steps = Math.floor((delta + .25) / interval);
    previous += steps * interval;
    elapsed += Math.min(steps, 3) * interval;
    paint();
  };
  function resume() {
    cancelAnimationFrame(animation);
    if (document.hidden) return;
    previous = performance.now();
    animation = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', resume);
  resume();
  return () => {
    cancelAnimationFrame(animation);
    document.removeEventListener('visibilitychange', resume);
    resize.disconnect();
    delete canvas.dataset.ready;
    gl.deleteTexture(skin);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}
