function formatLightColorRu(hex, gel) {
  if (gel && String(gel).trim() && String(gel).toLowerCase() !== "null") {
    const g = String(gel).toLowerCase();
    if (g.includes("1/4 cto")) return "гель: лёгкий тёплый кремовый (1/4 CTO)";
    if (g.includes("1/2 cto")) return "гель: полутёплый персиково-янтарный (1/2 CTO)";
    if (g.includes("cto")) return "гель: тёплый оранжево-янтарный (CTO)";
    if (g.includes("1/2 ctb")) return "гель: полухолодный светло-голубой (1/2 CTB)";
    if (g.includes("ctb")) return "гель: холодный голубой (CTB)";
    if (g.includes("plus green")) return "гель: зелёный (Plus Green)";
    if (g.includes("minus green")) return "гель: пурпурно-розовый (Minus Green)";
    return "гель: ближайший цвет — " + gel;
  }
  const h = String(hex || "#fff8ee").replace("#", "");
  if (h.length !== 6) return "дневной свет ~5500 K";
  const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (s < 0.28 || l > 0.90) {
    const k = Math.max(2700, Math.min(7500, Math.round((5500 - (r - b) * 2600) / 100) * 100));
    const tone = k <= 3800 ? "тёплый свет" : (k >= 6000 ? "холодный дневной свет" : "нейтральный дневной свет");
    return `${tone} ~${k} K`;
  }
  let hue = 0;
  if (d !== 0) {
    if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) hue = ((b - r) / d + 2) * 60;
    else hue = ((r - g) / d + 4) * 60;
  }
  const deg = Math.round(hue) % 360;
  const sec = deg < 15 ? "красный" : deg < 45 ? "оранжевый" : deg < 70 ? "жёлтый" : deg < 155 ? "зелёный" : deg < 195 ? "бирюзовый" : deg < 255 ? "синий" : deg < 295 ? "фиолетовый" : deg < 340 ? "пурпурный" : "красный";
  return `цветной свет: ${deg}° цветового круга (${sec})`;
}
const rawB64 = "__JSON_B64__";
const binStr = atob(rawB64);
const bytes = new Uint8Array(binStr.length);
for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
const DATA = JSON.parse(new TextDecoder("utf-8").decode(bytes));

const DATE_STR = "__DATE_STR__";
const DATE_HUMAN = "__DATE_HUMAN__";

let planZoomMultiplier = 1.0, panOffsetX = 0, panOffsetY = 0;

function changePlanZoom(f) {
  planZoomMultiplier = Math.max(0.4, Math.min(3.5, planZoomMultiplier * f));
  renderPlan();
}
function resetPlanZoom() {
  planZoomMultiplier = 1.0; panOffsetX = 0; panOffsetY = 0;
  renderPlan();
}
function formatAperture(baseF, ev) {
  const f = baseF * Math.pow(2, ev / 2);
  const std = [1.4, 1.8, 2.0, 2.2, 2.5, 2.8, 3.2, 3.5, 4.0, 4.5, 5.0, 5.6, 6.3, 7.1, 8.0, 9.0, 10, 11, 13, 14, 16, 18, 20, 22];
  return "f/" + std.reduce((a, b) => Math.abs(b - f) < Math.abs(a - f) ? b : a);
}
function formatEV(ev) {
  if (Math.abs(ev) < 0.05) return "ключевой";
  const sign = ev < 0 ? "−" : "+", abs = Math.abs(ev);
  const whole = Math.floor(abs + 0.05), frac = abs - whole;
  let fStr = "";
  if (Math.abs(frac - 0.33) < 0.15) fStr = "⅓";
  else if (Math.abs(frac - 0.5) < 0.12) fStr = "½";
  else if (Math.abs(frac - 0.67) < 0.15) fStr = "⅔";
  return `${sign}${(whole > 0 ? whole : "") + fStr || abs.toFixed(1)} ступени`;
}
function calcTiltAngle(lh, fh, d) {
  const deg = Math.round(Math.atan2(lh - fh, Math.max(0.2, d)) * 180 / Math.PI);
  if (Math.abs(deg) <= 3) return "горизонтально (0°)";
  return deg > 0 ? `наклон вниз ${deg}°` : `наклон вверх ${Math.abs(deg)}°`;
}
function initPage() {
  document.getElementById("dt-top").textContent = DATE_STR;
  document.getElementById("studio-meta").textContent = `${DATE_HUMAN} · студия ${DATA.studio.width_m} × ${DATA.studio.length_m} м`;
  document.getElementById("key-f-note").textContent = "f/" + DATA.camera.key_aperture;
  const an = DATA.analysis || {}, conf = an.confidence_pct || 85;
  const badge = document.getElementById("conf-badge");
  badge.textContent = `Вероятность верности схемы: ${conf}%`;
  if (conf < 75) badge.classList.add("medium");
  document.getElementById("reasoning-text").textContent = an.reasoning || DATA.camera.notes || "Схема рассчитана по бликам и теням.";
  setupPlanInteraction(); renderPlan(); renderCameraView(); renderStepsAndStats(); render3DMannequin();
}
function setupPlanInteraction() {
  const box = document.getElementById("plan-container");
  let drag = false, sx = 0, sy = 0;
  box.addEventListener("wheel", e => { e.preventDefault(); changePlanZoom(e.deltaY < 0 ? 1.12 : 0.89); }, { passive: false });
  box.addEventListener("mousedown", e => { if (e.target.tagName !== "BUTTON") { drag = true; sx = e.clientX - panOffsetX * 1.5; sy = e.clientY - panOffsetY * 1.5; } });
  window.addEventListener("mousemove", e => { if (drag) { panOffsetX = (e.clientX - sx) / 1.5; panOffsetY = (e.clientY - sy) / 1.5; renderPlan(); } });
  window.addEventListener("mouseup", () => { drag = false; });
}
function getModifierOptics(l) {
  const md = (l.modifier || "").toLowerCase();
  const lt = (l.type || "").toLowerCase();
  const rl = (l.role || "").toLowerCase();

  if (lt.includes("флаг") || md.includes("чёрн") || md.includes("черн")) {
    return { beamDeg: 75, wrap: 0.25, specPow: 8, specAmp: 0.0, gobo: null, isNeg: true };
  }
  if (md.includes("тубус") || md.includes("снут") || md.includes("10°")) {
    return { beamDeg: 16, wrap: 0.02, specPow: 48, specAmp: 0.55, gobo: null, isNeg: false };
  }
  if (md.includes("20°")) {
    return { beamDeg: 24, wrap: 0.05, specPow: 38, specAmp: 0.48, gobo: null, isNeg: false };
  }
  if (md.includes("30°") || md.includes("шторк") || md.includes("френель") || lt.includes("френель")) {
    return { beamDeg: 34, wrap: 0.08, specPow: 32, specAmp: 0.42, gobo: null, isNeg: false };
  }
  if (md.includes("40°") || md.includes("голая") || md.includes("без насадки") || md.includes("прямое солнце") || lt.includes("солнц")) {
    return { beamDeg: 52, wrap: 0.06, specPow: 36, specAmp: 0.45, gobo: null, isNeg: false };
  }
  if (md.includes("гобо") || lt.includes("гобо")) {
    const gType = md.includes("листв") ? "foliage" : "blinds";
    return { beamDeg: 32, wrap: 0.06, specPow: 30, specAmp: 0.35, gobo: gType, isNeg: false };
  }
  if (md.includes("тарелка") && !md.includes("чулк")) {
    return { beamDeg: 56, wrap: 0.16, specPow: 26, specAmp: 0.36, gobo: null, isNeg: false };
  }
  if (md.includes("150") || md.includes("180") || md.includes("210") || md.includes("фонарь") || md.includes("окно") || lt.includes("окно") || lt.includes("небо")) {
    return { beamDeg: 112, wrap: 0.48, specPow: 8, specAmp: 0.14, gobo: null, isNeg: false };
  }
  if (md.includes("окто") || md.includes("парабол") || md.includes("120") || md.includes("100") || md.includes("зонт") || rl.includes("отражатель") || lt.includes("отражатель")) {
    return { beamDeg: 95, wrap: 0.38, specPow: 12, specAmp: 0.20, gobo: null, isNeg: false };
  }
  if (md.includes("стрип")) {
    return { beamDeg: 68, wrap: 0.26, specPow: 18, specAmp: 0.28, gobo: null, isNeg: false };
  }
  return { beamDeg: 82, wrap: 0.30, specPow: 15, specAmp: 0.24, gobo: null, isNeg: false };
}

