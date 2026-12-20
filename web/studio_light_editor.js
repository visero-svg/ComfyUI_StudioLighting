const SCHEME_PRESETS = {
  "rembrandt": {
    name: "Рембрандт (классика)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, серый", model_to_bg_m: 2.6, model_pose: "стоя", face_height_m: 1.6 },
    camera: { focal_mm: 85, distance_m: 2.2, height_m: 1.55, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "Схема Рембрандт: треугольник света на теневой щеке." },
    lights: [
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "софтбокс 60×90", gel: null, angle_deg: -45, distance_m: 1.7, height_m: 2.2, ev_offset: 0.0, color_hex: "#fff8ee" },
      { id: 2, role: "Отражатель", type: "Отражатель", modifier: "белый", gel: null, angle_deg: 60, distance_m: 1.2, height_m: 1.5, ev_offset: -2.0, color_hex: "#ffffff" }
    ]
  },
  "loop": {
    name: "Петля (Loop)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, серый", model_to_bg_m: 2.5, model_pose: "стоя", face_height_m: 1.6 },
    camera: { focal_mm: 85, distance_m: 2.1, height_m: 1.55, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "Мягкая тень от носа уходит чуть вниз и вбок." },
    lights: [
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "октобокс 120", gel: null, angle_deg: -30, distance_m: 1.8, height_m: 2.1, ev_offset: 0.0, color_hex: "#fff8ee" },
      { id: 2, role: "Заполняющий", type: "Импульсный свет", modifier: "софтбокс 80×80", gel: null, angle_deg: 30, distance_m: 2.4, height_m: 1.6, ev_offset: -2.0, color_hex: "#fff8ee" }
    ]
  },
  "butterfly": {
    name: "Бабочка (Paramount)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, светло-серый", model_to_bg_m: 2.5, model_pose: "стоя", face_height_m: 1.6 },
    camera: { focal_mm: 85, distance_m: 2.0, height_m: 1.6, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "Симметричная тень-бабочка под носом, акцент на скулах." },
    lights: [
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "портретная тарелка", gel: null, angle_deg: 0, distance_m: 1.5, height_m: 2.3, ev_offset: 0.0, color_hex: "#fff8ee" },
      { id: 2, role: "Отражатель", type: "Отражатель", modifier: "белый", gel: null, angle_deg: 0, distance_m: 1.0, height_m: 0.9, ev_offset: -1.67, color_hex: "#ffffff" }
    ]
  },
  "clamshell": {
    name: "Ракушка (Clamshell / Бьюти)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, белый", model_to_bg_m: 2.4, model_pose: "сидя", face_height_m: 1.35 },
    camera: { focal_mm: 105, distance_m: 1.8, height_m: 1.35, key_aperture: 11.0, aperture_range: "f/11", shutter: "1/160 с", notes: "Бьюти-схема с двумя встречными источниками сверху и снизу." },
    lights: [
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "портретная тарелка", gel: null, angle_deg: 0, distance_m: 1.4, height_m: 2.0, ev_offset: 0.0, color_hex: "#fff8ee" },
      { id: 2, role: "Заполняющий", type: "Импульсный свет", modifier: "стрипбокс 30×90", gel: null, angle_deg: 0, distance_m: 1.3, height_m: 0.75, ev_offset: -1.33, color_hex: "#fff8ee" },
      { id: 3, role: "На фон", type: "Импульсный свет", modifier: "рефлектор стандартный", gel: null, angle_deg: -145, distance_m: 2.2, height_m: 1.6, ev_offset: -0.67, color_hex: "#ffffff" }
    ]
  },
  "split": {
    name: "Раздельный свет (Split)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, чёрный", model_to_bg_m: 3.0, model_pose: "стоя", face_height_m: 1.6 },
    camera: { focal_mm: 85, distance_m: 2.2, height_m: 1.6, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "Жёсткое разделение лица ровно пополам, глубокая тень." },
    lights: [
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "стрипбокс 30×120", gel: null, angle_deg: -90, distance_m: 1.5, height_m: 1.7, ev_offset: 0.0, color_hex: "#fff8ee" }
    ]
  },
  "highkey": {
    name: "Хай-ки (High-Key на белом)",
    studio: { scene_type: "Студия", width_m: 10, length_m: 7, bg_type: "Циклорама / белый фон", model_to_bg_m: 2.8, model_pose: "стоя", face_height_m: 1.6 },
    camera: { focal_mm: 50, distance_m: 2.4, height_m: 1.5, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "Пересвет фона на +1.5..+2 EV для чистого белого без теней." },
    lights: [
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "октобокс 150", gel: null, angle_deg: -25, distance_m: 2.0, height_m: 2.0, ev_offset: 0.0, color_hex: "#ffffff" },
      { id: 2, role: "Заполняющий", type: "Импульсный свет", modifier: "софтбокс 100×150", gel: null, angle_deg: 25, distance_m: 2.5, height_m: 1.6, ev_offset: -1.0, color_hex: "#ffffff" },
      { id: 3, role: "На фон", type: "Импульсный свет", modifier: "рефлектор со шторками", gel: null, angle_deg: -145, distance_m: 2.4, height_m: 1.8, ev_offset: 1.33, color_hex: "#ffffff" },
      { id: 4, role: "На фон", type: "Импульсный свет", modifier: "рефлектор со шторками", gel: null, angle_deg: 145, distance_m: 2.4, height_m: 1.8, ev_offset: 1.33, color_hex: "#ffffff" }
    ]
  },
  "lowkey": {
    name: "Лоу-ки (Low-Key драма)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, чёрный", model_to_bg_m: 3.2, model_pose: "стоя", face_height_m: 1.6 },
    camera: { focal_mm: 85, distance_m: 2.3, height_m: 1.6, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "Контрастный низкий ключ с контровым акцентом по контуру." },
    lights: [
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "соты 20°", gel: null, angle_deg: -55, distance_m: 1.8, height_m: 2.1, ev_offset: 0.0, color_hex: "#fff8ee" },
      { id: 2, role: "Акцент", type: "Импульсный свет", modifier: "стрипбокс 30×90", gel: null, angle_deg: 145, distance_m: 1.9, height_m: 2.0, ev_offset: -0.67, color_hex: "#e0f2fe" },
      { id: 3, role: "Отражатель", type: "Флаг (чёрный)", modifier: "чёрный (поглощение)", gel: null, angle_deg: 70, distance_m: 1.2, height_m: 1.5, ev_offset: -4.0, color_hex: "#111827" }
    ]
  },
  "window": {
    name: "Свет из окна (Естественный)",
    studio: { scene_type: "Интерьер / Окно", width_m: 6, length_m: 5, bg_type: "Интерьер в тени", model_to_bg_m: 2.5, model_pose: "сидя", face_height_m: 1.4 },
    camera: { focal_mm: 50, distance_m: 1.9, height_m: 1.4, key_aperture: 2.8, aperture_range: "f/2.8", shutter: "1/250 с", notes: "Мягкий направленный свет от окна с подсвечиванием теней отражателем." },
    lights: [
      { id: 1, role: "Рисующий", type: "Окно (естественный свет)", modifier: "окно с тюлем", gel: null, angle_deg: -65, distance_m: 1.5, height_m: 1.7, ev_offset: 0.0, color_hex: "#e0f2fe" },
      { id: 2, role: "Отражатель", type: "Отражатель", modifier: "серебряный", gel: null, angle_deg: 65, distance_m: 1.2, height_m: 1.4, ev_offset: -1.67, color_hex: "#ffffff" }
    ]
  }
};
import { app } from "../../scripts/app.js";

