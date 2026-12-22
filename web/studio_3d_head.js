window.Studio3DHead = (function () {
  const VS = `attribute vec2 a_pos; void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;
  const FS = `
  precision highp float;
  uniform vec2 u_res;
  uniform float u_yaw;
  uniform float u_mode; // 0 = девушка, 1 = мужчина, 2 = обрубовка
  uniform vec3 u_bg;
  uniform vec3 u_hairCol;
  uniform float u_hairLen;
  uniform int u_lCount;
  uniform vec4 u_lPos[8];
  uniform vec4 u_lCol[8];
  uniform vec4 u_lOpt[8];

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }
  float sdEllipsoid(vec3 p, vec3 r) {
    float k0 = length(p / r);
    float k1 = length(p / (r * r));
    return k0 * (k0 - 1.0) / max(k1, 1e-4);
  }
  float sdCap(vec3 p, vec3 a, vec3 b, float r) {
    vec3 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h) - r;
  }
  vec3 rotY(vec3 p, float a) {
    float c = cos(a), s = sin(a);
    return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
  }
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
  }

  vec2 mapScene(vec3 p) {
    vec3 q = rotY(p - vec3(0.0, 0.08, 0.0), u_yaw);
    float male = step(0.5, u_mode) * step(u_mode, 1.5);
    float isPlanes = step(1.5, u_mode);
    float wScale = mix(0.93, 1.05, male);
    float jawW = mix(0.72, 0.92, male);

    float cranium = sdEllipsoid(q - vec3(0.0, 0.16, -0.05), vec3(0.75 * wScale, 0.92, 0.85));
    float jaw = sdEllipsoid(q - vec3(0.0, -0.34, 0.07), vec3(0.58 * jawW, 0.68, 0.71));
    float head = smin(cranium, jaw, 0.22);

    vec3 qs = vec3(abs(q.x), q.y, q.z);
    // Скулы и надбровные дуги
    float cheek = sdEllipsoid(qs - vec3(0.41 * wScale, -0.04, 0.43), vec3(0.26, 0.20, 0.25));
    head = smin(head, cheek, 0.16);
    float brow = sdCap(qs, vec3(0.05, 0.21, 0.69), vec3(0.45 * wScale, 0.18, 0.54), mix(0.055, 0.088, male));
    head = smin(head, brow, 0.10);

    // Глазницы, глазные яблоки и веки
    float socket = sdEllipsoid(qs - vec3(0.27 * wScale, 0.10, 0.65), vec3(0.16, 0.11, 0.16));
    head = max(head, -socket * 0.68);
    vec3 pe = qs - vec3(0.27 * wScale, 0.09, 0.57);
    float eye = sdEllipsoid(pe, vec3(0.115, 0.095, 0.105));
    float upLid = max(sdEllipsoid(pe - vec3(0.0, 0.012, 0.006), vec3(0.125, 0.098, 0.115)), -(pe.y - 0.028 + 0.55 * pe.x * pe.x));
    float loLid = max(sdEllipsoid(pe - vec3(0.0, -0.008, 0.003), vec3(0.122, 0.095, 0.112)), (pe.y + 0.036 - 0.45 * pe.x * pe.x));
    head = smin(head, min(upLid, loLid), 0.015);

    // Нос (переносица, спинка, кончик, крылья, ноздри)
    float noseBridge = sdCap(q, vec3(0.0, 0.17, 0.70), vec3(0.0, -0.14, 0.93), mix(0.056, 0.068, male));
    float noseTip = sdEllipsoid(q - vec3(0.0, -0.16, 0.94), vec3(0.072, 0.068, 0.082));
    float nostril = sdEllipsoid(qs - vec3(0.095, -0.19, 0.83), vec3(0.052, 0.048, 0.062));
    float nose = smin(smin(noseBridge, noseTip, 0.06), nostril, 0.045);
    float nhole = length(qs - vec3(0.055, -0.23, 0.85)) - 0.026;
    nose = max(nose, -nhole);
    head = smin(head, nose, 0.07);

    // Фильтр, губы и подбородок
    float philtrum = sdCap(q, vec3(0.0, -0.22, 0.82), vec3(0.0, -0.34, 0.80), 0.028);
    head = max(head, -philtrum * 0.45);
    float uLip = sdCap(qs, vec3(0.0, -0.345, 0.79), vec3(0.185, -0.365, 0.68), 0.042);
    float lLip = sdCap(qs, vec3(0.0, -0.415, 0.77), vec3(0.165, -0.42, 0.66), 0.048);
    float mouthSlit = sdCap(qs, vec3(0.0, -0.382, 0.82), vec3(0.19, -0.385, 0.68), 0.012);
    float lips = max(smin(uLip, lLip, 0.022), -mouthSlit);
    float chin = sdEllipsoid(q - vec3(0.0, -0.63, 0.62), vec3(mix(0.16, 0.22, male), 0.15, 0.18));
    head = smin(smin(head, lips, 0.03), chin, 0.13);

    // Уши, шея и плечи
    float ear = sdEllipsoid(qs - vec3(0.75 * wScale, -0.01, -0.08), vec3(0.055, 0.21, 0.12));
    head = smin(head, ear, 0.04);
    float neck = sdCap(p, vec3(0.0, -0.55, -0.10), vec3(0.0, -1.35, -0.14), mix(0.34, 0.43, male));
    float shoulders = sdEllipsoid(p - vec3(0.0, -1.52, -0.16), vec3(mix(1.42, 1.72, male), 0.46, 0.66));
    float body = smin(smin(head, neck, 0.20), shoulders, 0.26);

    float d = body, mat = 1.0;
    if (lips < body + 0.008 && q.y < -0.30 && q.y > -0.48 && q.z > 0.62) mat = 4.0;
    if (eye < d) { d = eye; mat = 2.0; }

    // Волосы с волной прядей (скрыты в режиме "Обрубовка")
    if (isPlanes < 0.5 && u_hairLen > 0.05) {
      float wave = 0.018 * sin(q.x * 16.0 + q.y * 8.0) + 0.012 * cos(q.z * 14.0 - q.y * 10.0);
      float hTop = sdEllipsoid(q - vec3(0.0, 0.25, -0.09), vec3(0.82 * wScale, 0.96, 0.93)) + wave;
      float hCut = q.y - mix(0.22, -0.58, u_hairLen);
      float hair = max(max(hTop, -hCut), -(head + 0.012));
      if (male < 0.5 && u_hairLen > 0.35) {
        float sideLock = sdEllipsoid(qs - vec3(0.62, -0.38, -0.22), vec3(0.24, 0.68 * u_hairLen, 0.30)) + wave;
        hair = smin(hair, sideLock, 0.16);
      }
      if (hair < d) { d = hair; mat = 3.0; }
    }
    return vec2(d, mat);
  }
  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.0035, 0.0);
    vec3 n = normalize(vec3(
      mapScene(p + e.xyy).x - mapScene(p - e.xyy).x,
      mapScene(p + e.yxy).x - mapScene(p - e.yxy).x,
      mapScene(p + e.yyx).x - mapScene(p - e.yyx).x
    ));
    // В режиме "Обрубовка" (u_mode >= 1.5) квантуем нормали на скульптурные плоскости Азаро
    if (u_mode > 1.5) {
      float stepN = 3.4;
      n = normalize(floor(n * stepN + 0.5) / stepN);
    }
    return n;
  }

  float calcAO(vec3 p, vec3 n) {
    float occ = 0.0, sca = 1.0;
    for (int i = 1; i <= 4; i++) {
      float h = 0.035 * float(i);
      float d = mapScene(p + n * h).x;
      occ += (h - d) * sca;
      sca *= 0.62;
    }
    return clamp(1.0 - 2.4 * occ, 0.15, 1.0);
  }

  float calcSoftShadow(vec3 ro, vec3 rd, float k) {
    float res = 1.0, t = 0.035;
    for (int i = 0; i < 26; i++) {
      float h = mapScene(ro + rd * t).x;
      res = min(res, k * h / t);
      t += clamp(h, 0.025, 0.24);
      if (res < 0.02 || t > 2.8) break;
    }
    return clamp(res, 0.0, 1.0);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    vec3 ro = vec3(0.0, -0.06, 3.35);
    vec3 rd = normalize(vec3(uv * 1.12, -1.65));

    float t = 0.0, mat = 0.0;
    for (int i = 0; i < 68; i++) {
      vec2 h = mapScene(ro + rd * t);
      if (h.x < 0.0028) { mat = h.y; break; }
      t += h.x;
      if (t > 6.0) break;
    }

    if (mat < 0.5) {
      float vig = 1.0 - 0.26 * dot(uv, uv);
      gl_FragColor = vec4(u_bg * vig, 1.0);
      return;
    }

    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = -rd;
    float isPlanes = step(1.5, u_mode);

    // Микротекстура кожи (убирает пластиковый блеск)
    float pore = (noise(p * 42.0) - 0.5) * 0.035 * (1.0 - isPlanes);
    vec3 skinBase = vec3(0.89, 0.71, 0.61) + pore;
    vec3 albedo = isPlanes > 0.5 ? vec3(0.86, 0.85, 0.82)
                : (mat > 3.5 ? vec3(0.70, 0.43, 0.39)
                : (mat > 2.5 ? u_hairCol
                : (mat > 1.5 ? vec3(0.95) : skinBase)));

    // Детализация глаз (радужка и зрачок) и бровей
    vec3 q = rotY(p - vec3(0.0, 0.08, 0.0), u_yaw);
    float wScale = mix(0.93, 1.05, step(0.5, u_mode) * step(u_mode, 1.5));
    if (isPlanes < 0.5) {
      if (mat > 1.5 && mat < 2.5) {
        float iris = length(vec2(abs(q.x) - 0.27 * wScale, q.y - 0.09));
        if (iris < 0.046) albedo = iris < 0.020 ? vec3(0.03) : vec3(0.20, 0.33, 0.44);
      } else if (mat < 1.5) {
        // Тёмные брови над надбровной дугой
        float bx = abs(q.x) - 0.26 * wScale;
        float by = q.y - (0.235 - 0.14 * bx * bx);
        if (abs(bx) < 0.17 && abs(by) < 0.022 && q.z > 0.55) {
          albedo = mix(albedo, u_hairCol * 0.75, 0.65);
        }
      }
    }

    float ao = calcAO(p, n);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 2.1);
    vec3 col = albedo * 0.06 * ao + u_bg * rim * 0.36;

    for (int i = 0; i < 8; i++) {
      if (i >= u_lCount) break;
      vec3 lDir = normalize(u_lPos[i].xyz);
      float intensity = u_lPos[i].w;
      vec3 lCol = u_lCol[i].rgb;
      float isNeg = u_lCol[i].a;
      float wrap = u_lOpt[i].x;
      float specPow = u_lOpt[i].y;
      float specAmp = u_lOpt[i].z;
      float shape = u_lOpt[i].w;

      float ndl = dot(n, lDir);
      if (isNeg > 0.5) {
        col -= max(0.0, ndl) * 0.14;
        continue;
      }

      float diff = max(0.0, (ndl + wrap) / (1.0 + wrap));
      float shK = mix(20.0, 4.2, clamp(wrap * 2.0, 0.0, 1.0));
      float sh = (ndl > -wrap) ? calcSoftShadow(p + n * 0.014, lDir, shK) : 0.0;
      sh = mix(sh, 1.0, wrap * 0.42);

      // Подповерхностное рассеивание кожи (SSS) в полутени
      vec3 sss = vec3(0.0);
      if (isPlanes < 0.5 && mat < 1.5) {
        float sssBand = smoothstep(-0.28, 0.22, ndl) * (1.0 - smoothstep(0.05, 0.55, ndl));
        sss = vec3(0.24, 0.065, 0.03) * sssBand * 0.65;
      }

      vec3 hVec = normalize(lDir + v);
      float ndh = max(0.0, dot(n, hVec));
      float spec = pow(ndh, specPow) * specAmp * (isPlanes > 0.5 ? 0.25 : 1.0);

      // Блики насадок в глазах (catchlights: октобокс, кольцо, прямоугольник, точка)
      if (isPlanes < 0.5 && mat > 1.5 && mat < 2.5) {
        vec3 refl = reflect(-v, n);
        float cDot = max(0.0, dot(refl, lDir));
        float catchSize = mix(0.9965, 0.974, clamp(wrap * 1.8, 0.0, 1.0));
        float cl = smoothstep(catchSize, catchSize + 0.007, cDot);
        if (shape > 1.5 && shape < 2.5) {
          cl *= (1.0 - smoothstep(catchSize + 0.008, catchSize + 0.012, cDot));
        }
        spec += cl * 2.6;
      }

      col += (albedo * diff * 0.86 * mix(0.45, 1.0, ao) + sss + vec3(spec)) * lCol * intensity * sh;
    }

    vec3 c = clamp(col, 0.0, 1.25);
    vec3 nCol = min(vec3(1.0), c);
    vec3 sCol = nCol * nCol * (3.0 - 2.0 * nCol);
    gl_FragColor = vec4(clamp(mix(nCol, sCol, 0.72), 0.0, 1.0), 1.0);
  }
  `;

  let gl = null, prog = null, locs = {};
  function initGL(cvs) {
    if (gl && gl.canvas === cvs) return true;
    gl = cvs.getContext("webgl", { antialias: true, preserveDrawingBuffer: true });
    if (!gl) return false;
    const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); return sh; };
    prog = gl.createProgram();
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    ["u_res", "u_yaw", "u_mode", "u_bg", "u_hairCol", "u_hairLen", "u_lCount", "u_lPos", "u_lCol", "u_lOpt"].forEach(k => {
      locs[k] = gl.getUniformLocation(prog, k);
    });
    return true;
  }

  function render(cvs, opts) {
    if (!initGL(cvs)) return false;
    gl.viewport(0, 0, cvs.width, cvs.height);
    gl.useProgram(prog);
    gl.uniform2f(locs.u_res, cvs.width, cvs.height);
    gl.uniform1f(locs.u_yaw, (opts.yawDeg || 0) * Math.PI / 180.0);
    gl.uniform1f(locs.u_mode, opts.mode ?? (opts.isMale ? 1.0 : 0.0));
    gl.uniform3fv(locs.u_bg, opts.bgRgb || [0.12, 0.13, 0.16]);
    gl.uniform3fv(locs.u_hairCol, opts.hairRgb || [0.17, 0.11, 0.08]);
    gl.uniform1f(locs.u_hairLen, opts.hairLen ?? 0.55);

    const lights = (opts.lights || []).slice(0, 8);
    gl.uniform1i(locs.u_lCount, lights.length);
    const posArr = new Float32Array(32), colArr = new Float32Array(32), optArr = new Float32Array(32);
    lights.forEach((l, i) => {
      posArr.set([l.x, l.y, l.z, l.i], i * 4);
      colArr.set([l.r, l.g, l.b, l.isNeg ? 1.0 : 0.0], i * 4);
      optArr.set([l.wrap, l.specPow, l.specAmp, l.shape || 0], i * 4);
    });
    gl.uniform4fv(locs.u_lPos, posArr);
    gl.uniform4fv(locs.u_lCol, colArr);
    gl.uniform4fv(locs.u_lOpt, optArr);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  }
  return { render };
})();