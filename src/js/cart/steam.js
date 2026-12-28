// Issiq mahsulotlar ustidagi bug': har biriga alohida to'rtburchak, fbm shovqindan (WebGL).
const V = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const F = `precision mediump float;varying vec2 v;uniform float t,s,a;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+7.)*.15;}
void main(){float y=v.y,x=v.x-.5;x+=(f(vec2(s,y*1.6-t*.22))-.5)*.62*y;x+=sin(y*5.-t*.9+s)*.03*y;
float w=mix(.10,.30,y),c=smoothstep(w,0.,abs(x));
float m=f(vec2(x*5.+s*9.,y*2.3-t*.34));m=smoothstep(.36,.82,m);
float o=m*c*smoothstep(0.,.10,y)*smoothstep(1.,.35,y)*a;gl_FragColor=vec4(vec3(1.,.965,.92)*o,o);}`;

export function createSteam(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return { resize() {}, draw() {} };
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, V)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST);
  const u = { t: gl.getUniformLocation(pr, 't'), s: gl.getUniformLocation(pr, 's'), a: gl.getUniformLocation(pr, 'a') }; let H = 0, r = 1, blank = true;
  return {
    resize(w, h) { r = Math.min(devicePixelRatio || 1, 1.25); H = h; canvas.width = w * r; canvas.height = h * r; },
    /** plumes: [{x, y (asosi), w, h, seed, a}] — CSS px */
    draw(plumes, t) {
      if (!plumes.length && blank) return;
      gl.scissor(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); blank = !plumes.length;
      for (const q of plumes) { const b = [(q.x - q.w / 2) * r, (H - q.y) * r, q.w * r, q.h * r].map(Math.round); gl.viewport(...b); gl.scissor(...b); gl.uniform1f(u.t, t); gl.uniform1f(u.s, q.seed); gl.uniform1f(u.a, q.a); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    },
  };
}