const DEFAULT_DATA = {
  analysis: { reasoning: "Схема создана в интерактивном редакторе.", confidence_pct: 100 },
  studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, серый", model_to_bg_m: 2.5, model_pose: "стоя", face_height_m: 1.6 },
  camera: { focal_mm: 50, distance_m: 2.0, height_m: 1.5, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "" },
  lights: [{ id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "софтбокс 60×90", gel: null, angle_deg: -45, distance_m: 1.8, height_m: 2.2, ev_offset: 0.0, color_hex: "#fff8ee" }],
  studio_equivalent: ""
};

function cloneData(obj) { return JSON.parse(JSON.stringify(obj)); }

function openStudioEditorModal(node, jsonWidget) {
  let state;
  try {
    const raw = (jsonWidget.value || "").trim() || node._lastUpstreamJson || "";
    state = raw ? JSON.parse(raw) : cloneData(DEFAULT_DATA);
  } catch (e) {
    state = cloneData(DEFAULT_DATA);
  }
  if (!state.lights) state.lights = [];
  if (!state.studio) state.studio = cloneData(DEFAULT_DATA.studio);
  if (!state.camera) state.camera = cloneData(DEFAULT_DATA.camera);

  let selectedTarget = state.lights.length > 0 ? { kind: "light", idx: 0 } : { kind: "camera" };
  let dragTarget = null;
  let scale = 85;

  const overlay = document.createElement("div");
  overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:10000;display:flex;align-items:center;justify-content:center;font-family:sans-serif;";

  const modal = document.createElement("div");
  modal.style.cssText = "width:1120px;max-width:96vw;height:740px;max-height:94vh;background:#18181b;color:#f4f4f5;border:1px solid #3f3f46;border-radius:10px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.6);";

  // Шапка
  const header = document.createElement("div");
  header.style.cssText = "padding:12px 18px;background:#09090b;border-bottom:1px solid #27272a;display:flex;justify-content:space-between;align-items:center;";
  header.innerHTML = `<div style="font-weight:700;font-size:15px;">Интерактивный редактор схемы освещения</div>`;

  const topBtns = document.createElement("div");
  topBtns.style.cssText = "display:flex;gap:8px;";
  const btnSave = document.createElement("button");
  btnSave.textContent = "Применить и закрыть";
  btnSave.style.cssText = "background:#2563eb;color:#fff;border:none;padding:6px 14px;border-radius:5px;cursor:pointer;font-weight:600;";
  const btnCancel = document.createElement("button");
  btnCancel.textContent = "Отмена";
  btnCancel.style.cssText = "background:#27272a;color:#e4e4e7;border:1px solid #3f3f46;padding:6px 12px;border-radius:5px;cursor:pointer;";
    const btnPng = document.createElement("button");
  btnPng.textContent = "Скачать PNG";
  btnPng.style.cssText = "background:#10b981;color:#fff;border:none;padding:6px 12px;border-radius:5px;cursor:pointer;font-weight:600;";
  btnPng.onclick = () => {
    const link = document.createElement("a");
    link.download = `lighting_scheme_${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const btnJson = document.createElement("button");
  btnJson.textContent = "Сохранить JSON";
  btnJson.style.cssText = "background:#3f3f46;color:#fff;border:none;padding:6px 12px;border-radius:5px;cursor:pointer;font-weight:600;";
  btnJson.onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `lighting_scheme_${Date.now()}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  topBtns.append(btnPng, btnJson, btnSave, btnCancel);
  header.appendChild(topBtns);

  // Тело редактора
  const body = document.createElement("div");
  body.style.cssText = "flex:1;display:grid;grid-template-columns:1fr 330px;overflow:hidden;";

  // Левая колонка (Холст + тулбар)
  const leftCol = document.createElement("div");
  leftCol.style.cssText = "display:flex;flex-direction:column;background:#fafafa;position:relative;overflow:hidden;";

  const toolbar = document.createElement("div");
  toolbar.style.cssText = "padding:8px 12px;background:#f4f4f5;border-bottom:1px solid #e4e7eb;display:flex;gap:6px;flex-wrap:wrap;align-items:center;";
  const mkToolBtn = (txt, bg = "#fff", col = "#111827") => {
    const b = document.createElement("button");
    b.textContent = txt;
    b.style.cssText = `background:${bg};color:${col};border:1px solid #d1d5db;padding:4px 10px;border-radius:4px;font-size:12px;font-weight:600;cursor:pointer;`;
    return b;
  };
  const bAddLight = mkToolBtn("+ Прибор", "#111827", "#fff");
  const bAddRef = mkToolBtn("+ Отражатель");
  const bAddWin = mkToolBtn("+ Окно");
  const bAddSun = mkToolBtn("+ Солнце");
  const bDel = mkToolBtn("Удалить выбранный", "#fee2e2", "#991b1b");
    const sep = document.createElement("span");
  sep.style.cssText = "width:1px;height:20px;background:#d1d5db;margin:0 4px;";

  const selPreset = document.createElement("select");
  selPreset.style.cssText = "background:#fff;color:#111827;border:1px solid #d1d5db;padding:4px 8px;border-radius:4px;font-size:12px;font-weight:500;cursor:pointer;";
  Object.entries(SCHEME_PRESETS).forEach(([key, val]) => {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = val.name;
    selPreset.appendChild(opt);
  });

  const bLoadPreset = mkToolBtn("Загрузить схему", "#2563eb", "#fff");
  bLoadPreset.onclick = () => {
    const pData = SCHEME_PRESETS[selPreset.value];
    if (!pData) return;
    state.studio = cloneData(pData.studio);
    state.camera = cloneData(pData.camera);
    state.lights = cloneData(pData.lights);
    state.analysis = { reasoning: `Загружена классическая схема: ${pData.name}.`, confidence_pct: 100 };
    selectedTarget = state.lights.length > 0 ? { kind: "light", idx: 0 } : { kind: "camera" };
    drawEditorCanvas();
    renderInspector();
  };

  toolbar.append(bAddLight, bAddRef, bAddWin, bAddSun, bDel, sep, selPreset, bLoadPreset);

  const canvas = document.createElement("canvas");
  canvas.width = 780;
  canvas.height = 620;
  canvas.style.cssText = "width:100%;height:100%;cursor:grab;display:block;";
  leftCol.append(toolbar, canvas);

  // Правая колонка (3D превью + Инспектор)
  const rightCol = document.createElement("div");
  rightCol.style.cssText = "background:#18181b;border-left:1px solid #27272a;padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;";

  const prevBox = document.createElement("div");
  prevBox.style.cssText = "display:flex;align-items:center;gap:12px;background:#09090b;padding:8px;border-radius:6px;border:1px solid #27272a;";
  const prevCvs = document.createElement("canvas");
  prevCvs.width = 110;
  prevCvs.height = 110;
  prevCvs.style.cssText = "border-radius:4px;border:1px solid #3f3f46;";
  prevBox.appendChild(prevCvs);
  const prevInfo = document.createElement("div");
  prevInfo.style.cssText = "font-size:11.5px;color:#a1a1aa;line-height:1.4;";
  prevInfo.innerHTML = "<b style='color:#fff'>Живое 3D-превью</b><br>Перетаскивайте объекты на плане мышкой.<br>Кликните на прибор, камеру или фон для настройки.";
  prevBox.appendChild(prevInfo);

  const inspector = document.createElement("div");
  inspector.style.cssText = "display:flex;flex-direction:column;gap:8px;font-size:12px;";
  rightCol.append(prevBox, inspector);

  body.append(leftCol, rightCol);
  modal.append(header, body);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  function getCoords(pt) {
    const cx = canvas.width / 2, my = canvas.height * 0.44;
    return { x: cx + pt.x * scale, y: my + pt.y * scale };
  }
  function toMeters(px, py) {
    const cx = canvas.width / 2, my = canvas.height * 0.44;
    return { x: (px - cx) / scale, y: (py - my) / scale };
  }

  function render3DPreview() {
    const ctx = prevCvs.getContext("2d"), w = prevCvs.width, h = prevCvs.height;
    const img = ctx.createImageData(w, h), d = img.data;
    const fh = state.studio.face_height_m || 1.6;
    const vecs = state.lights.map(l => {
      const az = (l.angle_deg * Math.PI) / 180, el = Math.atan2((l.height_m || 2) - fh, Math.max(0.2, l.distance_m || 2));
      const hx = (l.color_hex || "#ffffff").replace("#", "");
      return { x: Math.sin(az)*Math.cos(el), y: Math.sin(el), z: Math.cos(az)*Math.cos(el), i: Math.pow(2, l.ev_offset || 0), r: parseInt(hx.slice(0,2),16)/255||1, g: parseInt(hx.slice(2,4),16)/255||1, b: parseInt(hx.slice(4,6),16)/255||1 };
    });
    const cx = w/2, cy = h*0.44, rx = w*0.32, ry = h*0.36;
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const idx = (py*w + px)*4, nx = (px - cx)/rx, ny = -(py - cy)/ry, d2 = nx*nx + ny*ny;
        if (d2 <= 1.0) {
          const nz = Math.sqrt(1.0 - d2); let r = 0.08, g = 0.08, b = 0.09;
          vecs.forEach(v => { const dot = Math.max(0, nx*v.x + ny*v.y + nz*v.z); r += dot*v.i*v.r*0.85; g += dot*v.i*v.g*0.85; b += dot*v.i*v.b*0.85; });
          d[idx] = Math.min(255, r*225); d[idx+1] = Math.min(255, g*205); d[idx+2] = Math.min(255, b*195); d[idx+3] = 255;
        } else { d[idx] = 28; d[idx+1] = 28; d[idx+2] = 32; d[idx+3] = 255; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function drawEditorCanvas() {
    const ctx = canvas.getContext("2d"), W = canvas.width, H = canvas.height;
    ctx.fillStyle = "#fafafa"; ctx.fillRect(0, 0, W, H);
    const cx = W / 2, my = H * 0.44, gs = scale / 2;
    ctx.strokeStyle = "#e5e7eb"; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = cx % gs; x < W; x += gs) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = my % gs; y < H; y += gs) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    const bgY = my - (state.studio.model_to_bg_m || 2.5) * scale;
    const isBgSel = selectedTarget && selectedTarget.kind === "bg";
    ctx.fillStyle = isBgSel ? "#2563eb" : "#9ca3af";
    ctx.fillRect(cx - 140, bgY - 5, 280, 10);
    ctx.fillStyle = "#4b5563"; ctx.font = "12px sans-serif"; ctx.textAlign = "left";
    ctx.fillText(`Фон: ${(state.studio.model_to_bg_m || 2.5).toFixed(2)} м`, cx + 148, bgY + 4);

    ctx.fillStyle = "#d1d5db"; ctx.strokeStyle = "#4b5563"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, my, 22, 12, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1f2937"; ctx.beginPath(); ctx.arc(cx, my, 8, 0, Math.PI*2); ctx.fill();

    const camY = my + (state.camera.distance_m || 2.0) * scale;
    const isCamSel = selectedTarget && selectedTarget.kind === "camera";
    ctx.strokeStyle = "#9ca3af"; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(cx, my+12); ctx.lineTo(cx, camY-14); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = isCamSel ? "#2563eb" : "#111827";
    ctx.beginPath(); ctx.roundRect(cx - 16, camY - 12, 32, 24, 4); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(state.lights.length + 1), cx, camY);
    ctx.textAlign = "left"; ctx.fillStyle = "#111827"; ctx.fillText(`Камера (${(state.camera.distance_m||2).toFixed(2)} м)`, cx + 22, camY);

    state.lights.forEach((l, idx) => {
      const rad = (l.angle_deg * Math.PI) / 180;
      const lx = cx + Math.sin(rad) * l.distance_m * scale;
      const ly = my + Math.cos(rad) * l.distance_m * scale;
      const isSel = selectedTarget && selectedTarget.kind === "light" && selectedTarget.idx === idx;

      ctx.strokeStyle = l.color_hex || "#9ca3af"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, my); ctx.lineTo(lx, ly); ctx.stroke();

      if (isSel) {
        ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(lx, ly, 22, 0, Math.PI*2); ctx.stroke();
      }
      ctx.fillStyle = (l.role || "").toLowerCase().includes("отражатель") ? "#f3f4f6" : "#111827";
      ctx.strokeStyle = l.color_hex || "#111827"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(lx, ly, 15, 0, Math.PI*2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = (l.role || "").toLowerCase().includes("отражатель") ? "#111827" : "#fff";
      ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(l.id), lx, ly);

      ctx.fillStyle = "#111827"; ctx.font = "12px sans-serif"; ctx.textBaseline = "alphabetic";
      ctx.fillText(`${l.role} (${l.angle_deg > 0 ? "+" : ""}${l.angle_deg}°)`, lx, ly + 30);
      ctx.fillText(`${l.distance_m.toFixed(2)} м`, lx, ly + 44);
    });
    render3DPreview();
  }
  const LIGHT_TYPES = [
  "Импульсный свет", "Постоянный свет", "Френель (линза)", "Прожектор с гобо",
  "HMI — «солнце»", "LED-панель", "Большая LED-матрица", "Световой меч",
  "Кольцевой свет", "Кольцевая вспышка", "Накамерная вспышка",
  "Окно (естественный свет)", "Солнце", "Отражатель", "Флаг (чёрный)",
  "V-флет", "Рассеиватель (скрим)", "Лампа в кадре", "Свеча / гирлянда"
];