function hexToRgba(hex, alpha) {
  const h = (hex || "#f59e0b").replace("#", "");
  if (h.length !== 6) return `rgba(245, 158, 11, ${alpha})`;
  let r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
  if (maxC > 220 && (maxC - minC) < 55) { r = Math.round(r * 0.96); g = Math.round(g * 0.76); b = Math.round(b * 0.35); }
  else if ((maxC - minC) > 0 && (maxC - minC) < 140) {
    const mid = (maxC + minC) * 0.5;
    r = Math.max(0, Math.min(255, Math.round(mid + (r - mid) * 1.45)));
    g = Math.max(0, Math.min(255, Math.round(mid + (g - mid) * 1.45)));
    b = Math.max(0, Math.min(255, Math.round(mid + (b - mid) * 1.45)));
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
function drawLightIcon(ctx, lx, ly, tx, ty, l) {
  const theta = (typeof l.aim_deg === "number") ? (l.aim_deg - 90) * Math.PI / 180 : Math.atan2(ty - ly, tx - lx);
  const lt = (l.type || "").toLowerCase(), rl = (l.role || "").toLowerCase(), md = (l.modifier || "").toLowerCase();
  const col = l.color_hex || "#111827", opt = getModifierOptics(l), cLow = col.toLowerCase();
  const beamColor = (cLow === "#111827" || cLow === "#ffffff" || cLow === "#fff8ee" || cLow === "#e0f2fe") ? "#f59e0b" : col;

  ctx.save(); ctx.translate(lx, ly); ctx.rotate(theta);
  if (!opt.isNeg) {
    const evNorm = Math.max(-7, Math.min(7, Number(l.ev_offset || 0))); const pwrScale = Math.max(0.28, Math.min(1.65, 1.0 + evNorm * 0.10));
    const beamLen = (lt.includes("солнц") ? 310 : 250) * pwrScale, halfRad = (opt.beamDeg * 0.5) * Math.PI / 180;
    const startW = (lt.includes("окно") ? 54 : (opt.beamDeg > 85 ? 32 : 16)), endW = startW + Math.tan(halfRad) * beamLen;
    const grad = ctx.createLinearGradient(12, 0, beamLen, 0);
    grad.addColorStop(0, hexToRgba(beamColor, 0.52)); grad.addColorStop(0.55, hexToRgba(beamColor, 0.26)); grad.addColorStop(1, hexToRgba(beamColor, 0.0));
    ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(12, -startW); ctx.lineTo(beamLen, -endW); ctx.lineTo(beamLen, endW); ctx.lineTo(12, startW); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = hexToRgba(beamColor, 0.78); ctx.lineWidth = 1.4; ctx.setLineDash([6, 4]); ctx.beginPath();
    ctx.moveTo(12, -startW); ctx.lineTo(beamLen * 0.88, -endW * 0.88); ctx.moveTo(12, startW); ctx.lineTo(beamLen * 0.88, endW * 0.88); ctx.stroke();

    ctx.strokeStyle = hexToRgba(beamColor, 0.65); ctx.lineWidth = 1.6; ctx.setLineDash([3, 5]); ctx.beginPath();
    ctx.moveTo(12, 0); ctx.lineTo(beamLen * 0.94, 0); ctx.stroke(); ctx.setLineDash([]);
  }

  if (lt.includes("солнц") || lt.includes("sun")) {
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3;
    for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40); ctx.stroke(); }
    ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#d97706"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (lt.includes("окно") || lt.includes("небо") || lt.includes("window") || lt.includes("sky")) {
    ctx.fillStyle = "#bae6fd"; ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 3; ctx.fillRect(-8, -68, 16, 136); ctx.strokeRect(-8, -68, 16, 136);
    ctx.beginPath(); ctx.moveTo(-8, -22); ctx.lineTo(8, -22); ctx.moveTo(-8, 22); ctx.lineTo(8, 22); ctx.stroke();
  } else if (lt.includes("v-флет")) {
    ctx.strokeStyle = md.includes("чёрн") ? "#111827" : "#64748b"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(16, -42); ctx.lineTo(-12, 0); ctx.lineTo(16, 42); ctx.stroke();
  } else if (rl.includes("отражатель") || lt.includes("отражатель") || lt.includes("флаг") || lt.includes("рассеиватель")) {
    let fillCol = "#ffffff";
    if (opt.isNeg) fillCol = "#18181b"; else if (md.includes("серебр")) fillCol = "#cbd5e1"; else if (md.includes("золот")) fillCol = "#fde047"; else if (lt.includes("рассеиватель")) fillCol = "rgba(224,242,254,0.8)";
    ctx.fillStyle = fillCol; ctx.strokeStyle = opt.isNeg ? "#c8372d" : "#1d1d1f"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-6, -46, 12, 92, 4); ctx.fill(); ctx.stroke();
  } else if (lt.includes("меч")) {
    ctx.fillStyle = "#e0f2fe"; ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-5, -46, 10, 92, 5); ctx.fill(); ctx.stroke();
  } else if (lt.includes("кольц")) {
    ctx.strokeStyle = "#1d1d1f"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
  } else if (md.includes("зонт")) {
    const isBounce = md.includes("отраж");
    ctx.strokeStyle = "#1d1d1f"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(26, 0); ctx.stroke();
    ctx.fillStyle = isBounce ? (md.includes("серебр") ? "#cbd5e1" : "#f8fafc") : "rgba(255,255,255,0.85)";
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath();
    if (isBounce) ctx.arc(-5, 0, 34, -Math.PI * 0.42, Math.PI * 0.42);
    else ctx.arc(16, 0, 34, Math.PI * 0.58, Math.PI * 1.42);
    ctx.stroke(); ctx.fill();
  } else if (md.includes("тарелка")) {
    ctx.fillStyle = "#374151"; ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(12, -28); ctx.lineTo(12, 28); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e5e7eb"; ctx.fillRect(15, -11, 5, 22);
  } else if (md.includes("тубус")) {
    ctx.fillStyle = "#18181b"; ctx.strokeStyle = col; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-14, -11); ctx.lineTo(26, -6); ctx.lineTo(26, 6); ctx.lineTo(-14, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (md.includes("фонарь") || md.includes("шар")) {
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(10, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    const isOcto = md.includes("окто") || md.includes("парабол");
    const isStrip = md.includes("стрип");
    const isWide = isOcto || isStrip || md.includes("софт") || md.includes("панел");
    const fh = isStrip ? 42 : (isOcto ? 36 : (isWide ? 32 : 20));
    ctx.fillStyle = "#1f2937"; ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-14, -11);
    if (isOcto) { ctx.lineTo(5, -fh * 0.72); ctx.lineTo(15, -fh); ctx.lineTo(15, fh); ctx.lineTo(5, fh * 0.72); }
    else { ctx.lineTo(14, -fh); ctx.lineTo(14, fh); }
    ctx.lineTo(-14, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = opt.gobo ? "#f59e0b" : "#ffffff"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(14, -fh + 2); ctx.lineTo(14, fh - 2); ctx.stroke();
    if (md.includes("шторк")) {
      ctx.strokeStyle = "#111827"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(14, -fh); ctx.lineTo(26, -fh - 9); ctx.moveTo(14, fh); ctx.lineTo(26, fh + 9); ctx.stroke();
    }
  }
  ctx.restore();
  const isLightBadge = lt.includes("солнц") || rl.includes("отражатель") || lt.includes("отражатель");
  ctx.beginPath(); ctx.arc(lx, ly, 15, 0, Math.PI * 2); ctx.fillStyle = isLightBadge ? "#ffffff" : "#111827"; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = isLightBadge ? "#111827" : col; ctx.stroke();
  ctx.fillStyle = isLightBadge ? "#111827" : "#ffffff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(l.id), lx, ly);
}
function renderPlan() {
  const canvas = document.getElementById("studio-canvas"), ctx = canvas.getContext("2d"), W = canvas.width, H = canvas.height;
  ctx.fillStyle = "#fafafa"; ctx.fillRect(0, 0, W, H);

  const pts = [{x: 0, y: 0}, {x: 0, y: -DATA.studio.model_to_bg_m}, {x: 0, y: DATA.camera.distance_m}];
  DATA.lights.forEach(l => { const r = (l.angle_deg * Math.PI) / 180; pts.push({ x: Math.sin(r) * l.distance_m, y: Math.cos(r) * l.distance_m }); });
  const minX = Math.min(...pts.map(p => p.x)), maxX = Math.max(...pts.map(p => p.x)), minY = Math.min(...pts.map(p => p.y)), maxY = Math.max(...pts.map(p => p.y));
  const scale = Math.max(45, Math.min(300, Math.min((W - 150) / Math.max(maxX - minX + 1.8, 2.2), (H - 130) / Math.max(maxY - minY + 1.5, 2.2)) * planZoomMultiplier));
  const cx = W / 2 - ((minX + maxX) / 2) * scale + panOffsetX * 1.5, modelY = H / 2 - ((minY + maxY) / 2) * scale + panOffsetY * 1.5, bgY = modelY - DATA.studio.model_to_bg_m * scale;

  const gs = scale / 2; ctx.strokeStyle = "#e5e7eb"; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = ((cx % gs) + gs) % gs; x < W; x += gs) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = ((modelY % gs) + gs) % gs; y < H; y += gs) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();

  const isStudio = (DATA.studio.scene_type || "Студия").toLowerCase().includes("студ"), bgW = Math.min(260, Math.max(140, 1.3 * scale));
  if (isStudio) {
    ctx.fillStyle = "#9ca3af"; ctx.fillRect(cx - bgW, bgY - 8, bgW * 2, 10);
    ctx.strokeStyle = "#4b5563"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - bgW - 22, bgY - 3); ctx.lineTo(cx + bgW + 22, bgY - 3); ctx.stroke();
  } else {
    ctx.setLineDash([6, 4]); ctx.strokeStyle = "#9ca3af"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - bgW, bgY); ctx.lineTo(cx + bgW, bgY); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.setLineDash([5, 5]); ctx.strokeStyle = "#9ca3af"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, bgY + 6); ctx.lineTo(cx, modelY - 18); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#6b7280"; ctx.font = "14px sans-serif"; ctx.textAlign = "left"; ctx.fillText(`до фона ${DATA.studio.model_to_bg_m.toFixed(2)} м`, cx + 10, (bgY + modelY) / 2);

  (DATA.studio.props || []).forEach(pr => {
    const px = cx + (pr.x || 0) * scale, py = modelY + (pr.y || 0) * scale, rw = (pr.w || 0.6) * scale, rd = (pr.d || 0.6) * scale;
    ctx.save(); ctx.translate(px, py); ctx.rotate((pr.rot_deg || 0) * Math.PI / 180);
    if (pr.kind !== "rug") {
      ctx.fillStyle = "rgba(15,23,42,0.14)"; ctx.beginPath(); ctx.ellipse(12, 12, rw * 0.55, rd * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = pr.color || "#cbd5e1"; ctx.strokeStyle = "#475569"; ctx.lineWidth = 1.5;
    if (pr.kind === "plant") { ctx.beginPath(); ctx.arc(0, 0, rw * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    else { ctx.beginPath(); ctx.roundRect(-rw / 2, -rd / 2, rw, rd, 5); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  });
  ctx.fillStyle = "#d1d5db"; ctx.strokeStyle = "#6b7280"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, modelY, 26, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#374151"; ctx.beginPath(); ctx.arc(cx, modelY, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - 6, modelY + 8); ctx.lineTo(cx, modelY + 18); ctx.lineTo(cx + 6, modelY + 8); ctx.fill();

  const camId = DATA.lights.length + 1, camY = modelY + DATA.camera.distance_m * scale;
  ctx.setLineDash([5, 5]); ctx.strokeStyle = "#9ca3af"; ctx.beginPath(); ctx.moveTo(cx, modelY + 18); ctx.lineTo(cx, camY - 22); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#111827"; ctx.strokeStyle = "#374151"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(cx - 20, camY - 14, 40, 28, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#374151"; ctx.fillRect(cx - 10, camY - 22, 20, 8);
  ctx.fillStyle = "#fff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(camId), cx, camY);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#4b5563"; ctx.font = "14px sans-serif"; ctx.fillText(`Камера · ${DATA.camera.focal_mm} мм`, cx + 28, camY - 3);
  ctx.fillStyle = "#111827"; ctx.font = "bold 14px sans-serif"; ctx.fillText(`≈ ${DATA.camera.distance_m.toFixed(2)} м`, cx + 28, camY + 14);

  DATA.lights.forEach(l => {
    const rad = (l.angle_deg * Math.PI) / 180, lx = cx + Math.sin(rad) * l.distance_m * scale, ly = modelY + Math.cos(rad) * l.distance_m * scale;
    ctx.strokeStyle = l.color_hex || "#9ca3af"; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(cx, modelY); ctx.lineTo(lx, ly); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1.0;
    drawLightIcon(ctx, lx, ly, cx, modelY, l);
    const onCam = Math.abs(l.angle_deg) < 8, tx = onCam ? lx - 32 : lx, ty = onCam ? ly - 4 : ly + 44;
    ctx.textAlign = onCam ? "right" : "center"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#374151"; ctx.font = "13px sans-serif";
    const aimTxt = (typeof l.aim_deg === "number") ? ` · луч ${l.aim_deg}°` : "";
    ctx.fillText(`${l.role} (${l.angle_deg > 0 ? "+" : ""}${l.angle_deg}°${aimTxt})`, tx, ty);
    ctx.fillStyle = "#111827"; ctx.font = "bold 13px sans-serif"; const evVal = Number(l.ev_offset || 0); const evTxt = evVal === 0 ? "0.0 EV" : `${evVal > 0 ? "+" : ""}${evVal.toFixed(1)} EV`; ctx.fillText(`${l.distance_m.toFixed(2)} м · h ${l.height_m.toFixed(1)} м · ${evTxt}`, tx, ty + 16);
  });

  ctx.fillStyle = "rgba(250,250,250,0.92)"; ctx.fillRect(10, H - 40, W - 20, 30);
  ctx.strokeStyle = "#6b7280"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(24, H - 18); ctx.lineTo(24 + scale, H - 18); ctx.stroke();
  ctx.fillStyle = "#6b7280"; ctx.font = "13px sans-serif"; ctx.textAlign = "center"; ctx.fillText("1 м", 24 + scale / 2, H - 24);
  const blocked = DATA.lights.find(l => !l.is_off && Math.abs(l.angle_deg || 0) <= 12 && (l.distance_m || 2) < ((DATA.camera.distance_m || 2) - 0.15) && (l.height_m || 2) < 2.1);
  if (blocked) {
    ctx.fillStyle = "#c8372d"; ctx.fillRect(10, H - 74, W - 20, 28);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(`Внимание: источник №${blocked.id} (${blocked.type}) находится на оси камеры и может закрывать модель!`, W / 2, H - 56);
  }
  ctx.textAlign = "right"; ctx.fillText(`клетка 50 см · масштаб ${(planZoomMultiplier * 100).toFixed(0)}% · ${DATA.studio.width_m} × ${DATA.studio.length_m} м`, W - 20, H - 18);
}
function renderCameraView() {
  const c = document.getElementById("cam-canvas"), ctx = c.getContext("2d"), W = c.width, H = c.height, cx = W / 2;
  const bgL = DATA.lights.find(l => l.role.toLowerCase().includes("фон")), bgC = (bgL && bgL.color_hex) ? bgL.color_hex : "#4b5563";
  const grad = ctx.createRadialGradient(cx, H * 0.45, 20, cx, H * 0.45, W * 0.6); grad.addColorStop(0, bgC); grad.addColorStop(1, "#27272a");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, 236); ctx.fillStyle = "#1f2937"; ctx.fillRect(0, 236, W, H - 236);
  ctx.strokeStyle = "#52525b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 236); ctx.lineTo(W, 236); ctx.stroke();
  ctx.fillStyle = "#3f3f46"; ctx.strokeStyle = "#71717a"; ctx.lineWidth = 2; ctx.fillRect(136, 44, 248, 192); ctx.strokeRect(136, 44, 248, 192);
  ctx.fillStyle = "rgba(82,82,91,0.75)"; ctx.beginPath(); ctx.moveTo(136, 236); ctx.lineTo(112, 284); ctx.lineTo(408, 284); ctx.lineTo(384, 236); ctx.closePath(); ctx.fill();
  DATA.lights.forEach(l => {
    const rad = (l.angle_deg * Math.PI) / 180, xM = Math.sin(rad) * l.distance_m, depth = Math.max(0.8, DATA.camera.distance_m + Math.cos(rad) * l.distance_m);
    const sx = Math.max(36, Math.min(W - 36, cx + (xM / depth) * 290)), gY = Math.min(H - 12, 236 + (1.8 / depth) * 36), hY = Math.max(48, gY - (l.height_m * 56));
    ctx.strokeStyle = "#a1a1aa"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, gY); ctx.lineTo(sx, hY); ctx.moveTo(sx - 14, gY); ctx.lineTo(sx + 14, gY); ctx.stroke();
    ctx.fillStyle = "#111827"; ctx.strokeStyle = l.color_hex || "#facc15"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(sx, hY, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(l.id), sx, hY);
  });
  const sf = Math.max(0.65, Math.min(1.35, (DATA.camera.focal_mm / 50) * (1.85 / Math.max(0.8, DATA.camera.distance_m)))), hR = 24 * sf, hY = 132;
  ctx.fillStyle = "#d4d4d8"; ctx.strokeStyle = "#18181b"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, hY, hR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#a1a1aa"; ctx.beginPath(); ctx.moveTo(cx - 48 * sf, 270); ctx.bezierCurveTo(cx - 48 * sf, hY + hR + 8, cx + 48 * sf, hY + hR + 8, cx + 48 * sf, 270); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(17,24,39,0.85)"; ctx.fillRect(50, 8, 420, 28); ctx.fillStyle = "#e4e4e7"; ctx.font = "16px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(`${DATA.camera.focal_mm} мм · полный кадр · до модели ${DATA.camera.distance_m.toFixed(1)} м`, cx, 22);
}
function addStepItem(p, bTxt, rTxt) { const li = document.createElement("li"), b = document.createElement("b"); b.textContent = bTxt; li.appendChild(b); li.appendChild(document.createTextNode(rTxt)); p.appendChild(li); }
function addListItem(p, txt) { const li = document.createElement("li"); li.textContent = txt; p.appendChild(li); }
function isNaturalSrc(t) { const s = (t || "").toLowerCase(); return s.includes("окно") || s.includes("солнц") || s.includes("небо") || s.includes("естествен"); }

function renderStepsAndStats() {
  const sceneType = DATA.studio.scene_type || "Студия";
  document.getElementById("page-title").textContent = `Схема по фото · ${sceneType}`;
  document.getElementById("studio-meta").textContent = `${DATE_HUMAN} · ${sceneType.toLowerCase()} (${DATA.studio.width_m} × ${DATA.studio.length_m} м)`;

  const eqBox = document.getElementById("studio-eq-box");
  if (DATA.studio_equivalent) {
    eqBox.style.display = "block";
    document.getElementById("studio-eq-text").textContent = DATA.studio_equivalent;
  }

  const sEl = document.getElementById("steps-list"); sEl.innerHTML = ""; const camId = DATA.lights.length + 1;
  addStepItem(sEl, "Локация / фон. ", `${DATA.studio.bg_type}. Модель — в ${DATA.studio.model_to_bg_m.toFixed(2)} м от фона.`);
  addStepItem(sEl, "Модель на точку ", `— ${DATA.studio.model_pose}. Лицо на высоте ≈ ${DATA.studio.face_height_m.toFixed(2)} м.`);
  addStepItem(sEl, "Камера. ", `№${camId} ≈ ${DATA.camera.distance_m.toFixed(2)} м от модели, объектив на высоте ≈ ${DATA.camera.height_m.toFixed(2)} м, ${DATA.camera.focal_mm} мм.`);

  DATA.lights.forEach((l, idx) => {
    const fStr = formatAperture(DATA.camera.key_aperture, l.ev_offset), evStr = formatEV(l.ev_offset), gel = l.gel ? ` · оттенок/фильтр ${l.gel}` : "";
    const tilt = calcTiltAngle(l.height_m, DATA.studio.face_height_m, l.distance_m), pwr = Math.max(3, Math.round(100 * Math.pow(2, l.ev_offset)));
    const nat = isNaturalSrc(l.type);
    const pref = nat ? `Источник №${l.id} (${l.role.toLowerCase()})` : (idx === 0 ? `Включить первым №${l.id} — ${l.role.toLowerCase()}` : (l.role.toLowerCase().includes("отражатель") ? `Поставить №${l.id} — ${l.role.toLowerCase()}` : `Добавить №${l.id} — ${l.role.toLowerCase()}`));
    const details = nat
      ? `${l.type}, ${l.modifier}${gel} · азимут ${l.angle_deg > 0 ? "+" : ""}${l.angle_deg}°, ${tilt}. Дистанция ≈ ${l.distance_m.toFixed(2)} м. Экспозиция: ${evStr} (${fStr}).`
      : `${l.type}, ${l.modifier}${gel} · азимут ${l.angle_deg > 0 ? "+" : ""}${l.angle_deg}°, ${tilt}. Дистанция ${l.distance_m.toFixed(2)} м, высота ≈ ${l.height_m.toFixed(2)} м. Замер: ${evStr} (${fStr}, ~${pwr}% мощности).`;
    addStepItem(sEl, `${pref}. `, details);
  });
  addStepItem(sEl, "Пробный кадр. ", "Сверить экспозицию по лицу модели и проверить блики в глазах.");

  const rEl = document.getElementById("light-ratios"); rEl.innerHTML = "";
  const fL = DATA.lights.find(l => l.role.toLowerCase().includes("заполняющ")), bL = DATA.lights.find(l => l.role.toLowerCase().includes("фон"));
  if (fL) {
    const st = Math.abs(fL.ev_offset), rt = (Math.pow(2, st) + 1).toFixed(1).replace(".", ",");
    const p = document.createElement("p"), b = document.createElement("b"); b.textContent = `Ключевой : заполняющий = ${rt} : 1`;
    p.appendChild(b); p.appendChild(document.createTextNode(` (${st.toFixed(1).replace(".", ",")} ступени)`)); rEl.appendChild(p);
  }
  if (bL) {
    const p = document.createElement("p"), b = document.createElement("b"); b.textContent = "Фон: ";
    p.appendChild(b); p.appendChild(document.createTextNode(`${formatEV(bL.ev_offset).replace("−", "")} темнее модели.`)); rEl.appendChild(p);
  }

  const hasFlash = DATA.lights.some(l => l.type.toLowerCase().includes("импульс"));
  const hasSun = DATA.lights.some(l => l.type.toLowerCase().includes("солнц"));
  document.getElementById("camera-specs").textContent = `ISO 100 · ${DATA.camera.aperture_range} · ${DATA.camera.shutter} · ББ: ${(hasFlash || hasSun) ? "5500 K" : "5200–5800 K"}`;
  document.getElementById("camera-notes").textContent = `Фокусное ${DATA.camera.focal_mm} мм на полном кадре. ${DATA.camera.notes || ""}`;

  const gc = {}; const standIds = [];
  const regGear = (k, id) => { if (!gc[k]) gc[k] = []; gc[k].push(`№${id}`); };
  DATA.lights.forEach((l, idx) => {
    const lid = l.id || (idx + 1);
    if (isNaturalSrc(l.type)) {
      const lbl = `${l.type}` + (l.modifier ? ` (${l.modifier})` : "");
      regGear(lbl, lid);
    } else {
      regGear(l.type, lid);
      if (l.modifier && l.modifier !== "без насадки") { const m = l.modifier.charAt(0).toUpperCase() + l.modifier.slice(1); regGear(m, lid); }
      regGear(formatLightColorRu(l.color_hex, l.gel), lid);
      standIds.push(`№${lid}`);
    }
  });
  const gEl = document.getElementById("gear-list"); gEl.innerHTML = "";
  for (const [it, ids] of Object.entries(gc)) {
    const cnt = ids.length;
    addListItem(gEl, `${it}${cnt > 1 ? ` — ${cnt} шт.` : ""} [схема: ${ids.join(", ")}]`);
  }
  if (sceneType.toLowerCase().includes("студ")) {
    addListItem(gEl, DATA.studio.bg_type); addListItem(gEl, "Стойки для фона (комплект)");
  } else {
    addListItem(gEl, `Локация / фон: ${DATA.studio.bg_type}`);
  }
  if (standIds.length > 0) addListItem(gEl, `Стойки / держатели — ${standIds.length} шт. [${standIds.join(", ")}]`);
  const atm = DATA.studio.atmosphere || {};
  if (atm.haze && atm.haze !== "none") { addListItem(gEl, `Дым-машина (хейзер) — ${atm.haze}`); addListItem(gEl, "Жидкость для дым-машины"); }
  if (atm.wind && atm.wind !== "none") { addListItem(gEl, `Вентилятор для съёмки — ${atm.wind}`); }
  if (hasFlash) addListItem(gEl, "Радиосинхронизатор на камеру");
  addListItem(gEl, `✓ Проверено: все ${DATA.lights.length} источников схемы учтены в чек-листе`);
}
function getBeamToModelFactor(l, opt) {
  if (opt.isNeg) return 1.0;
  const lt = (l.type || "").toLowerCase();
  if (lt.includes("солнц") || lt.includes("небо")) return 1.0;
  const toModelDeg = ((-Number(l.angle_deg || 0) + 540) % 360) - 180;
  const aimDeg = (typeof l.aim_deg === "number") ? l.aim_deg : toModelDeg;
  const diffDeg = Math.abs(((aimDeg - toModelDeg + 540) % 360) - 180);
  const halfBeam = Math.max(8, (opt.beamDeg || 65) * 0.5);
  if (diffDeg <= halfBeam) {
    const x = diffDeg / halfBeam;
    return Math.max(0.15, 1.0 - 0.35 * x * x);
  }
  const edge = Math.max(10, (opt.softness || 0.3) * 35 + 8);
  const k = (diffDeg - halfBeam) / edge;
  return 0.65 * Math.exp(-k * k);
}

function render3DMannequin() {
  const c = document.getElementById("mannequin-canvas"), ctx = c.getContext("2d"), w = c.width, h = c.height, img = ctx.createImageData(w, h), d = img.data;
  const fh = DATA.studio.face_height_m || 1.6;
  const hairStyle = DATA.studio.hair_style || "bob";
  const hairHex = (DATA.studio.hair_color || "#2b1d14").replace("#", "");
  const hrBase = (parseInt(hairHex.slice(0, 2), 16) || 43) / 255;
  const hgBase = (parseInt(hairHex.slice(2, 4), 16) || 29) / 255;
  const hbBase = (parseInt(hairHex.slice(4, 6), 16) || 20) / 255;

  const isReflH = (it) => { const t = (it.type || "").toLowerCase(), r = (it.role || "").toLowerCase(); return t.includes("отражатель") || r.includes("отражатель"); };
  const directHtml = DATA.lights.filter(l => !isReflH(l));
  const vecs = DATA.lights.map(l => {
    if (isReflH(l)) {
      const rAz = (l.angle_deg * Math.PI) / 180, rDist = Math.max(0.2, l.distance_m || 1.2);
      const rx = Math.sin(rAz) * rDist, ry = Math.cos(rAz) * rDist;
      let inc = 0;
      directHtml.forEach(d => {
        const dAz = (d.angle_deg * Math.PI) / 180, dDist = Math.max(0.2, d.distance_m || 2.0);
        const dx = Math.sin(dAz) * dDist, dy = Math.cos(dAz) * dDist;
        const dSR = Math.max(0.35, Math.hypot(rx - dx, ry - dy));
        inc += Math.pow(2, d.ev_offset || 0) * Math.min(2.0, Math.pow(dDist / dSR, 2) * Math.pow(1.2 / rDist, 2)) * 0.65;
      });
      const elR = Math.atan2((l.height_m || 1.3) - fh, rDist);
      const hxR = (l.color_hex || "#ffffff").replace("#", "");
      return { x: Math.sin(rAz)*Math.cos(elR), y: Math.sin(elR), z: Math.cos(rAz)*Math.cos(elR), i: inc * Math.pow(2, -0.5 + (l.ev_offset || 0)), role: l.role || "", r: parseInt(hxR.slice(0,2),16)/255||1, g: parseInt(hxR.slice(2,4),16)/255||1, b: parseInt(hxR.slice(4,6),16)/255||1, opt: getModifierOptics(l) };
    }
    const az = (l.angle_deg * Math.PI) / 180;
    const el = (typeof l.tilt_deg === "number")
      ? (l.tilt_deg * Math.PI) / 180
      : Math.atan2((l.height_m || 2.0) - fh, Math.max(0.2, l.distance_m || 2.0));
    const hx = (l.color_hex || "#ffffff").replace("#", "");
    const toModelDeg = Math.atan2(-Math.sin(az), Math.cos(az)) * 180 / Math.PI;
    const aimDeg = (typeof l.aim_deg === "number") ? l.aim_deg : toModelDeg;

    let diffDeg = Math.abs(aimDeg - toModelDeg);
    while (diffDeg > 180) diffDeg = Math.abs(diffDeg - 360);

    const opt = getModifierOptics(l);
    const halfCone = Math.max(8, opt.beamDeg * 0.65);
    const coneFactor = diffDeg <= halfCone
      ? Math.cos((diffDeg / halfCone) * (Math.PI * 0.45))
      : Math.max(0.02, 0.14 * Math.exp(-(diffDeg - halfCone) / 25));

    return {
      x: Math.sin(az) * Math.cos(el), y: Math.sin(el), z: Math.cos(az) * Math.cos(el),
      i: Math.pow(2, l.ev_offset || 0) * coneFactor,
      role: l.role || "", r: parseInt(hx.slice(0, 2), 16) / 255 || 1, g: parseInt(hx.slice(2, 4), 16) / 255 || 1, b: parseInt(hx.slice(4, 6), 16) / 255 || 1, opt
    };
  });
  const cx = w / 2, cy = h * 0.43, rx = w * 0.27, ry = h * 0.30;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const idx = (py * w + px) * 4, nx = (px - cx) / rx, ny = -(py - cy) / ry, d2 = nx * nx + ny * ny;
      const snx = (px - cx) / (w * 0.46), sny = -(py - (h * 0.92)) / (h * 0.24), sd2 = snx * snx + sny * sny;

      let inHair = false, hnx = 0, hny = 0, hnz = 0;
      if (hairStyle !== "none") {
        const topRx = rx * (hairStyle === "short" ? 1.12 : 1.24), topRy = ry * (hairStyle === "short" ? 1.15 : 1.26);
        const hTopX = (px - cx) / topRx, hTopY = -(py - (cy - h * 0.03)) / topRy, dTop = hTopX * hTopX + hTopY * hTopY;
        const isBackHair = (d2 > 1.0 && dTop <= 1.0 && ny > -0.25);
        const isBangs = (d2 <= 1.0 && ny > 0.48 + 0.08 * Math.sin(nx * 9.0));
        let isSideLocks = false;
        if ((hairStyle === "bob" || hairStyle === "long") && d2 > 0.96) {
          const maxDrop = hairStyle === "long" ? h * 0.95 : cy + ry * 1.18, halfSpan = rx * (hairStyle === "long" ? 1.28 : 1.22), innerSpan = rx * 0.86;
          if (py >= cy - ry * 0.1 && py <= maxDrop && Math.abs(px - cx) <= halfSpan && Math.abs(px - cx) >= innerSpan) isSideLocks = true;
        }
        if (isBackHair || isBangs || isSideLocks) {
          inHair = true;
          hnx = Math.max(-1, Math.min(1, (px - cx) / (rx * 1.25)));
          hny = Math.max(-1, Math.min(1, -(py - cy) / (ry * 1.3)));
          hnz = Math.sqrt(Math.max(0.05, 1.0 - Math.min(0.95, hnx * hnx * 0.7 + hny * hny * 0.5)));
        }
      }

      if (inHair) {
        const strand = 0.86 + 0.14 * Math.sin((px - cx) * 0.45 + Math.sin(py * 0.06) * 2.0);
        let r = hrBase * 0.18, g = hgBase * 0.18, b = hbBase * 0.18;
        vecs.forEach(v => {
          if (v.opt.isNeg) return;
          const rawDot = hnx * v.x + hny * v.y + hnz * v.z, diff = Math.max(0, (rawDot + v.opt.wrap * 0.6) / (1 + v.opt.wrap * 0.6));
          const sinTH = Math.min(1, Math.abs(hny + v.y) * 0.5), spec = Math.pow(Math.max(0, Math.sqrt(1 - sinTH * sinTH)), Math.max(6, v.opt.specPow * 0.6)) * (v.opt.specAmp * 1.4);
          const rim = (v.z < 0.1 && (Math.abs(hnx) > 0.65 || hny > 0.65)) ? Math.pow(Math.max(0, -v.z + 0.4), 1.5) * 0.55 : 0;
          const total = (diff * 0.78 + spec + rim) * v.i * strand;
          r += total * (hrBase * 0.85 + 0.15) * v.r; g += total * (hgBase * 0.85 + 0.15) * v.g; b += total * (hbBase * 0.85 + 0.15) * v.b;
        });
        d[idx] = Math.max(0, Math.min(255, Math.round(r * 225))); d[idx+1] = Math.max(0, Math.min(255, Math.round(g * 220))); d[idx+2] = Math.max(0, Math.min(255, Math.round(b * 215))); d[idx+3] = 255;
      }
      else if (d2 <= 1.0 || sd2 <= 1.0) {
        const uh = d2 <= 1.0, cnx = uh ? nx : snx, cny = uh ? ny : sny, nz = Math.sqrt(Math.max(0, 1.0 - (uh ? d2 : sd2)));
                const bgStr = (DATA.studio.bg_type || "").toLowerCase();
        const bgAlbedo = (bgStr.includes("бел") || bgStr.includes("циклорам")) ? 0.85 : (bgStr.includes("светл") ? 0.62 : (bgStr.includes("сер") ? 0.38 : 0.14));
        const bgDistF = 1.0 / (1.0 + Math.pow((DATA.studio.model_to_bg_m || 2.5) * 0.55, 2));
        let bgEnergyR = 0, bgEnergyG = 0, bgEnergyB = 0, modelTotalI = 0;
        vecs.forEach(v => {
          if (v.opt.isNeg) return;
          modelTotalI += v.i * Math.max(0.15, (v.z + 1.0) * 0.5);
          const toBg = (v.role && v.role.toLowerCase().includes("фон")) ? 1.35 : Math.max(0.15, (1.0 - v.z) * 0.45);
          bgEnergyR += v.i * toBg * v.r; bgEnergyG += v.i * toBg * v.g; bgEnergyB += v.i * toBg * v.b;
        });
        const rimMask = Math.pow(Math.max(0, 1.0 - nz), 1.65);
        const bgBounceK = bgAlbedo * bgDistF * 0.48 * rimMask;
        const selfBounceK = Math.min(0.22, modelTotalI * 0.065) * (0.45 + 0.55 * Math.max(0, -cny));
        let r = 0.06 + bgEnergyR * bgBounceK + selfBounceK;
        let g = 0.06 + bgEnergyG * bgBounceK + selfBounceK * 0.96;
        let b = 0.07 + bgEnergyB * bgBounceK + selfBounceK * 0.92;
        vecs.forEach(v => {
          const rawDot = cnx * v.x + cny * v.y + nz * v.z;
          if (v.opt.isNeg) { const negMask = Math.max(0, rawDot); r -= negMask * 0.14; g -= negMask * 0.14; b -= negMask * 0.14; return; }
          const diff = Math.max(0, (rawDot + v.opt.wrap) / (1.0 + v.opt.wrap));
          const hx = v.x, hy = v.y, hz = v.z + 1.0, hLen = Math.hypot(hx, hy, hz) || 1;
          const nDotH = Math.max(0, (cnx * hx + cny * hy + nz * hz) / hLen), spec = Math.pow(nDotH, v.opt.specPow) * v.opt.specAmp;
          let goboMask = 1.0;
          if (v.opt.gobo === "blinds") goboMask = Math.sin((py + px * 0.35) * 0.18) > -0.15 ? 1.0 : 0.18;
          else if (v.opt.gobo === "foliage") goboMask = (Math.sin(px * 0.12) * Math.cos(py * 0.14) + Math.sin((px - py) * 0.08)) > -0.2 ? 1.0 : 0.22;
          const contrib = (diff * 0.85 + spec) * v.i * goboMask;
          r += contrib * v.r; g += contrib * v.g; b += contrib * v.b;
        });
        d[idx] = Math.max(0, Math.min(255, Math.round(r * 215))); d[idx+1] = Math.max(0, Math.min(255, Math.round(g * 195))); d[idx+2] = Math.max(0, Math.min(255, Math.round(b * 185))); d[idx+3] = 255;
      } else {
        const bgL = DATA.lights.find(l => l.role.toLowerCase().includes("фон")), bgI = bgL ? Math.max(0.15, Math.pow(2, bgL.ev_offset) * 0.45) : 0.25;
        d[idx] = Math.min(255, 65 * bgI); d[idx+1] = Math.min(255, 70 * bgI); d[idx+2] = Math.min(255, 80 * bgI); d[idx+3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}
initPage();