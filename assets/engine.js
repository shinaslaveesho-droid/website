/* One cloud of light points runs through the whole page. Sections name the 3D form it takes (data-shape); scrolling morphs it from one to the next.
   In the hero and the portfolio the same points settle, patch by patch, into a product screen: the way an image model resolves a picture out of noise. */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, ss = function (a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, lerp = function (a, b, t) { return a + (b - a) * t; };
  var small = innerWidth < 801, G = small ? [176, 110] : [272, 170], N = G[0] * G[1];

  /* ---------- shapes: each fills N points, roughly one unit in radius ---------- */
  var seed = 7; function R() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function sph(r) { var u = R() * 2 - 1, t = R() * 6.2832, s = Math.sqrt(1 - u * u); return [r * s * Math.cos(t), r * u, r * s * Math.sin(t)]; }
  function edge(w, h, d) { var k = R() * 3 | 0, s = function () { return R() < .5 ? -.5 : .5; }; var p = [s(), s(), s()]; p[k] = R() - .5; return [p[0] * w, p[1] * h, p[2] * d]; }
  function face(w, h, d) { var k = R() * 3 | 0, p = [R() - .5, R() - .5, R() - .5]; p[k] = R() < .5 ? -.5 : .5; return [p[0] * w, p[1] * h, p[2] * d]; }
  function box(w, h, d, f) { return R() < f ? edge(w, h, d) : face(w, h, d); }
  function add(p, x, y, z) { return [p[0] + x, p[1] + y, p[2] + z]; }
  function line(a, b) { var t = R(), j = .012; return [lerp(a[0], b[0], t) + (R() - .5) * j, lerp(a[1], b[1], t) + (R() - .5) * j, lerp(a[2], b[2], t) + (R() - .5) * j]; }
  function rot(p, a, b) { var c = Math.cos(a), s = Math.sin(a), x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c; c = Math.cos(b); s = Math.sin(b); return [x, p[1] * c - z * s, p[1] * s + z * c]; }
  var nodes = []; for (var q = 0; q < 16; q++) { var gy = 1 - 2 * (q + .5) / 16, gr = Math.sqrt(1 - gy * gy), ga = q * 2.39996; nodes.push([gr * Math.cos(ga) * 1.1, gy * 1, gr * Math.sin(ga) * 1.1]); }
  var links = []; nodes.forEach(function (a, i) { nodes.map(function (b, j) { return [Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), j]; }).sort(function (x, y) { return x[0] - y[0]; }).slice(1, 4).forEach(function (n) { links.push([a, nodes[n[1]]]); }); });
  var S = {
    noise: function () { return [(R() - .5) * 5.6, (R() - .5) * 3.1, (R() - .5) * 2.4]; },
    four: function (i) { var k = i % 4, c = [[-1.05, .5], [1.05, .62], [-.85, -.6], [.95, -.5]][k], p = sph(.36 * (R() < .75 ? 1 : Math.cbrt(R()))); if (k === 1) p = box(.56, .56, .56, .5); if (k === 2) { var t = R() * 6.28, u = R() * 6.28; p = [(.32 + .12 * Math.cos(u)) * Math.cos(t), .12 * Math.sin(u), (.32 + .12 * Math.cos(u)) * Math.sin(t)]; p = rot(p, .4, .9); } if (k === 3) { var a = R(), s = 1 - a, th = R() * 6.28; p = [.42 * s * Math.cos(th), a * .8 - .4, .42 * s * Math.sin(th)]; } return add(p, c[0], c[1], 0); },
    one: function (i) { if (i % 4 === 0) { var t = R() * 6.2832, w = (R() - .5) * .3, tw = t * 1.5; return rot([(1.42 + w * Math.cos(tw)) * Math.cos(t), w * Math.sin(tw), (1.42 + w * Math.cos(tw)) * Math.sin(t)], 0, .42); } return sph(i % 9 === 0 ? Math.cbrt(R()) * .9 : .92); },
    browser: function () { var r = R(), b; if (r < .3) return box(2.3, 1.45, .1, .85); if (r < .4) return [(R() - .5) * 2.3, .52 + (R() - .5) * .012, .05]; if (r < .45) { b = sph(.04); return add(b, -1.02 + .12 * (R() * 3 | 0), .62, .06); } if (r < .68) return add(box(1.2, .58, .16, .5), -.42, .05, .14); if (r < .9) { var k = R() * 3 | 0; return add(box(.58, .42, .12, .5), -.75 + k * .72, -.48, .1 + .1 * k); } return add(box(.5, .58, .1, .5), .76, .05, .26); },
    phone: function () { var r = R(); if (r < .38) return box(.98, 1.96, .12, .8); if (r < .42) return [(R() - .5) * .3, .88, .07]; var k = R() * 4 | 0, hs = [.5, .26, .26, .2], ys = [.48, .02, -.34, -.72]; return add(box(.78, hs[k], .08, .5), k === 1 ? .2 : 0, ys[k], .14 + (k === 1 ? .28 : k === 3 ? .2 : .04)); },
    lens: function () { var r = R(); if (r < .55) { var k = R() * 6 | 0, t = R() * 6.2832, rr = [1.02, 1.02, .86, .7, .52, .3][k]; return rot([rr * Math.cos(t), rr * Math.sin(t), [-.6, .2, .34, .2, .1, .05][k] + (R() - .5) * .02], .5, -.12); } if (r < .78) { var b = R() * 8 | 0, a = b * .7854, l = R(); return rot([lerp(.86, .34, l) * Math.cos(a + l * .9), lerp(.86, .34, l) * Math.sin(a + l * .9), .24 - l * .1], .5, -.12); } var th = R() * 6.2832; return rot([1.02 * Math.cos(th), 1.02 * Math.sin(th), lerp(-.6, .2, R())], .5, -.12); },
    net: function (i) { if (i % 5 < 2) { var n = nodes[R() * 16 | 0]; return add(sph(.11 + (n === nodes[8] ? .14 : 0)), n[0], n[1], n[2]); } var l = links[R() * links.length | 0]; return line(l[0], l[1]); },
    bars: function () { var x = R() * 7 | 0, z = R() * 5 | 0, h = .12 + Math.pow((x + z * .35) / 8, 2) * 2; var p = box(.2, h, .2, .55); return rot(add(p, (x - 3) * .34, h / 2 - .8, (z - 2) * .34), -.5, .3); },
    stack: function () { var k = R() * 4 | 0, r = R(); if (r < .14) { var c = [[-.8, -.5], [.8, -.5], [.8, .5], [-.8, .5]][R() * 4 | 0]; return rot([c[0], lerp(-.9, .9, R()), c[1]], .7, .42); } if (r < .5) return rot(add(box(1.8, .16, 1.2, .7), 0, -.9 + k * .6, 0), .7, .42); var gx = R() * 4 | 0, gz = R() * 3 | 0; return rot(add(box(.26, .2 + ((gx * 7 + gz * 3 + k) % 3) * .08, .24, .6), -.62 + gx * .41, -.74 + k * .6, -.36 + gz * .36), .7, .42); },
    radar: function () { var r = R(); if (r < .6) { var k = 1 + (R() * 6 | 0), t = R() * 6.2832; return rot([k * .22 * Math.cos(t), (R() - .5) * .02, k * .22 * Math.sin(t)], 0, .62); } if (r < .85) { var l = R() * 1.32, a = -.5 + R() * R() * 1.1; return rot([l * Math.cos(a), .02 + R() * .1, l * Math.sin(a)], 0, .62); } var b = R() * 9 | 0; return rot(add(sph(.06), Math.cos(b * 2.4) * (.3 + b * .11), .1 + (b % 3) * .22, Math.sin(b * 2.4) * (.3 + b * .11)), 0, .62); },
    grid: function () { var k = R() * 3 | 0, g = function () { return ((R() * 6 | 0) - 2.5) * .36; }, p = [g(), g(), g()]; p[k] = (R() - .5) * 1.8; return rot(p, .6, .4); },
    cubes: function () { var x = R() * 3 | 0, y = R() * 3 | 0, z = R() * 3 | 0, o = (x + y * 2 + z * 3) % 4 === 0 ? 1.28 : 1; return rot(add(box(.44, .44, .44, .75), (x - 1) * .56 * o, (y - 1) * .56 * o, (z - 1) * .56 * o), .65, .42); },
    launch: function () { var t = Math.pow(R(), .7), w = .03 + (1 - t) * .34, a = R() * 6.28, rr = Math.sqrt(R()) * w; var x = lerp(-1.4, .9, t), y = -1 + Math.pow(t, 2.1) * 1.75; if (R() < .16) { var p = sph(.16 + R() * .5 * R()); return add(p, .95, .82, 0); } return [x + rr * Math.cos(a), y + rr * Math.sin(a), rr * Math.sin(a * 2)]; },
    globe: function () { var r = R(); if (r < .72) { if (R() < .5) { var la = ((R() * 11 | 0) - 5) * .262, lo = R() * 6.2832; return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)]; } var lo2 = (R() * 14 | 0) * .4488, la2 = (R() - .5) * 3.1416; return [Math.cos(la2) * Math.cos(lo2), Math.sin(la2), Math.cos(la2) * Math.sin(lo2)]; } var k = R() * 7 | 0, d = [.55, .42, .72], ds = [[-.6, .6, .5], [.9, -.3, .2], [-.2, -.7, .7], [.1, .8, -.6], [-.9, -.1, -.4], [.6, .2, -.75], [.2, .35, .92]][k], t = R(), m = [lerp(d[0], ds[0], t), lerp(d[1], ds[1], t), lerp(d[2], ds[2], t)], l = Math.hypot(m[0], m[1], m[2]) || 1, h = (1 + .42 * Math.sin(t * 3.1416)) / l; return [m[0] * h, m[1] * h, m[2] * h]; },
    funnel: function () { var t = R(), a = R() * 6.2832 + t * 5, r = .12 + t * t * 1.15; return [r * Math.cos(a), t * 1.9 - .95, r * Math.sin(a)]; }
  };
  var cache = {}, logoPts = null;
  function shape(n) { if (n === 'logo' && logoPts) return logoPts; if (cache[n]) return cache[n]; var f = S[n] || S.noise, a = new Float32Array(N * 3); seed = 7 + n.length * 31; for (var i = 0; i < N; i++) { var p = f(i); a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; } return cache[n] = a; }
  function readLogo() { var l = $('.logo img'); if (!l) return; function go() { try { var c = document.createElement('canvas'), w = c.width = 540, h = c.height = 123, x = c.getContext('2d'); x.drawImage(l, 0, 0, w, h); var d = x.getImageData(0, 0, w, h).data, on = []; for (var i = 0; i < w * h; i++) if (d[i * 4 + 3] > 120) on.push(i); if (!on.length) return; var a = new Float32Array(N * 3); for (var k = 0; k < N; k++) { var s = on[R() * on.length | 0]; a[k * 3] = ((s % w) / w - .5) * 3.1 + (R() - .5) * .006; a[k * 3 + 1] = (.5 - (s / w | 0) / h) * 3.1 * h / w + (R() - .5) * .006; a[k * 3 + 2] = (R() - .5) * .05; } logoPts = a; } catch (e) {} } if (l.complete && l.naturalWidth) go(); else l.addEventListener('load', go); }

  /* ---------- shaders ---------- */
  var ROT = 'vec3 rot(vec3 p){float cy=cos(uRot.x),sy=sin(uRot.x),cx=cos(uRot.y),sx=sin(uRot.y);p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);return vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);}';
  var VP = `#version 300 es
precision highp float;layout(location=0) in vec3 aA;layout(location=1) in vec3 aB;
uniform vec2 uG,uOff,uRot,uCov,uMouse;uniform float uT,uMix,uTime,uAsp,uW,uPx,uAl,uVel,uSpin,uFree;uniform vec3 uAt;uniform sampler2D uTex;out vec4 vC;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
${ROT}
void main(){
  float id=float(gl_VertexID);vec2 c=vec2(mod(id,uG.x),floor(id/uG.x)),uv=(c+.5)/uG,pt=floor(uv*vec2(24.,15.));float r=h(pt.x+pt.y*31.7),q=h(id+3.1);
  float e=clamp((uT-(r*.52+q*.1))/.38,0.,1.);e=e*e*(3.-2.*e);
  vec3 col=textureLod(uTex,(uv-.5)*uCov+.5,1.).rgb;float lum=dot(col,vec3(.3,.6,.1));
  float m=clamp((uMix-q*.38)/.62,0.,1.);m=m*m*(3.-2.*m);vec3 w=mix(aA,aB,m);float a=sin(m*3.1416);
  w+=a*.34*vec3(sin(q*40.+uTime*.6),cos(q*53.),sin(q*31.-uTime*.5));
  float cs=cos(uSpin),sn=sin(uSpin);vec3 sp=vec3(w.x*cs+w.z*sn,w.y,-w.x*sn+w.z*cs);w=mix(sp,w,uFree);
  w+=(.02+uVel*.22)*vec3(sin(uTime*.5+w.y*7.+q*6.),cos(uTime*.43+w.x*6.+q*9.),sin(uTime*.37+w.z*6.));
  w=w*uAt.z+vec3(uAt.xy,0.);
  vec3 pl=rot(vec3((uv.x-.5)*uW,(.5-uv.y)*uW/1.6,lum*.16*sin(e*3.1416)+(1.-smoothstep(.7,1.,uT))*lum*.1));pl.xy+=uOff;
  vec3 p=mix(w,pl,e);float b=sin(e*3.1416);p.x+=b*.22*sin(r*6.28+uTime*.4);p.y+=b*.22*cos(r*6.28);p.z+=b*.5;
  float d=3.2-p.z;vec2 nd=vec2(p.x*2.56/uAsp,p.y*2.56)/d,dm=(nd-uMouse)*vec2(uAsp,1.);float f=exp(-dot(dm,dm)*16.)*(1.-e);nd+=normalize(dm+1e-4)/vec2(uAsp,1.)*f*.11;
  gl_Position=vec4(nd*d,0.,d);float cell=uW/uG.x*2.56/3.2*uPx*.5;
  gl_PointSize=mix((1.1+1.9*h(id+2.)*h(id+4.))*uPx/900.*3.2/d,cell*1.5*3.2/d,e);
  vec3 nc=mix(vec3(.28,.48,1.),vec3(.56,.38,1.),clamp(w.x*.35+w.y*.25+.5+(q-.5)*.4,0.,1.));nc=mix(nc,vec3(1.),step(.9,h(id+8.)));nc+=f*.5;
  vC=vec4(mix(nc,col,e),mix(uAl*smoothstep(5.2,2.1,d),1.,e));
}`;
  var FP = '#version 300 es\nprecision mediump float;in vec4 vC;out vec4 o;void main(){o=vec4(vC.rgb*vC.a,vC.a);}';
  var VQ = `#version 300 es
precision highp float;uniform vec2 uOff,uRot;uniform float uAsp,uW,uPad;out vec2 vU;
${ROT}
void main(){vec2 s=vec2(gl_VertexID&1,gl_VertexID>>1);vU=(s-.5)*uPad+.5;vec3 p=rot(vec3((vU.x-.5)*uW,(.5-vU.y)*uW/1.6,0.));p.xy+=uOff;gl_Position=vec4(p.x*2.56/uAsp,p.y*2.56,0.,3.2-p.z);}`;
  var FQ = `#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uTex;uniform vec2 uCov;uniform float uA,uGlow;out vec4 o;
float box(vec2 p,float r){vec2 q=abs(p)-vec2(.8,.5)+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 p=(vU-.5)*vec2(1.6,1.);float d=box(p,.022);
 if(uGlow>.5){float g=exp(-max(d,0.)*5.2)*.34*uA;o=vec4(mix(vec3(.28,.48,1.),vec3(.53,.36,1.),vU.x)*g,0.);return;}
 float m=1.-smoothstep(-.0012,.0012,d);o=vec4(texture(uTex,(vU-.5)*uCov+.5).rgb,1.)*m*uA;}`;
  function prog(gl, v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(x); gl.attachShader(p, x); }); gl.linkProgram(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } p.u = u; return p; }

  /* ---------- the world ---------- */
  var cv = $('#world'), gl = null, P, Q, buf = {}, tex = {}, raf = 0, last = 0, T = 0, spin = 0, mx = 0, my = 0, rx = 0, ry = 0, ndx = 9, ndy = 9, sy = scrollY, vel = 0, vs = 0, paused = false, keys = [], main = null, ranges = [], lastSy = -1, qual = 1, avg = 16, seen = 0, hero = null, folio = null, dirty = true, covered = false;
  function load(it) {
    if (!gl || tex[it.img]) return tex[it.img]; var t = tex[it.img] = { t: gl.createTexture(), ok: false, cov: [1, 1] };
    function up(el, w, h) { gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); var a = w / h; t.cov = a > 1.6 ? [1.6 / a, 1] : [1, a / 1.6]; t.ok = true; }
    var m = new Image(); m.onload = function () { if (!gl) return; try { up(m, m.naturalWidth, m.naturalHeight); } catch (x) { fail(); } }; m.src = it.img;
    if (it.video) { var v = t.v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = it.video; t.up = function () { if (v.readyState > 1) try { up(v, v.videoWidth, v.videoHeight); } catch (x) { t.v = null; } }; }
    return t;
  }
  function fail() { gl = null; document.documentElement.classList.remove('gl'); heroes.forEach(function (h) { h.phase = 'hold'; h.say(); }); }
  function start() {
    if (still || !cv) return; gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) return;
    try { P = prog(gl, VP, FP); Q = prog(gl, VQ, FQ); } catch (e) { gl = null; return; }
    gl.bindVertexArray(gl.createVertexArray()); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); document.documentElement.classList.add('gl'); readLogo();
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fail(); });
  }
  function bind(n, loc) { if (n === 'logo' && !logoPts) n = 'noise'; if (!buf[n]) { buf[n] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf[n]); gl.bufferData(gl.ARRAY_BUFFER, shape(n), gl.STATIC_DRAW); } gl.bindBuffer(gl.ARRAY_BUFFER, buf[n]); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0); }

  /* scroll keyframes, rebuilt when the layout changes. x, y: position in half-screens. z: size. a: brightness */
  var narrow = function () { return innerWidth < 1061 || innerWidth / innerHeight < 1.05; };
  function build() {
    dirty = false; keys = []; main = $$('main').filter(function (m) { return !m.hidden; })[0]; hero = folio = null; if (!main) return;
    var vh = innerHeight, n = narrow(), g = $('.gen', main); if (g) hero = heroes.filter(function (h) { return h.root === g; })[0];
    var fo = $('[data-folio]', main); if (fo) folio = fo._f;
    // a faint field of points sits behind every page; a section with data-shape gathers it into a form
    var AMB = { s: 'noise', x: 0, v: 0, z: 1, a: .2 }; keys.push(Object.assign({ y: -1e9 }, AMB), Object.assign({ y: 1e9 }, AMB));
    $$('[data-shape]', main).forEach(function (el) {
      var r = el.getBoundingClientRect(), top = r.top + scrollY, d = el.dataset, at = (n ? d.atm || d.at || '0,0,1,.6' : d.at || '0,0,1,.8').split(',').map(Number), k = function (y, s) { keys.push({ y: y, s: s, x: at[0], v: at[1], z: at[2], a: at[3], sticky: d.move !== undefined, el: el }); };
      if (el === fo) { if (!folio || !folio.on) { k(top - vh * .3, 'noise'); return; } folio.keys(top, vh, keys, n); return; }
      var list = d.shape.split(' '), a0 = top - (el.classList.contains('gen') ? vh * 9 : vh * .42), a1 = Math.max(a0 + 1, top + r.height - vh * (el.classList.contains('gen') ? .95 : .9));
      if (!el.classList.contains('gen')) keys.push(Object.assign({ y: a0 - vh * .55 }, AMB), Object.assign({ y: a1 + vh * .55 }, AMB)); // drift back to the background field either side of a form
      if (el.classList.contains('plain-top')) { k(a0, list[0]); k(top + vh * .06, list[0]); keys.push({ y: top + vh * .6, s: 'noise', x: 0, v: 0, z: 1, a: .22 }); return; }
      if (list.length === 1) { k(a0, list[0]); k(a1, list[0]); return; }
      list.forEach(function (s, i) { var seg = (r.height - vh) / (list.length - 1 || 1), y = top + seg * i; k(i ? y - seg * .22 : a0, s); k(y + seg * .22, s); });
    });
    keys.sort(function (a, b) { return a.y - b.y; });
    ranges = $$('[data-shape]', main).map(function (el) { var b = el.getBoundingClientRect(); return [b.top + scrollY, b.bottom + scrollY]; });
    scrubs.forEach(function (s) { s.vis = main.contains(s.el); if (!s.vis) return; var b = s.el.getBoundingClientRect(); s.top = b.top + scrollY; s.h = s.el.offsetHeight; s.p = ''; });
    if (folio && folio.on) folio.top = folio.el.getBoundingClientRect().top + scrollY;
    lastSy = -1;
  }
  function state(y) {
    if (!keys.length) return null; var i = 0; while (i < keys.length - 1 && keys[i + 1].y <= y) i++;
    var A = keys[i], B = keys[i + 1] || A, t = B === A ? 0 : clamp((y - A.y) / (B.y - A.y || 1), 0, 1), e = t * t * (3 - 2 * t);
    return { A: A.s, B: B.s, m: A.s === B.s ? 0 : t, x: lerp(A.x, B.x, e), v: lerp(A.v, B.v, e), z: lerp(A.z, B.z, e), a: lerp(A.a, B.a, e) };
  }
  function size() { var d = Math.min(devicePixelRatio || 1, 1.5) * qual, w = cv.clientWidth * d | 0, h = cv.clientHeight * d | 0; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); dirty = true; } }
  function frame(now) {
    raf = 0; if (last && now - last < 120) { avg = lerp(avg, now - last, .04); if (++seen > 120 && avg > 36 && qual > .62) { qual -= .18; seen = 0; } }
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (!paused) T += dt; spin += paused ? 0 : dt * .22;
    if (dirty) build(); var ty = scrollY, d = ty - sy; sy += d * (1 - Math.exp(-dt * 11)); if (Math.abs(d) < .4) sy = ty; vel = lerp(vel, clamp(Math.abs(d) / 260, 0, 1), .16);
    scrub(sy, ty); if (hero) hero.tick(dt); if (gl) { size(); rx += (mx - rx) * .05; ry += (my - ry) * .05; draw(); }
    raf = requestAnimationFrame(frame);
  }
  function draw() {
    var st = state(sy), vh = innerHeight, any = ranges.some(function (g) { return g[1] > sy && g[0] < sy + vh; });
    if (!st) { if (!covered) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); covered = true; } return; } covered = false;
    var w = cv.width, h = cv.height, asp = w / h, wv = 2.5 * asp, W = 1, off = [0, 0], Rr = [0, 0], f = 0, t = null, quadA = 0;
    if (hero && sy < vh * 1.1) {
      f = hero.form * (1 - ss(.04, .62, sy / vh)); t = load(hero.items[hero.cur]); quadA = ss(.86, 1, f);
      if (!narrow()) { W = Math.min(wv * .6, 2.95); off = [wv * .5 - W * .43, .02 + sy / vh * 1.6]; Rr = [-.34 + rx * .16 + Math.sin(T * .35) * .025, .07 + ry * .1]; }
      else { W = wv * .9; var cy = 92 + cv.clientWidth * .9 / 3.2 - sy; off = [0, (1 - 2 * cy / vh) / .8]; Rr = [-.14 + rx * .16 + Math.sin(T * .35) * .025, .07]; }
      if (t && t.v && !paused && f > .5) { var pr = t.v.paused && t.v.play(); if (pr && pr.catch) pr.catch(function () {}); t.up(); }
    } else if (folio && folio.on && folio.plane) { var pl = folio.plane; f = pl.f; t = load(pl.it); W = pl.w / innerWidth * 2 * asp / .8; off = [(pl.cx / innerWidth * 2 - 1) * asp / .8, (1 - 2 * pl.cy / vh) / .8]; Rr = [0, 0]; }
    if (!t || !t.ok) f = 0;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); if (t && t.ok) gl.bindTexture(gl.TEXTURE_2D, t.t); var cov = t ? t.cov : [1, 1];
    function quad(pad, a, glow) { gl.useProgram(Q); var u = Q.u; gl.uniform2fv(u.uOff, off); gl.uniform2fv(u.uRot, Rr); gl.uniform2fv(u.uCov, cov); gl.uniform1f(u.uAsp, asp); gl.uniform1f(u.uW, W); gl.uniform1f(u.uPad, pad); gl.uniform1f(u.uA, a); gl.uniform1f(u.uGlow, glow); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (f > .01) quad(2.2, f * .9, 1);
    if (quadA < 1) { gl.useProgram(P); var u = P.u; bind(st.A, 0); bind(st.B, 1); gl.uniform2fv(u.uG, G); gl.uniform2fv(u.uOff, off); gl.uniform2fv(u.uRot, Rr); gl.uniform2fv(u.uCov, cov); gl.uniform2f(u.uMouse, ndx, ndy); gl.uniform1f(u.uT, f); gl.uniform1f(u.uMix, st.m); gl.uniform1f(u.uTime, T); gl.uniform1f(u.uAsp, asp); gl.uniform1f(u.uW, W); gl.uniform1f(u.uPx, h); gl.uniform1f(u.uAl, st.a); gl.uniform1f(u.uVel, vel); gl.uniform1f(u.uSpin, st.A === 'logo' || st.B === 'logo' || st.A === 'four' ? Math.sin(T * .4) * .22 : Math.sin(spin * 1.4) * .62); var fr = function (s) { return s === 'noise' || s === 'logo' ? 1 : 0; }; gl.uniform1f(u.uFree, lerp(fr(st.A), fr(st.B), st.m)); gl.uniform3f(u.uAt, st.x * wv * .5, st.v * 1.25, st.z); gl.drawArrays(gl.POINTS, 0, N); }
    if (quadA > 0) { gl.useProgram(P); quad(1, quadA, 0); }
  }

  /* ---------- scroll progress for CSS: --p on every [data-scrub] ---------- */
  var scrubs = [];
  function scrub(y, real) {
    if (Math.abs(y - lastSy) < .15) return; lastSy = y; var vh = innerHeight;
    scrubs.forEach(function (s) {
      if (!s.vis) return; var top = s.top - y, p;
      if ((top > vh * 1.5 || top + s.h < -vh * .5) && (s.p === '0.0000' || s.p === '1.0000')) return;
      if (s.k === 'pin') p = -top / Math.max(1, s.h - vh); else if (s.k === 'enter') p = (vh - top) / (vh * .75); else p = (vh - top) / (vh + s.h);
      p = clamp(p, 0, 1).toFixed(4); if (p !== s.p) { s.p = p; s.el.style.setProperty('--p', p); if (s.f) s.f(+p); }
    });
    if (folio && folio.on) folio.tick(y, real);
  }

  /* ---------- heroes: prompt, chips, captions ---------- */
  var heroes = $$('[data-engine]').map(function (root) {
    var H = { root: root, items: JSON.parse(root.dataset.engine), cur: 0, next: 0, form: 0, phase: 'in', held: 0 }, img = $('.gen-img', root), chips = $$('[data-go]', root), cap = $('[data-cap]', root), open = $('[data-open]', root), f = $('form', root), inp = f && $('input', f), typing, auto = !still && H.items.length > 1;
    function type(s) { if (!inp) return; clearInterval(typing); var i = 0; inp.placeholder = ''; typing = setInterval(function () { inp.placeholder = s.slice(0, ++i); if (i >= s.length) clearInterval(typing); }, 26); }
    H.say = function () { var it = H.items[H.cur], ph = H.phase; chips.forEach(function (c, k) { c.setAttribute('aria-pressed', k === H.cur); }); if (cap) cap.textContent = ph === 'in' && gl ? 'Generating an example…' : it.cap; if (open) open.dataset.open = it.id; if (ph === 'in' && auto && it.ask) type(it.ask); };
    H.go = function (i, user) { if (user) auto = false; if (i === H.cur && H.phase !== 'out') { if (user) H.say(); return; } H.next = i; load(H.items[i]); if (!gl) { H.cur = i; H.phase = 'hold'; if (img) img.src = H.items[i].img; return H.say(); } H.phase = 'out'; };
    H.tick = function (dt) {
      if (!gl) return; var t = load(H.items[H.cur]);
      if (H.phase === 'in') { if (t && t.ok) H.form = Math.min(1, H.form + dt / 2.1); if (H.form >= 1) { H.phase = 'hold'; H.held = 0; H.say(); H.items.forEach(load); } }
      else if (H.phase === 'out') { H.form = Math.max(0, H.form - dt / .95); if (H.form <= 0) { if (t && t.v) t.v.pause(); H.cur = H.next; H.phase = 'in'; H.say(); } }
      else { H.held += dt; if (auto && !paused && H.held > 4.6 && sy < innerHeight * .3) H.go((H.cur + 1) % H.items.length); }
    };
    chips.forEach(function (c, k) { c.addEventListener('click', function () { H.go(k, true); if (inp) { inp.value = ''; clearInterval(typing); inp.placeholder = H.items[k].ask; } }); });
    if (f) {
      inp.addEventListener('focus', function () { auto = false; });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var v = (inp.value || inp.placeholder).toLowerCase(), best = H.cur, tp = 0;
        H.items.forEach(function (it, k) { var n = it.keys.filter(function (w) { return new RegExp('(^|[^a-z])' + w).test(v); }).length; if (n > tp) { tp = n; best = k; } });
        if (inp.value.trim()) try { sessionStorage.setItem('lv-idea', inp.value.trim()); } catch (x) {}
        H.go(best, true);
      });
    }
    return H;
  });

  /* ---------- portfolio fly-through ---------- */
  $$('[data-folio]').forEach(function (el) {
    var F = el._f = { el: el, on: false, plane: null }, arts = $$('.fol', el), nav = $$('[data-jumpto]', el), STEP = 1.3, cur = -2, vh = innerHeight, meta = arts.map(function (a) { var l = $('.pc.lg', a), im = $('img,video', l); return { a: a, lead: l, box: $('.pc-f', l), shape: a.dataset.form, it: { img: a.dataset.tex } }; });
    F.enable = function () { F.on = !still && innerHeight > 520; el.classList.toggle('pinned', F.on); el.style.height = F.on ? (100 + 70 + arts.length * STEP * 100) + 'svh' : ''; dirty = true; };
    F.keys = function (top, vh, keys, n) {
      var st = STEP * vh, p = n ? { x: 0, v: .5, z: .46, a: .9 } : { x: .24, v: .04, z: 1, a: .95 }, big = n ? { x: 0, v: -.1, z: 1, a: .35 } : { x: .2, v: 0, z: 1.3, a: .42 };
      function k(y, s, o) { keys.push({ y: y, s: s, x: o.x, v: o.v, z: o.z, a: o.a }); }
      k(top - vh * .5, 'funnel', big); k(top + vh * .3, 'funnel', big);
      meta.forEach(function (m, i) { var s = top + vh * .7 + i * st; k(s, m.shape, p); k(s + st * .84, m.shape, p); });
      k(top + vh * .7 + arts.length * st + vh * .2, 'noise', { x: 0, v: 0, z: 1, a: .7 });
    };
    F.tick = function (y, real) {
      vh = innerHeight; var top = F.top, rel = y - top - vh * .7, st = STEP * vh, i = Math.floor((rel + st * .06) / st), q = rel / st - i; F.plane = null;
      el.style.setProperty('--in', clamp((y - top + vh * .2) / (vh * .5), 0, 1).toFixed(3)); el.style.setProperty('--gone', ss(vh * .25, vh * .62, y - top).toFixed(3));
      if (i !== cur) { cur = i; meta.forEach(function (m, k) { m.a.classList.toggle('on', k === i); m.a.inert = k !== i; }); nav.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'step' : 'false'); }); var bar = nav[0] && nav[0].parentNode, nb = nav[i]; if (bar && nb && bar.scrollWidth > bar.clientWidth + 1) bar.scrollTo({ left: nb.offsetLeft - (bar.clientWidth - nb.offsetWidth) / 2, behavior: 'smooth' }); }
      var m = meta[i]; if (!m) return; var last = i === arts.length - 1;
      var lead = ss(.1, .44, q), out = last ? 0 : ss(.86, .99, q), set = function (k, v) { m.a.style.setProperty(k, v.toFixed(4)); };
      set('--h', ss(-.06, .1, q)); set('--lead', lead); set('--c1', ss(.42, .6, q)); set('--c2', ss(.48, .66, q)); set('--out', out); set('--q', clamp(q, 0, 1));
      
    };
    nav.forEach(function (b, k) { b.addEventListener('click', function () { var top = el.getBoundingClientRect().top + scrollY; scrollTo({ top: top + innerHeight * .7 + (k + .64) * STEP * innerHeight, behavior: 'smooth' }); }); });
  });

  /* ---------- patch reveal: anything marked data-res resolves in blocks, like the cloud ---------- */
  function frames(b, cols, rows) { var out = [], c = document.createElement('canvas'), x = c.getContext('2d'), o = []; c.width = cols * b; c.height = rows * b; for (var i = 0; i < cols * rows; i++) o.push(Math.random()); for (var f = 1; f <= 9; f++) { x.clearRect(0, 0, cols * b, rows * b); for (i = 0; i < o.length; i++) if (o[i] < f / 9) x.fillRect((i % cols) * b, (i / cols | 0) * b, b, b); out.push('url(' + c.toDataURL() + ')'); } return { f: out, s: cols * b + 'px ' + rows * b + 'px' }; }
  var FT = null, FI = null;
  function resolve(el, d) { var F = el.matches('h1,h2,h3,p,dt,li,dl,ul') ? FT : FI, n = 0; el.style.maskSize = el.style.webkitMaskSize = F.s; el.style.imageRendering = 'auto'; (function step() { if (n >= F.f.length) { el.style.maskImage = el.style.webkitMaskImage = el.style.maskSize = el.style.webkitMaskSize = ''; return; } el.style.maskImage = el.style.webkitMaskImage = F.f[n++]; el.classList.add('seen'); setTimeout(step, 62); })(); }
  if (!still) {
    document.documentElement.classList.add('anim'); FT = frames(12, 24, 20); FI = frames(38, 20, 14);
    var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; ro.unobserve(e.target); setTimeout(resolve, +(e.target.dataset.res || 0), e.target); }); }, { rootMargin: '0px 0px -12% 0px', threshold: .05 });
    $$('[data-res]').forEach(function (e) { ro.observe(e); });
  }
  scrubs = $$('[data-scrub]').map(function (e) { return { el: e, k: e.dataset.scrub, f: null }; });
  $$('.procs').forEach(function (el) { scrubs.forEach(function (s) { if (s.el === el) s.f = function (p) { var k = Math.min(2, Math.floor(p * 3)); el.style.setProperty('--t', (k + ss(.24, .76, p * 3 - k)).toFixed(4)); }; }); });
  window.LV_SCRUB = function (el, fn) { scrubs.forEach(function (s) { if (s.el === el) s.f = fn; }); };

  setTimeout(function () {
    var todo = Object.keys(S), ric = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
    function next() { var n = todo.shift(); if (!n || !gl) return; if (!buf[n]) { buf[n] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf[n]); gl.bufferData(gl.ARRAY_BUFFER, shape(n), gl.STATIC_DRAW); } ric(next); }
    ric(next);
  }, 900);
  document.dispatchEvent(new CustomEvent('lv-engine'));
  start(); $$('[data-folio]').forEach(function (e) { e._f.enable(); }); heroes.forEach(function (h) { if (!gl) h.phase = 'hold'; h.say(); });
  if (still) { scrubs.forEach(function (s) { s.el.style.setProperty('--p', 1); }); return; }
  // no pointer effect: the field drifts on its own
  document.addEventListener('lv-pause', function (e) { paused = e.detail; });
  addEventListener('resize', function () { dirty = true; }); addEventListener('load', function () { dirty = true; }); new ResizeObserver(function () { dirty = true; }).observe(document.body);
  document.addEventListener('lv-page', function () { dirty = true; sy = scrollY; heroes.forEach(function (h) { h.form = 0; h.phase = 'in'; }); });
  document.addEventListener('visibilitychange', function () { last = 0; });
  raf = requestAnimationFrame(frame);
})();