const MODIFIERS_LIST = [
  "без насадки", "софтбокс 40×60", "софтбокс 60×90", "софтбокс 80×80", "софтбокс 100×150",
  "стрипбокс 30×90", "стрипбокс 30×120", "стрипбокс 40×180",
  "октобокс 90", "октобокс 120", "октобокс 150", "октобокс 180",
  "глубокий параболик 90", "глубокий параболик 120", "параболик 150", "параболик 210",
  "портретная тарелка", "тарелка с чулком", "рефлектор стандартный", "рефлектор со шторками",
  "тубус (снут)", "соты 10°", "соты 20°", "соты 30°", "соты 40°",
  "зонт на просвет", "зонт на отражение", "фонарь (China ball)",
  "белый", "серебряный", "золотой", "чёрный (поглощение)",
  "окно с тюлем", "прямое солнце", "гобо: жалюзи / окно", "гобо: листва"
];

const GEL_PRESETS = [
  { label: "Без фильтра", val: null, hex: "#fff8ee" },
  { label: "CTO (полный тёплый 3200K)", val: "CTO", hex: "#fb923c" },
  { label: "½ CTO (полутёплый)", val: "1/2 CTO", hex: "#fdba74" },
  { label: "¼ CTO (лёгкий тёплый)", val: "1/4 CTO", hex: "#fed7aa" },
  { label: "CTB (полный холодный)", val: "CTB", hex: "#60a5fa" },
  { label: "½ CTB (полухолодный)", val: "1/2 CTB", hex: "#93c5fd" },
  { label: "Plus Green (зелёный)", val: "Plus Green", hex: "#4ade80" },
  { label: "Minus Green (маджента)", val: "Minus Green", hex: "#f472b6" },
  { label: "Синий насыщенный", val: "синий", hex: "#2563eb" },
  { label: "Оранжевый / Янтарный", val: "оранжевый", hex: "#f97316" },
  { label: "Красный", val: "красный", hex: "#ef4444" },
  { label: "Жёлтый", val: "желтый", hex: "#eab308" }
];

