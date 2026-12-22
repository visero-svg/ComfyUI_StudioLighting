window.Studio3DMesh = (function () {
  const VS = `
    attribute vec3 a_pos;
    attribute vec3 a_nrm;
    uniform float u_yaw;
    varying vec3 v_pos;
    varying vec3 v_nrm;
    void main() {
      float c = cos(u_yaw), s = sin(u_yaw);
      vec3 p = vec3(a_pos.x * c + a_pos.z * s, a_pos.y, -a_pos.x * s + a_pos.z * c);
      vec3 n = vec3(a_nrm.x * c + a_nrm.z * s, a_nrm.y, -a_nrm.x * s + a_nrm.z * c);
      v_pos = p;
      v_nrm = n;
      float zOff = p.z - 2.6;
      gl_Position = vec4(p.x * 1.45, (p.y - 0.04) * 1.45, -zOff * 0.25 - 0.5, -zOff);
    }`;
  const FS = `
    precision highp float;
    varying vec3 v_pos;
    varying vec3 v_nrm;
    uniform vec3 u_bg;
    uniform vec3 u_skinCol;
    uniform int u_lCount;
    uniform vec4 u_lPos[8];
    uniform vec4 u_lCol[8];
    uniform vec4 u_lOpt[8];
    void main() {
      vec3 n = normalize(v_nrm);
      vec3 v = normalize(vec3(0.0, 0.0, 2.6) - v_pos);
      if (dot(n, v) < 0.0) n = -n;
      vec3 alb = u_skinCol; float curv = clamp(0.76 + 0.24 * n.y + 0.12 * n.z, 0.45, 1.08);
      float rim = pow(1.0 - max(dot(n, v), 0.0), 2.1);
      vec3 col = alb * 0.065 * curv + u_bg * rim * 0.36;
      for (int i = 0; i < 8; i++) {
        if (i >= u_lCount) break;
        vec3 lDir = normalize(u_lPos[i].xyz);
        float intensity = u_lPos[i].w;
        vec3 lCol = u_lCol[i].rgb;
        float isNeg = u_lCol[i].a;
        float wrap = u_lOpt[i].x;
        float specPow = u_lOpt[i].y;
        float specAmp = u_lOpt[i].z;
        float ndl = dot(n, lDir);
        if (isNeg > 0.5) { col -= max(0.0, ndl) * 0.14; continue; }
        float diff = max(0.0, (ndl + wrap) / (1.0 + wrap));
        vec3 hVec = normalize(lDir + v);
        float spec = pow(max(0.0, dot(n, hVec)), specPow) * specAmp;
        float sss = smoothstep(-0.22, 0.25, ndl) * (1.0 - smoothstep(0.08, 0.55, ndl)) * 0.14; col += (alb * diff * 0.88 * curv + vec3(sss, sss*0.32, sss*0.15) + vec3(spec)) * lCol * intensity;
      }
      vec3 c = clamp(col, 0.0, 1.25);
      vec3 nCol = min(vec3(1.0), c);
      vec3 sCol = nCol * nCol * (3.0 - 2.0 * nCol);
      gl_FragColor = vec4(clamp(mix(nCol, sCol, 0.65), 0.0, 1.0), 1.0);
    }`;
  let meshData = null, gl = null, prog = null, vboPos = null, vboNrm = null, locs = {};

  function normalizeMesh(posArr, nrmArr) {
    let minX = 1e9, minY = 1e9, minZ = 1e9, maxX = -1e9, maxY = -1e9, maxZ = -1e9;
    for (let i = 0; i < posArr.length; i += 3) {
      const x = posArr[i], y = posArr[i+1], z = posArr[i+2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    const fullW = Math.max(1e-5, maxX - minX), fullH = Math.max(1e-5, maxY - minY), fullD = Math.max(1e-5, maxZ - minZ);
    const isFullBody = (fullH / Math.max(fullW, fullD)) > 2.1;
    // Для полноростовых фигур (female02/male02) кадрируем по плечи (верхние 23% роста) без обрезки меша
    const focusH = isFullBody ? (fullH * 0.23) : Math.max(fullW, fullH, fullD);
    const cx = (minX + maxX) * 0.5;
    const cy = isFullBody ? (maxY - fullH * 0.125) : ((minY + maxY) * 0.5);
    const cz = (minZ + maxZ) * 0.5;
    const sc = 2.35 / focusH;
    for (let i = 0; i < posArr.length; i += 3) {
      posArr[i] = (posArr[i] - cx) * sc;
      posArr[i+1] = (posArr[i+1] - cy) * sc;
      posArr[i+2] = (posArr[i+2] - cz) * sc;
    }
    if (!nrmArr || nrmArr.length !== posArr.length) {
      nrmArr = new Float32Array(posArr.length);
      const vMap = new Map();
      for (let i = 0; i < posArr.length; i += 9) {
        const ax = posArr[i+3]-posArr[i], ay = posArr[i+4]-posArr[i+1], az = posArr[i+5]-posArr[i+2];
        const bx = posArr[i+6]-posArr[i], by = posArr[i+7]-posArr[i+1], bz = posArr[i+8]-posArr[i+2];
        const nx = ay*bz - az*by, ny = az*bx - ax*bz, nz = ax*by - ay*bx;
        for (let k = 0; k < 9; k += 3) {
          const key = `${posArr[i+k].toFixed(4)}_${posArr[i+k+1].toFixed(4)}_${posArr[i+k+2].toFixed(4)}`;
          let acc = vMap.get(key);
          if (!acc) { acc = new Array(0, 0, 0); vMap.set(key, acc); }
          acc[0] += nx; acc[1] += ny; acc[2] += nz;
        }
      }
      for (let i = 0; i < posArr.length; i += 3) {
        const key = `${posArr[i].toFixed(4)}_${posArr[i+1].toFixed(4)}_${posArr[i+2].toFixed(4)}`;
        const acc = vMap.get(key) || [0, 0, 0];
        const len = Math.hypot(acc[0], acc[1], acc[2]) || 1;
        nrmArr[i] = acc[0]/len; nrmArr[i+1] = acc[1]/len; nrmArr[i+2] = acc[2]/len;
      }
    }
    meshData = { pos: posArr, nrm: nrmArr, count: posArr.length / 3 };
    vboPos = null;
  }

  function parseOBJ(text) {
    const zero = new Array(0, 0, 0);
    const vs = new Array(zero), pos = new Array();
    text.split(/\r?\n/).forEach(line => {
      const p = line.trim().split(/\s+/);
      if (p[0] === "v") vs.push(new Array(parseFloat(p[1]), parseFloat(p[2]), parseFloat(p[3])));
      else if (p[0] === "f" && p.length >= 4) {
        const idx = p.slice(1).map(t => { const v = parseInt(t.split("/")[0], 10); return v < 0 ? vs.length + v : v; });
        for (let i = 1; i + 1 < idx.length; i++) {
          new Array(idx[0], idx[i], idx[i+1]).forEach(vi => { const v = vs[vi] || zero; pos.push(v[0], v[1], v[2]); });
        }
      }
    });
    if (pos.length >= 9) normalizeMesh(new Float32Array(pos), null);
  }

  function parseGLB(buf) {
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546C67) throw new Error("Bad GLB");
    const jsonLen = dv.getUint32(12, true);
    const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jsonLen)));
    const binOff = 20 + jsonLen + 8;
    const getAcc = (idx) => {
      const acc = gltf.accessors[idx], bv = gltf.bufferViews[acc.bufferView];
      const off = binOff + (bv.byteOffset || 0) + (acc.byteOffset || 0);
      const cnt = acc.count * ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[acc.type] || 1);
      if (acc.componentType === 5126) return new Float32Array(buf, off, cnt);
      if (acc.componentType === 5123) return new Uint16Array(buf, off, cnt);
      if (acc.componentType === 5125) return new Uint32Array(buf, off, cnt);
      return new Uint8Array(buf, off, cnt);
    };
    const posOut = new Array(), nrmOut = new Array();
    (gltf.meshes || new Array()).forEach(m => (m.primitives || new Array()).forEach(pr => {
      if (pr.attributes.POSITION == null) return;
      const pArr = getAcc(pr.attributes.POSITION);
      const nArr = pr.attributes.NORMAL != null ? getAcc(pr.attributes.NORMAL) : null;
      if (pr.indices != null) {
        const ind = getAcc(pr.indices);
        for (let i = 0; i < ind.length; i++) {
          const k = ind[i] * 3;
          posOut.push(pArr[k], pArr[k+1], pArr[k+2]);
          if (nArr) nrmOut.push(nArr[k], nArr[k+1], nArr[k+2]);
        }
      } else {
        for (let i = 0; i < pArr.length; i++) { posOut.push(pArr[i]); if (nArr) nrmOut.push(nArr[i]); }
      }
    }));
    if (posOut.length >= 9) normalizeMesh(new Float32Array(posOut), nrmOut.length === posOut.length ? new Float32Array(nrmOut) : null);
  }

  function loadFromArrayBuffer(buf, filename) {
    if ((filename || "").toLowerCase().endsWith(".obj")) parseOBJ(new TextDecoder().decode(buf));
    else parseGLB(buf);
    return !!meshData;
  }

  const cachedMeshes = {};
  let activeFileName = ""; let isFetching = false; let initChecked = false;
  async function selectModelFile(filename, onDone) {
    if (!filename || filename === "none_2d") { initChecked = true; isFetching = false; return false; }
    if (!filename) return false;
    if (cachedMeshes[filename]) { initChecked = true;
      meshData = cachedMeshes[filename];
      vboPos = null;
      activeFileName = filename;
      if (onDone) onDone();
      return true;
    }
    isFetching = true; try {
      const res = await fetch("/extensions/ComfyUI_StudioLightAnalyzer/models/" + filename.split("/").map(encodeURIComponent).join("/"));
      if (!res.ok) return false;
      const ok = loadFromArrayBuffer(await res.arrayBuffer(), filename);
      if (ok) {
        cachedMeshes[filename] = meshData;
        activeFileName = filename;
        if (onDone) onDone();
      }
      return ok;
    } catch (e) { return false; } finally { isFetching = false; initChecked = true; }
  }

  function render(cvs, opts) {
    if (!meshData) return false;
    if (!gl || gl.canvas !== cvs) {
      gl = cvs.getContext("webgl", { antialias: true, preserveDrawingBuffer: true });
      if (!gl) return false;
      const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); return sh; };
      prog = gl.createProgram();
      gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      new Array("u_yaw", "u_pitch", "u_zoom", "u_pan", "u_bg", "u_skinCol", "u_lCount", "u_lPos", "u_lCol", "u_lOpt").forEach(k => { locs[k] = gl.getUniformLocation(prog, k); });
    }
    gl.useProgram(prog);
    if (vboPos) { gl.deleteBuffer(vboPos); vboPos = null; }
    if (vboNrm) { gl.deleteBuffer(vboNrm); vboNrm = null; }
    if (!vboPos) {
      vboPos = gl.createBuffer();
      vboNrm = gl.createBuffer();
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, vboPos);
    gl.bufferData(gl.ARRAY_BUFFER, meshData.pos, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vboNrm);
    gl.bufferData(gl.ARRAY_BUFFER, meshData.nrm, gl.DYNAMIC_DRAW);
    const aP = gl.getAttribLocation(prog, "a_pos"), aN = gl.getAttribLocation(prog, "a_nrm");
    gl.bindBuffer(gl.ARRAY_BUFFER, vboPos); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, vboNrm); gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0);

    gl.viewport(0, 0, cvs.width, cvs.height);
    gl.enable(gl.DEPTH_TEST);
    const bg = opts.bgRgb || new Array(0.11, 0.12, 0.15);
    gl.clearColor(bg[0], bg[1], bg[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(locs.u_yaw, (opts.yawDeg || 0) * Math.PI / 180.0); gl.uniform1f(locs.u_pitch, (opts.pitchDeg || 0) * Math.PI / 180.0); gl.uniform1f(locs.u_zoom, opts.zoom || 1.0); gl.uniform2f(locs.u_pan, opts.panX || 0.0, opts.panY || 0.0);
    gl.uniform3fv(locs.u_bg, bg); const isAsaro = activeFileName === "builtin:asaro"; gl.uniform3fv(locs.u_skinCol, isAsaro ? new Array(0.86, 0.85, 0.82) : (opts.skinRgb || new Array(0.87, 0.72, 0.63)));

    const lights = (opts.lights || new Array()).slice(0, 8);
    gl.uniform1i(locs.u_lCount, lights.length);
    const pA = new Float32Array(32), cA = new Float32Array(32), oA = new Float32Array(32);
    lights.forEach((l, i) => {
      pA.set(new Array(l.x, l.y, l.z, l.i), i * 4);
      cA.set(new Array(l.r, l.g, l.b, l.isNeg ? 1.0 : 0.0), i * 4);
      oA.set(new Array(l.wrap, l.specPow, l.specAmp, 0), i * 4);
    });
    gl.uniform4fv(locs.u_lPos, pA); gl.uniform4fv(locs.u_lCol, cA); gl.uniform4fv(locs.u_lOpt, oA);
    gl.drawArrays(gl.TRIANGLES, 0, meshData.count);
    gl.disable(gl.DEPTH_TEST);
    return true;
  }

  function clearMesh() { meshData = null; activeFileName = ""; initChecked = true; isFetching = false; } function markReady() { initChecked = true; } return { render, loadFromArrayBuffer, selectModelFile, clearMesh, markReady, isWaiting: () => (isFetching || !initChecked), hasMesh: () => !!meshData };
})();