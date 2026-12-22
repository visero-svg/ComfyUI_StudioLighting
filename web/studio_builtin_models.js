window.StudioBuiltinModels = (function () {
  // Координаты вершин многогранников гипсовой обрубовки Азаро (из face-preview.js)
  const ASARO_PIECES = {
    cran: { sym: true, pts: [
      [0.42,1.15,0.12],[0.42,1.12,-0.62],[0,1.16,0.14],[0,1.13,-0.64],[0.40,0.86,0.66],[0,0.88,0.70],
      [0.45,0.40,0.77],[0,0.40,0.80],[0,0.30,0.81],[0.22,0.30,0.81],[0.48,0.29,0.765],[0.71,0.28,0.51],
      [0.68,0.84,0.36],[0.74,0.42,0.50],[0.81,0.80,-0.04],[0.81,0.26,0.02],[0.80,0.80,-0.60],[0.77,0.22,-0.66],
      [0.56,0.95,-0.98],[0.48,0.30,-1.08],[0,0.80,-1.11],[0,0.26,-1.12],[0.55,-0.12,-0.84],[0.66,-0.02,-0.25],[0,-0.15,-0.9]
    ]},
    face: { sym: true, pts: [
      [0,0.31,0.813],[0.2,0.31,0.809],[0.48,0.30,0.765],[0.70,0.30,0.50],[0.68,-0.06,0.55],[0.77,0.04,0.10],
      [0.75,-0.16,0.02],[0.19,-0.04,0.82],[0.21,-0.33,0.84],[0,-0.40,0.87],[0.36,-0.55,0.73],[0,-0.52,0.80],
      [0.63,-0.43,0.40],[0.71,-0.40,0.02],[0,0.0,0.3]
    ]},
    jaw: { sym: true, pts: [
      [0.71,-0.10,-0.24],[0.72,-0.12,0.06],[0.72,-0.70,-0.18],[0.70,-0.64,0.10],[0.58,-0.88,0.32],[0.30,-1.00,0.58],
      [0,-1.02,0.60],[0.30,-0.88,0.75],[0,-0.90,0.79],[0.20,-0.78,0.73],[0,-0.78,0.74],[0.37,-0.56,0.72],
      [0.63,-0.44,0.39],[0.67,-0.30,0.38],[0.70,-0.25,0.1],[0,-0.75,-0.25],[0.48,-0.70,-0.35]
    ]},
    nose: { sym: true, pts: [
      [0.07,0.27,0.83],[0,0.27,0.85],[0.08,0.0,0.93],[0,0.0,0.96],[0.08,-0.24,1.11],[0,-0.26,1.14],
      [0.065,-0.35,1.08],[0,-0.36,1.08],[0.19,-0.28,0.90],[0.185,-0.38,0.88],[0.14,-0.40,0.82],[0,-0.41,0.89],
      [0.13,0.12,0.79],[0.17,-0.14,0.81]
    ]},
    lipU: { sym: true, pts: [
      [0,-0.42,0.94],[0.17,-0.43,0.90],[0.31,-0.55,0.79],[0,-0.565,1.00],[0.23,-0.575,0.92],[0.30,-0.57,0.79],
      [0,-0.42,0.70],[0.30,-0.54,0.62],[0,-0.57,0.70]
    ]},
    lipL: { sym: true, pts: [
      [0,-0.645,0.97],[0.21,-0.645,0.90],[0.28,-0.63,0.78],[0,-0.74,0.90],[0.17,-0.75,0.84],
      [0,-0.78,0.72],[0.25,-0.71,0.68],[0,-0.63,0.70]
    ]},
    neck: { sym: true, pts: [
      [0,-0.30,-0.74],[0.33,-0.30,-0.62],[0.47,-0.30,-0.32],[0.33,-0.30,-0.02],[0,-0.30,0.10],
      [0,-1.34,-0.62],[0.41,-1.34,-0.48],[0.58,-1.34,-0.14],[0.41,-1.34,0.20],[0,-1.34,0.34]
    ]},
    scm: { sym: true, pts: [
      [0.55,-0.38,-0.46],[0.66,-0.42,-0.30],[0.55,-0.55,-0.20],[0.08,-1.34,0.40],[0.19,-1.34,0.34],[0.13,-1.34,0.24]
    ]}
  };

  function buildConvexTriangles(ptsRaw, sym, outPos, outNrm) {
    const P = ptsRaw.map(p => [p[0], p[1], p[2]]);
    if (sym) ptsRaw.forEach(p => { if (p[0] > 1e-5) P.push([-p[0], p[1], p[2]]); });
    const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
    const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
    const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
    const cx = P.reduce((s, p) => s + p[0], 0) / P.length;
    const cy = P.reduce((s, p) => s + p[1], 0) / P.length;
    const cz = P.reduce((s, p) => s + p[2], 0) / P.length;

    for (let i = 0; i < P.length; i++) {
      for (let j = i + 1; j < P.length; j++) {
        for (let k = j + 1; k < P.length; k++) {
          let n = cross(sub(P[j], P[i]), sub(P[k], P[i]));
          const L = Math.hypot(n[0], n[1], n[2]);
          if (L < 1e-6) continue;
          n = [n[0]/L, n[1]/L, n[2]/L];
          const d = dot(n, P[i]);
          let posSide = 0, negSide = 0;
          for (let m = 0; m < P.length; m++) {
            const s = dot(n, P[m]) - d;
            if (s > 1e-4) posSide++;
            else if (s < -1e-4) negSide++;
          }
          if (posSide > 0 && negSide > 0) continue;
          if (dot(n, sub(P[i], [cx, cy, cz])) < 0) {
            n = [-n[0], -n[1], -n[2]];
            [P[i], P[k], P[j]].forEach(v => { outPos.push(...v); outNrm.push(...n); });
          } else {
            [P[i], P[j], P[k]].forEach(v => { outPos.push(...v); outNrm.push(...n); });
          }
        }
      }
    }
  }
  function buildAsaroMesh() {
    const pos = [], nrm = [];
    Object.values(ASARO_PIECES).forEach(pc => buildConvexTriangles(pc.pts, pc.sym, pos, nrm));
    return { pos: new Float32Array(pos), nrm: new Float32Array(nrm) };
  }

  // Анатомическая 3D-сетка портретного бюста (Девушка / Мужчина из cam-person.js / face-preview.js)
  function buildHumanBust(isMale) {
    const pos = [], nrm = [];
    const stacks = 96, slices = 128;
    const jawK = isMale ? 1.08 : 0.86;
    const browK = isMale ? 0.062 : 0.028;
    const wK = isMale ? 1.05 : 0.93;

    const evalPoint = (v, u) => {
      const phi = (v - 0.5) * Math.PI;
      const theta = u * Math.PI * 2;
      const sx = Math.sin(theta), cz = Math.cos(theta), cp = Math.cos(phi), sp = Math.sin(phi);
      let x = cp * sx * 0.72 * wK;
      let y = sp * 0.96;
      let z = cp * cz * 0.82;

      if (y < 0.0) {
        const t = Math.min(1.0, -y / 0.96);
        x *= (1.0 - t * (1.0 - jawK * 0.65));
        z += Math.exp(-Math.pow((y + 0.78) / 0.15, 2)) * Math.exp(-Math.pow(x / 0.22, 2)) * (isMale ? 0.15 : 0.10);
      }
      if (cz > 0.0) {
        const cheek = Math.exp(-Math.pow((Math.abs(x) - 0.37 * wK) / 0.17, 2) - Math.pow((y + 0.05) / 0.15, 2));
        z += cheek * 0.095;
        const brow = Math.exp(-Math.pow((y - 0.24) / 0.06, 2)) * Math.max(0, 1.0 - Math.abs(x) / 0.54);
        const socket = Math.exp(-Math.pow((Math.abs(x) - 0.25 * wK) / 0.11, 2) - Math.pow((y - 0.11) / 0.075, 2));
        const eyeBall = Math.exp(-Math.pow((Math.abs(x) - 0.25 * wK) / 0.065, 2) - Math.pow((y - 0.10) / 0.045, 2));
        z += brow * browK - socket * 0.09 + eyeBall * 0.048;
        const noseBridge = Math.exp(-Math.pow(x / 0.075, 2)) * Math.max(0, 1.0 - Math.abs(y + 0.02) / 0.23);
        const noseTip = Math.exp(-Math.pow(x / 0.068, 2) - Math.pow((y + 0.18) / 0.065, 2));
        const nostril = Math.exp(-Math.pow((Math.abs(x) - 0.085) / 0.035, 2) - Math.pow((y + 0.21) / 0.04, 2));
        z += noseBridge * 0.165 + noseTip * 0.125 + nostril * 0.045;
        const uLip = Math.exp(-Math.pow(x / 0.17, 2) - Math.pow((y + 0.37) / 0.036, 2));
        const lLip = Math.exp(-Math.pow(x / 0.15, 2) - Math.pow((y + 0.45) / 0.042, 2));
        z += uLip * 0.08 + lLip * 0.07;
      }
      if (v < 0.16) {
        const nk = 1.0 - v / 0.16;
        x = x * (1.0 - nk) + sx * (isMale ? 0.42 : 0.34) * nk;
        z = z * (1.0 - nk) + (cz * (isMale ? 0.42 : 0.34) - 0.12) * nk;
        y = -0.82 - nk * 0.55;
      }
      return [x, y, z];
    };

    const smoothNrm = (v, u) => {
      const eps = 0.002;
      const p0 = evalPoint(v, u);
      const pv = evalPoint(Math.min(1, v + eps), u);
      const pu = evalPoint(v, u + eps);
      const dv = [pv[0]-p0[0], pv[1]-p0[1], pv[2]-p0[2]];
      const du = [pu[0]-p0[0], pu[1]-p0[1], pu[2]-p0[2]];
      let nx = dv[1]*du[2] - dv[2]*du[1], ny = dv[2]*du[0] - dv[0]*du[2], nz = dv[0]*du[1] - dv[1]*du[0];
      const L = Math.hypot(nx, ny, nz) || 1;
      return [nx/L, ny/L, nz/L];
    };
    for (let i = 0; i < stacks; i++) {
      for (let j = 0; j < slices; j++) {
        const v0 = i / stacks, v1 = (i + 1) / stacks, u0 = j / slices, u1 = (j + 1) / slices;
        const pts = [[v0, u0], [v0, u1], [v1, u1], [v0, u0], [v1, u1], [v1, u0]];
        pts.forEach(([vv, uu]) => {
          pos.push(...evalPoint(vv, uu));
          nrm.push(...smoothNrm(vv, uu));
        });
      }
    }
    return { pos: new Float32Array(pos), nrm: new Float32Array(nrm) };
  }

  const BUILTINS = {
    "builtin:asaro": { label: "Обрубовка Азаро (плоские грани)", build: buildAsaroMesh },
    "builtin:female": { label: "Портрет: Девушка (гладкий скан)", build: () => buildHumanBust(false) },
    "builtin:male": { label: "Портрет: Мужчина (гладкий скан)", build: () => buildHumanBust(true) }
  };

  return {
    list: () => Object.entries(BUILTINS).map(([id, v]) => ({ id, label: v.label })),
    get: (id) => BUILTINS[id] ? BUILTINS[id].build() : null
  };
})();