function renderInspector() {
  inspector.innerHTML = "";
  const mkField = (label, inputEl) => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:flex;flex-direction:column;gap:3px;";
    const lbl = document.createElement("label");
    lbl.textContent = label; lbl.style.color = "#a1a1aa";
    inputEl.style.cssText = "background:#27272a;color:#fff;border:1px solid #3f3f46;border-radius:4px;padding:5px 8px;font-size:12px;";
    wrap.append(lbl, inputEl);
    inspector.appendChild(wrap);
  };

  if (selectedTarget && selectedTarget.kind === "light" && state.lights[selectedTarget.idx]) {
    const l = state.lights[selectedTarget.idx];
    inspector.innerHTML = `<div style="font-weight:700;color:#60a5fa;border-bottom:1px solid #27272a;padding-bottom:4px;">Источник №${l.id}</div>`;

    const selRole = document.createElement("select");
    ["Рисующий", "Заполняющий", "На фон", "Акцент", "Отражатель"].forEach(r => {
      const o = document.createElement("option"); o.value = r; o.textContent = r; if (l.role === r) o.selected = true; selRole.appendChild(o);
    });
    selRole.onchange = () => { l.role = selRole.value; drawEditorCanvas(); };
    mkField("Роль источника", selRole);

    const selType = document.createElement("select");
    const typeOpts = LIGHT_TYPES.includes(l.type) ? LIGHT_TYPES : [l.type, ...LIGHT_TYPES];
    typeOpts.forEach(t => {
      const o = document.createElement("option"); o.value = t; o.textContent = t; if (l.type === t) o.selected = true; selType.appendChild(o);
    });
    selType.onchange = () => { l.type = selType.value; drawEditorCanvas(); };
    mkField("Тип прибора", selType);

    const selMod = document.createElement("select");
    const curMod = (l.modifier || "без насадки").trim();
    const modOpts = MODIFIERS_LIST.includes(curMod) ? MODIFIERS_LIST : [curMod, ...MODIFIERS_LIST];
    modOpts.forEach(m => {
      const o = document.createElement("option"); o.value = m; o.textContent = m; if (curMod === m) o.selected = true; selMod.appendChild(o);
    });
    selMod.onchange = () => { l.modifier = selMod.value; drawEditorCanvas(); };
    mkField("Модификатор / насадка", selMod);
    const selGel = document.createElement("select");
    GEL_PRESETS.forEach((g, gIdx) => {
      const o = document.createElement("option"); o.value = String(gIdx); o.textContent = g.label;
      if ((l.gel || null) === g.val) o.selected = true;
      selGel.appendChild(o);
    });
    selGel.onchange = () => {
      const preset = GEL_PRESETS[Number(selGel.value)];
      if (preset) { l.gel = preset.val; l.color_hex = preset.hex; inpCol.value = preset.hex; drawEditorCanvas(); }
    };
    mkField("Корректирующий / цветной фильтр", selGel);

    const inpAng = document.createElement("input"); inpAng.type = "number"; inpAng.min = -180; inpAng.max = 180; inpAng.value = l.angle_deg;
    inpAng.oninput = () => { l.angle_deg = Number(inpAng.value); drawEditorCanvas(); };
    mkField("Азимут (градусы, -180..+180)", inpAng);

    const inpDist = document.createElement("input"); inpDist.type = "number"; inpDist.step = "0.1"; inpDist.min = "0.3"; inpDist.value = l.distance_m;
    inpDist.oninput = () => { l.distance_m = Math.max(0.3, Number(inpDist.value)); drawEditorCanvas(); };
    mkField("Дистанция до модели (м)", inpDist);

    const inpH = document.createElement("input"); inpH.type = "number"; inpH.step = "0.1"; inpH.min = "0.2"; inpH.value = l.height_m;
    inpH.oninput = () => { l.height_m = Number(inpH.value); drawEditorCanvas(); };
    mkField("Высота от пола (м)", inpH);

    const inpEv = document.createElement("input"); inpEv.type = "number"; inpEv.step = "0.33"; inpEv.value = l.ev_offset;
    inpEv.oninput = () => { l.ev_offset = Number(inpEv.value); drawEditorCanvas(); };
    mkField("Мощность / экспозиция (EV от рисующего)", inpEv);

    const inpCol = document.createElement("input"); inpCol.type = "color"; inpCol.value = (l.color_hex && l.color_hex.startsWith("#")) ? l.color_hex : "#fff8ee";
    inpCol.style.height = "28px";
    inpCol.oninput = () => { l.color_hex = inpCol.value; drawEditorCanvas(); };
    mkField("Свой оттенок света (HEX)", inpCol);
  } else if (selectedTarget && selectedTarget.kind === "camera") {
    inspector.innerHTML = `<div style="font-weight:700;color:#60a5fa;border-bottom:1px solid #27272a;padding-bottom:4px;">Параметры камеры</div>`;
    const inpF = document.createElement("input"); inpF.type = "number"; inpF.value = state.camera.focal_mm || 50;
    inpF.oninput = () => { state.camera.focal_mm = Number(inpF.value); drawEditorCanvas(); };
    mkField("Фокусное расстояние (мм)", inpF);

    const inpCd = document.createElement("input"); inpCd.type = "number"; inpCd.step = "0.1"; inpCd.value = state.camera.distance_m || 2.0;
    inpCd.oninput = () => { state.camera.distance_m = Math.max(0.5, Number(inpCd.value)); drawEditorCanvas(); };
    mkField("Дистанция камеры (м)", inpCd);

    const inpAp = document.createElement("input"); inpAp.type = "number"; inpAp.step = "0.5"; inpAp.value = state.camera.key_aperture || 8.0;
    inpAp.oninput = () => { state.camera.key_aperture = Number(inpAp.value); state.camera.aperture_range = "f/" + inpAp.value; };
    mkField("Диафрагма ключевого (f/)", inpAp);
  } else {
    inspector.innerHTML = `<div style="font-weight:700;color:#60a5fa;border-bottom:1px solid #27272a;padding-bottom:4px;">Локация и фон</div>`;
    const inpBg = document.createElement("input"); inpBg.value = state.studio.bg_type || "";
    inpBg.oninput = () => { state.studio.bg_type = inpBg.value; };
    mkField("Тип фона / локации", inpBg);

    const inpBd = document.createElement("input"); inpBd.type = "number"; inpBd.step = "0.1"; inpBd.value = state.studio.model_to_bg_m || 2.5;
    inpBd.oninput = () => { state.studio.model_to_bg_m = Math.max(0.3, Number(inpBd.value)); drawEditorCanvas(); };
    mkField("От модели до фона (м)", inpBd);
  }
}
  canvas.onmousedown = (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const myPos = (e.clientY - rect.top) * (canvas.height / rect.height);
    const cx = canvas.width / 2, my = canvas.height * 0.44;

    for (let i = state.lights.length - 1; i >= 0; i--) {
      const l = state.lights[i], rad = (l.angle_deg * Math.PI) / 180;
      const lx = cx + Math.sin(rad) * l.distance_m * scale, ly = my + Math.cos(rad) * l.distance_m * scale;
      if (Math.hypot(mx - lx, myPos - ly) <= 22) {
        selectedTarget = { kind: "light", idx: i }; dragTarget = selectedTarget;
        drawEditorCanvas(); renderInspector(); return;
      }
    }
    const camY = my + (state.camera.distance_m || 2.0) * scale;
    if (Math.hypot(mx - cx, myPos - camY) <= 22) {
      selectedTarget = { kind: "camera" }; dragTarget = selectedTarget;
      drawEditorCanvas(); renderInspector(); return;
    }
    const bgY = my - (state.studio.model_to_bg_m || 2.5) * scale;
    if (Math.abs(mx - cx) <= 145 && Math.abs(myPos - bgY) <= 14) {
      selectedTarget = { kind: "bg" }; dragTarget = selectedTarget;
      drawEditorCanvas(); renderInspector(); return;
    }
  };

  canvas.onmousemove = (e) => {
    if (!dragTarget) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const myPos = (e.clientY - rect.top) * (canvas.height / rect.height);
    const m = toMeters(mx, myPos);

    if (dragTarget.kind === "light") {
      const l = state.lights[dragTarget.idx];
      l.distance_m = Math.max(0.4, Math.min(6.0, Number(Math.hypot(m.x, m.y).toFixed(2))));
      l.angle_deg = Math.round(Math.atan2(m.x, m.y) * 180 / Math.PI);
      drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "camera") {
      state.camera.distance_m = Math.max(0.6, Math.min(6.0, Number(Math.max(0.6, m.y).toFixed(2))));
      drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "bg") {
      state.studio.model_to_bg_m = Math.max(0.4, Math.min(6.0, Number(Math.max(0.4, -m.y).toFixed(2))));
      drawEditorCanvas(); renderInspector();
    }
  };
  window.addEventListener("mouseup", () => { dragTarget = null; });

  const addObj = (role, type, mod, col) => {
    const newId = state.lights.length + 1;
    state.lights.push({ id: newId, role, type, modifier: mod, gel: null, angle_deg: 45, distance_m: 1.8, height_m: 2.0, ev_offset: -1.0, color_hex: col });
    selectedTarget = { kind: "light", idx: state.lights.length - 1 };
    drawEditorCanvas(); renderInspector();
  };

  bAddLight.onclick = () => addObj("Заполняющий", "Импульсный свет", "софтбокс 60×90", "#fff8ee");
  bAddRef.onclick = () => addObj("Отражатель", "Отражатель", "белый", "#ffffff");
  bAddWin.onclick = () => addObj("Рисующий", "Окно (естественный свет)", "окно с тюлем", "#bae6fd");
  bAddSun.onclick = () => addObj("Акцент", "Солнце", "прямое солнце", "#fde047");
  bDel.onclick = () => {
    if (selectedTarget && selectedTarget.kind === "light") {
      state.lights.splice(selectedTarget.idx, 1);
      state.lights.forEach((l, i) => l.id = i + 1);
      selectedTarget = state.lights.length > 0 ? { kind: "light", idx: 0 } : { kind: "camera" };
      drawEditorCanvas(); renderInspector();
    }
  };

  btnSave.onclick = () => {
    state.analysis = state.analysis || {};
    state.analysis.confidence_pct = 100;
    jsonWidget.value = JSON.stringify(state, null, 2);
    app.graph.setDirtyCanvas(true, true);
    overlay.remove();
  };
  btnCancel.onclick = () => overlay.remove();

  drawEditorCanvas();
  renderInspector();
}

