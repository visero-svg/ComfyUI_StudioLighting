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
function drawLightIcon(ctx, lx, ly, tx, ty, l) {
  const theta = Math.atan2(ty - ly, tx - lx);
  const lt = (l.type || "").toLowerCase(), rl = (l.role || "").toLowerCase(), md = (l.modifier || "").toLowerCase();
  const col = l.color_hex || "#111827";

  ctx.save();
  ctx.translate(lx, ly);
  ctx.rotate(theta);

  if (lt.includes("солнц") || lt.includes("sun")) {
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3;
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40); ctx.stroke();
    }
    ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#d97706"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (lt.includes("окно") || lt.includes("небо") || lt.includes("window") || lt.includes("sky")) {
    const grad = ctx.createLinearGradient(8, 0, 130, 0);
    grad.addColorStop(0, "rgba(186, 230, 253, 0.55)"); grad.addColorStop(1, "rgba(186, 230, 253, 0.0)");
    ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(8, -62); ctx.lineTo(8, 62); ctx.lineTo(130, 30); ctx.lineTo(130, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#bae6fd"; ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 3;
    ctx.fillRect(-8, -68, 16, 136); ctx.strokeRect(-8, -68, 16, 136);
    ctx.beginPath(); ctx.moveTo(-8, -22); ctx.lineTo(8, -22); ctx.moveTo(-8, 22); ctx.lineTo(8, 22); ctx.stroke();
  } else if (rl.includes("отражатель") || lt.includes("отражатель") || lt.includes("флаг") || lt.includes("reflector")) {
    ctx.fillStyle = (lt.includes("флаг") || md.includes("чёрн") || md.includes("черн")) ? "#1f2937" : "#ffffff";
    ctx.strokeStyle = "#111827"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-6, -46, 12, 92, 4); ctx.fill(); ctx.stroke();
  } else {
    const isWide = md.includes("софт") || md.includes("окто") || md.includes("стрип") || md.includes("зонт") || md.includes("панел");
    const fh = isWide ? 36 : 22, bh = 12;
    const grad = ctx.createLinearGradient(14, 0, 105, 0);
    grad.addColorStop(0, "rgba(253, 224, 71, 0.28)"); grad.addColorStop(1, "rgba(253, 224, 71, 0.0)");
    ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(14, -fh); ctx.lineTo(14, fh); ctx.lineTo(105, 18); ctx.lineTo(105, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1f2937"; ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-14, -bh); ctx.lineTo(14, -fh); ctx.lineTo(14, fh); ctx.lineTo(-14, bh); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(14, -fh + 2); ctx.lineTo(14, fh - 2); ctx.stroke();
  }
  ctx.restore();

  const isLightBadge = lt.includes("солнц") || rl.includes("отражатель") || lt.includes("отражатель");
  ctx.beginPath(); ctx.arc(lx, ly, 15, 0, Math.PI * 2);
  ctx.fillStyle = isLightBadge ? "#ffffff" : "#111827"; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = isLightBadge ? "#111827" : col; ctx.stroke();
  ctx.fillStyle = isLightBadge ? "#111827" : "#ffffff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(String(l.id), lx, ly);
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
    ctx.strokeStyle = l.color_hex || "#9ca3af"; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, modelY); ctx.lineTo(lx, ly); ctx.stroke(); ctx.globalAlpha = 1.0;
    drawLightIcon(ctx, lx, ly, cx, modelY, l);
    const onCam = Math.abs(l.angle_deg) < 8, tx = onCam ? lx - 32 : lx, ty = onCam ? ly - 4 : ly + 44;
    ctx.textAlign = onCam ? "right" : "center"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#374151"; ctx.font = "13px sans-serif";
    ctx.fillText(`${l.role} (${l.angle_deg > 0 ? "+" : ""}${l.angle_deg}°)`, tx, ty);
    ctx.fillStyle = "#111827"; ctx.font = "bold 13px sans-serif"; ctx.fillText(`${l.distance_m.toFixed(2)} м · h ${l.height_m.toFixed(1)} м`, tx, ty + 16);
  });

  ctx.fillStyle = "rgba(250,250,250,0.92)"; ctx.fillRect(10, H - 40, W - 20, 30);
  ctx.strokeStyle = "#6b7280"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(24, H - 18); ctx.lineTo(24 + scale, H - 18); ctx.stroke();
  ctx.fillStyle = "#6b7280"; ctx.font = "13px sans-serif"; ctx.textAlign = "center"; ctx.fillText("1 м", 24 + scale / 2, H - 24);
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

  const gc = {}; let sc = 0;
  DATA.lights.forEach(l => {
    if (isNaturalSrc(l.type)) {
      const lbl = `${l.type}` + (l.modifier ? ` (${l.modifier})` : "");
      gc[lbl] = (gc[lbl] || 0) + 1;
    } else {
      gc[l.type] = (gc[l.type] || 0) + 1;
      if (l.modifier && l.modifier !== "без насадки") { const m = l.modifier.charAt(0).toUpperCase() + l.modifier.slice(1); gc[m] = (gc[m] || 0) + 1; }
      if (l.gel) { const g = `Цветной фильтр: ${l.gel}`; gc[g] = (gc[g] || 0) + 1; }
      sc++;
    }
  });
  const gEl = document.getElementById("gear-list"); gEl.innerHTML = "";
  for (const [it, cnt] of Object.entries(gc)) addListItem(gEl, `${it}${cnt > 1 ? ` — ${cnt} шт.` : ""}`);
  if (sceneType.toLowerCase().includes("студ")) {
    addListItem(gEl, DATA.studio.bg_type); addListItem(gEl, "Стойки для фона (комплект)");
  } else {
    addListItem(gEl, `Локация / фон: ${DATA.studio.bg_type}`);
  }
  if (sc > 0) addListItem(gEl, `Стойки / держатели — ${sc} шт.`);
  if (hasFlash) addListItem(gEl, "Радиосинхронизатор на камеру");
}
function render3DMannequin() {
  const c = document.getElementById("mannequin-canvas"), ctx = c.getContext("2d"), w = c.width, h = c.height, img = ctx.createImageData(w, h), d = img.data;
  const vecs = DATA.lights.map(l => {
    const az = (l.angle_deg * Math.PI) / 180, el = Math.atan2(l.height_m - DATA.studio.face_height_m, l.distance_m), hx = (l.color_hex || "#ffffff").replace("#", "");
    return { x: Math.sin(az) * Math.cos(el), y: Math.sin(el), z: Math.cos(az) * Math.cos(el), i: Math.pow(2, l.ev_offset), r: parseInt(hx.slice(0,2),16)/255||1, g: parseInt(hx.slice(2,4),16)/255||1, b: parseInt(hx.slice(4,6),16)/255||1 };
  });
  const cx = w / 2, cy = h * 0.42, rx = w * 0.27, ry = h * 0.30;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const idx = (py * w + px) * 4, nx = (px - cx) / rx, ny = -(py - cy) / ry, d2 = nx * nx + ny * ny;
      const snx = (px - cx) / (w * 0.46), sny = -(py - (h * 0.92)) / (h * 0.24), sd2 = snx * snx + sny * sny;
      if (d2 <= 1.0 || sd2 <= 1.0) {
        const uh = d2 <= 1.0, cnx = uh ? nx : snx, cny = uh ? ny : sny, nz = Math.sqrt(Math.max(0, 1.0 - (uh ? d2 : sd2)));
        let r = 0.08, g = 0.08, b = 0.09;
        vecs.forEach(v => { const dot = Math.max(0, cnx * v.x + cny * v.y + nz * v.z); r += dot * v.i * v.r * 0.85; g += dot * v.i * v.g * 0.85; b += dot * v.i * v.b * 0.85; });
        d[idx] = Math.min(255, r * 225); d[idx+1] = Math.min(255, g * 205); d[idx+2] = Math.min(255, b * 195); d[idx+3] = 255;
      } else {
        const bgL = DATA.lights.find(l => l.role.toLowerCase().includes("фон")), bgI = bgL ? Math.max(0.15, Math.pow(2, bgL.ev_offset) * 0.45) : 0.25;
        d[idx] = Math.min(255, 65 * bgI); d[idx+1] = Math.min(255, 70 * bgI); d[idx+2] = Math.min(255, 80 * bgI); d[idx+3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}
initPage();