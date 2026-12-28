// Stakan: WebGL'da chizilgan foto. Sachragan qaymoq oqib turadi, stakan silkinganda chayqaladi,
// yorug'lik kursorga ergashadi. WebGL bo'lmasa oddiy <img> qoladi.
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
varying vec2 v; uniform sampler2D img; uniform float time, aspect, glow; uniform vec2 slosh, light, px;
const float PAD = ${(1 / 0.86).toFixed(5)};
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec2 flow(vec2 p,float t){return vec2(n(p+vec2(0.,t))+.5*n(p*2.1+vec2(4.,t*1.6)),n(p+vec2(7.3,t*.8))+.5*n(p*2.1+vec2(9.,t*1.3)))-.75;}
vec4 tex(vec2 u){vec2 s=smoothstep(vec2(-.002),vec2(.004),u)*smoothstep(vec2(-.002),vec2(.004),1.-u);return texture2D(img,u)*s.x*s.y;}
float lum(vec4 c){return dot(c.rgb,vec3(.3,.55,.15));}
void main(){
  vec2 uv=(v-.5)*PAD+.5;
  vec2 p=vec2(uv.x*aspect,uv.y)-vec2(.39*aspect,.39);
  float up=dot(p,vec2(-.241,-.970));                 // stakan og'zidan balandlik
  float splash=smoothstep(.0,.30,up);
  float body=smoothstep(-.03,-.09,up)*smoothstep(-.62,-.5,up);
  float logo=1.-smoothstep(.13,.24,length((uv-vec2(.51,.67))*vec2(1.,1.35)));
  vec2 d=flow(uv*vec2(3.,3.6),time*.42)*.034*splash;
  d+=slosh*splash*(.35+up*1.9);
  d+=(flow(uv*4.2+3.,time*.16)*.011+slosh*.10)*body*(1.-logo);
  d.x/=aspect;
  vec4 c=tex(uv+d);
  float e=2.2; float gx=lum(tex(uv+d+vec2(px.x*e,0.)))-lum(tex(uv+d-vec2(px.x*e,0.)));
  float gy=lum(tex(uv+d+vec2(0.,px.y*e)))-lum(tex(uv+d-vec2(0.,px.y*e)));
  float spec=dot(vec2(gx,gy),light);
  float beam=exp(-pow(dot(uv-.5,vec2(.93,.36))-light.x*.42,2.)*26.);
  c.rgb+=c.a*(spec*.55+beam*.085*glow);
  gl_FragColor=vec4(clamp(c.rgb,0.,c.a),c.a);
}`;

export function createCup(root) {
  const image = root.querySelector('img'), canvas = root.querySelector('canvas');
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('cup shader:', gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['time', 'aspect', 'slosh', 'light', 'px', 'glow'].map((k) => [k, gl.getUniformLocation(prog, k)]));
  let ready = false, lost = false;
  image.decode().then(() => {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
    gl.uniform1f(u.aspect, image.naturalWidth / image.naturalHeight); gl.uniform2f(u.px, 1 / image.naturalWidth, 1 / image.naturalHeight);
    ready = true;
  }).catch(() => {});
  canvas.addEventListener('webglcontextlost', () => { lost = true; root.classList.remove('is-live'); });
  return {
    resize(w, h, dpr) { canvas.width = Math.round((w / 0.86) * dpr); canvas.height = Math.round((h / 0.86) * dpr); gl.viewport(0, 0, canvas.width, canvas.height); },
    draw(t, slosh, light, glow) {
      if (!ready || lost) return;
      gl.uniform1f(u.time, t); gl.uniform2f(u.slosh, slosh[0], slosh[1]); gl.uniform2f(u.light, light[0], light[1]); gl.uniform1f(u.glow, glow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      root.classList.add('is-live');
    },
  };
}