app.registerExtension({
  name: "StudioLighting.InteractiveEditor",
  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData.name !== "StudioLightEditorNode") return;
    const onNodeCreated = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      if (onNodeCreated) onNodeCreated.apply(this, arguments);
      const jsonWidget = this.widgets?.find(w => w.name === "edited_json");
      if (jsonWidget) {
        jsonWidget.hidden = true;
        jsonWidget.type = "hidden";
        jsonWidget.computeSize = () => [0, -4];
        if (jsonWidget.inputEl) {
          jsonWidget.inputEl.style.display = "none";
          if (jsonWidget.inputEl.parentElement) {
            jsonWidget.inputEl.parentElement.style.display = "none";
          }
        }
        if (jsonWidget.element) {
          jsonWidget.element.style.display = "none";
        }
      }
      this.addWidget("button", "Открыть редактор схемы", null, () => openStudioEditorModal(this, jsonWidget));
      this.addWidget("button", "Сбросить к входу (AI)", null, () => {
        if (jsonWidget) jsonWidget.value = this._lastUpstreamJson || "";
      });
      this.setSize([280, 95]);
    };
    const onExecuted = nodeType.prototype.onExecuted;
    nodeType.prototype.onExecuted = function (message) {
      if (onExecuted) onExecuted.apply(this, arguments);
      if (message?.upstream_json?.[0]) {
        this._lastUpstreamJson = message.upstream_json[0];
      }
    };
  }
});