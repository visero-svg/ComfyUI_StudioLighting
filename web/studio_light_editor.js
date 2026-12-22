(function loadBuiltinModelsScript() {
  if (window.StudioBuiltinModels) return;
  const s = document.createElement("script");
  /* removed builtin */
  document.head.appendChild(s);
})();
(function load3DMeshScript() {
  if (window.Studio3DMesh) return;
  const s = document.createElement("script");
  s.src = "/extensions/ComfyUI_StudioLightAnalyzer/studio_3d_mesh.js"; s.onload = () => { fetch("/studiolight/models").then(r => r.json()).then(d => {
  const savedF = localStorage.getItem("sz_studio_model_file"); const listF = d.models || new Array(); const femF = listF.find(x => x.toLowerCase().includes("european-woman-head")); const f = (savedF && listF.includes(savedF)) ? savedF : (femF || listF[0]);
  if (f && f !== "none_2d" && window.Studio3DMesh && window.Studio3DMesh.selectModelFile) {
    window.Studio3DMesh.selectModelFile(f, () => { if (typeof render3DPreview === "function") render3DPreview(); });
  } else if (window.Studio3DMesh && window.Studio3DMesh.markReady) {
    window.Studio3DMesh.markReady();
  }
}).catch(() => {}); }; /* PredloadModels */
  document.head.appendChild(s);
})();
(function load3DHeadScript() {
  if (window.Studio3DHead) return;
  const s = document.createElement("script");
  /* removed 3d_head */
  document.head.appendChild(s);
})();
import { app } from "../../scripts/app.js";

const DEFAULT_DATA = {
  analysis: { reasoning: "Схема создана в интерактивном редакторе.", confidence_pct: 100 },
  studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, серый", model_to_bg_m: 2.5, model_pose: "стоя", face_height_m: 1.6 },
  camera: { focal_mm: 50, distance_m: 2.0, height_m: 1.5, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "" },
  lights: new Array({ id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "софтбокс 60×90", gel: null, angle_deg: -45, distance_m: 1.8, height_m: 2.2, ev_offset: 0.0, color_hex: "#fff8ee" }),
  studio_equivalent: ""
};

const SCHEME_PRESETS = {
  rembrandt: {
    name: "Рембрандт (классика)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, серый", model_to_bg_m: 2.6, model_pose: "стоя", face_height_m: 1.6 },
    camera: { focal_mm: 85, distance_m: 2.2, height_m: 1.55, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "Треугольник света на теневой щеке." },
    lights: new Array(
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "софтбокс 60×90", gel: null, angle_deg: -45, distance_m: 1.7, height_m: 2.2, ev_offset: 0.0, color_hex: "#fff8ee" },
      { id: 2, role: "Отражатель", type: "Отражатель", modifier: "белый", gel: null, angle_deg: 60, distance_m: 1.2, height_m: 1.5, ev_offset: -2.0, color_hex: "#ffffff" }
    )
  },
  loop: {
    name: "Петля (Loop)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, серый", model_to_bg_m: 2.5, model_pose: "стоя", face_height_m: 1.6 },
    camera: { focal_mm: 85, distance_m: 2.1, height_m: 1.55, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "Мягкая тень от носа вниз и вбок." },
    lights: new Array(
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "октобокс 120", gel: null, angle_deg: -30, distance_m: 1.8, height_m: 2.1, ev_offset: 0.0, color_hex: "#fff8ee" },
      { id: 2, role: "Заполняющий", type: "Импульсный свет", modifier: "софтбокс 80×80", gel: null, angle_deg: 30, distance_m: 2.4, height_m: 1.6, ev_offset: -2.0, color_hex: "#fff8ee" }
    )
  },
  butterfly: {
    name: "Бабочка (Paramount)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, светло-серый", model_to_bg_m: 2.5, model_pose: "стоя", face_height_m: 1.6 },
    camera: { focal_mm: 85, distance_m: 2.0, height_m: 1.6, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "Симметричная тень под носом." },
    lights: new Array(
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "портретная тарелка", gel: null, angle_deg: 0, distance_m: 1.5, height_m: 2.3, ev_offset: 0.0, color_hex: "#fff8ee" },
      { id: 2, role: "Отражатель", type: "Отражатель", modifier: "белый", gel: null, angle_deg: 0, distance_m: 1.0, height_m: 0.9, ev_offset: -1.67, color_hex: "#ffffff" }
    )
  },
  clamshell: {
    name: "Ракушка (Clamshell)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, белый", model_to_bg_m: 2.4, model_pose: "сидя", face_height_m: 1.35 },
    camera: { focal_mm: 105, distance_m: 1.8, height_m: 1.35, key_aperture: 11.0, aperture_range: "f/11", shutter: "1/160 с", notes: "Бьюти-схема сверху и снизу." },
    lights: new Array(
      { id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "портретная тарелка", gel: null, angle_deg: 0, distance_m: 1.4, height_m: 2.0, ev_offset: 0.0, color_hex: "#fff8ee" },
      { id: 2, role: "Заполняющий", type: "Импульсный свет", modifier: "стрипбокс 30×90", gel: null, angle_deg: 0, distance_m: 1.3, height_m: 0.75, ev_offset: -1.33, color_hex: "#fff8ee" }
    )
  },
  split: {
    name: "Раздельный свет (Split)",
    studio: { scene_type: "Студия", width_m: 8, length_m: 6, bg_type: "Бумажный фон, чёрный", model_to_bg_m: 3.0, model_pose: "стоя", face_height_m: 1.6 },
    camera: { focal_mm: 85, distance_m: 2.2, height_m: 1.6, key_aperture: 8.0, aperture_range: "f/8", shutter: "1/160 с", notes: "Разделение лица пополам." },
    lights: new Array({ id: 1, role: "Рисующий", type: "Импульсный свет", modifier: "стрипбокс 30×120", gel: null, angle_deg: -90, distance_m: 1.5, height_m: 1.7, ev_offset: 0.0, color_hex: "#fff8ee" })
  },
  window: {
    name: "Свет из окна (Естественный)",
    studio: { scene_type: "Интерьер / Окно", width_m: 6, length_m: 5, bg_type: "Интерьер в тени", model_to_bg_m: 2.5, model_pose: "сидя", face_height_m: 1.4 },
    camera: { focal_mm: 50, distance_m: 1.9, height_m: 1.4, key_aperture: 2.8, aperture_range: "f/2.8", shutter: "1/250 с", notes: "Свет от окна с отражателем." },
    lights: new Array(
      { id: 1, role: "Рисующий", type: "Окно (естественный свет)", modifier: "окно с тюлем", gel: null, angle_deg: -65, distance_m: 1.5, height_m: 1.7, ev_offset: 0.0, color_hex: "#e0f2fe" },
      { id: 2, role: "Отражатель", type: "Отражатель", modifier: "серебряный", gel: null, angle_deg: 65, distance_m: 1.2, height_m: 1.4, ev_offset: -1.67, color_hex: "#ffffff" }
    )
  }
};
const LIGHT_TYPES = new Array(
  "Импульсный свет", "Постоянный свет", "Френель (линза)", "Прожектор с гобо",
  "HMI — «солнце»", "LED-панель", "Большая LED-матрица", "Световой меч",
  "Кольцевой свет", "Кольцевая вспышка", "Накамерная вспышка",
  "Окно (естественный свет)", "Солнце", "Отражатель", "Флаг (чёрный)",
  "V-флет", "Рассеиватель (скрим)", "Лампа в кадре", "Свеча / гирлянда"
);

const MODIFIERS_LIST = new Array(
  "без насадки", "Стандартный рефлектор", "Голая лампа",
  "Софтбокс 40×60", "Софтбокс 60×90", "Софтбокс 80×80", "Софтбокс 100×150",
  "Стрипбокс 30×90", "Стрипбокс 30×120", "Стрипбокс 40×180",
  "Октобокс 90", "Октобокс 120", "Октобокс 150", "Октобокс 180",
  "Глубокий параболический 90", "Глубокий параболический 120", "Параболический 150", "Параболический 210",
  "Портретная тарелка", "Портретная тарелка с чулком",
  "Зонт белый на отражение", "Зонт серебряный на отражение", "Зонт на просвет",
  "Фонарь (шар)", "Рефлектор с сотами", "Тубус", "Линза Френеля", "Оптическая насадка (гобо)",
  "белый", "серебро", "золото", "чёрный",
  "Окно с переплётом", "Жалюзи", "Широкие ставни", "Арочное окно", "Круглое окно-роза",
  "Решётка-ромбы", "Листва", "Блики воды", "Пятна света", "Точки"
);
const GEL_PRESETS = new Array(
  { label: "Без фильтра", val: null, hex: "#fff8ee" },
  { label: "Гель CTO — ближайший цвет: тёплый янтарный", val: "CTO", hex: "#fb923c" },
  { label: "Гель ½ CTO — ближайший цвет: персиковый", val: "1/2 CTO", hex: "#fdba74" },
  { label: "Гель ¼ CTO — ближайший цвет: тёплый кремовый", val: "1/4 CTO", hex: "#fed7aa" },
  { label: "Гель CTB — ближайший цвет: холодный голубой", val: "CTB", hex: "#60a5fa" },
  { label: "Гель ½ CTB — ближайший цвет: светло-голубой", val: "1/2 CTB", hex: "#93c5fd" },
  { label: "Plus Green (зелёный)", val: "Plus Green", hex: "#4ade80" },
  { label: "Minus Green (маджента)", val: "Minus Green", hex: "#f472b6" },
  { label: "Синий насыщенный", val: "синий", hex: "#2563eb" },
  { label: "Оранжевый / Янтарный", val: "оранжевый", hex: "#f97316" },
  { label: "Красный", val: "красный", hex: "#ef4444" },
  { label: "Жёлтый", val: "желтый", hex: "#eab308" }
);

function cloneData(obj) { return JSON.parse(JSON.stringify(obj)); }

var PROP_SPECS = {
  bg_wall:  { label: "Фон", w: 2.6, d: 0.14, h: 2.7, col: "#9ca3af", sit: false, lie: false, rug: false },
  chair:    { label: "Стул", w: 0.48, d: 0.46, h: 0.85, col: "#a16207", sit: true, lie: false, rug: false },
  table:    { label: "Стол", w: 1.20, d: 0.80, h: 0.75, col: "#92400e", sit: false, lie: false, rug: false },
  cube:     { label: "Куб / подиум", w: 0.50, d: 0.50, h: 0.50, col: "#e4e4e7", sit: true, lie: false, rug: false },
  sofa:     { label: "Диван", w: 2.00, d: 0.90, h: 0.85, col: "#475569", sit: true, lie: true, rug: false },
  armchair: { label: "Кресло", w: 0.85, d: 0.85, h: 0.85, col: "#64748b", sit: true, lie: false, rug: false },
  bed:      { label: "Кровать", w: 2.05, d: 1.64, h: 0.55, col: "#cbd5e1", sit: true, lie: true, rug: false },
  rug:      { label: "Ковёр", w: 2.40, d: 1.60, h: 0.01, col: "#d6d3d1", sit: false, lie: false, rug: true },
  plant:    { label: "Растение в кадке", w: 0.52, d: 0.52, h: 1.45, col: "#15803d", sit: false, lie: false, rug: false }
};


function openStudioEditorModal(node, jsonWidget) {
  let state;
  try {
    const raw = (jsonWidget?.value || "").trim() || node._lastUpstreamJson || "";
    state = raw ? JSON.parse(raw) : cloneData(DEFAULT_DATA);
  } catch (e) { state = cloneData(DEFAULT_DATA); }
  if (!state.lights) state.lights = new Array();
  if (!state.studio) state.studio = cloneData(DEFAULT_DATA.studio);
  if (!state.camera) state.camera = cloneData(DEFAULT_DATA.camera); if (state.camera.x_m == null) state.camera.x_m = 0; if (state.camera.y_m == null) state.camera.y_m = Number(state.camera.distance_m || 2.0);

  let selectedTarget = state.lights.length > 0 ? { kind: "light", idx: 0 } : { kind: "camera" };
  let dragTarget = null, scale = 85;
  const overlay = document.createElement("div");
  overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:10000;display:flex;align-items:center;justify-content:center;font-family:sans-serif;";
  const modal = document.createElement("div");
  modal.style.cssText = "width:1120px;max-width:96vw;height:740px;max-height:94vh;background:#18181b;color:#f4f4f5;border:1px solid #3f3f46;border-radius:10px;display:flex;flex-direction:column;overflow:hidden;";
      const pCvs2 = modal.querySelectorAll("canvas").item(1); if (pCvs2 && pCvs2.parentElement) pCvs2.parentElement.style.width = "320px";
      if (pCvs2) { pCvs2.width = 240; pCvs2.height = 240; }
      if (pCvs2) { pCvs2.style.width = "240px"; pCvs2.style.height = "240px"; }

  const header = document.createElement("div");
  header.style.cssText = "padding:12px 18px;background:#09090b;border-bottom:1px solid #27272a;display:flex;justify-content:space-between;align-items:center;";
  header.innerHTML = "<div style='font-weight:700;font-size:15px;'>Интерактивный редактор схемы освещения</div>";

  const topBtns = document.createElement("div"); topBtns.style.cssText = "display:flex;gap:8px;";
  const mkTopBtn = (txt, bg, col = "#fff") => { const b = document.createElement("button"); b.textContent = txt; b.style.cssText = `background:${bg};color:${col};border:none;padding:6px 12px;border-radius:5px;cursor:pointer;font-weight:600;`; return b; };
  const btnFs = mkTopBtn("⛶ Во весь экран", "#3f3f46", "#f4f4f5");
  let isFs = false;
  btnFs.onclick = () => {
    isFs = !isFs;
    if (isFs) {
      modal.style.cssText = "width:100vw;max-width:100vw;height:100vh;max-height:100vh;background:#18181b;color:#f4f4f5;border:none;border-radius:0;display:flex;flex-direction:column;overflow:hidden;";
      const pCvs = modal.querySelectorAll("canvas").item(1); if (pCvs && pCvs.parentElement) pCvs.parentElement.style.width = "380px";
      if (pCvs) { pCvs.width = 340; pCvs.height = 340; }
      if (pCvs) { pCvs.style.width = "340px"; pCvs.style.height = "340px"; }
      btnFs.textContent = "🗗 Свернуть";
    } else {
      modal.style.cssText = "width:1120px;max-width:96vw;height:740px;max-height:94vh;background:#18181b;color:#f4f4f5;border:1px solid #3f3f46;border-radius:10px;display:flex;flex-direction:column;overflow:hidden;";
      const pCvs2 = modal.querySelectorAll("canvas").item(1); if (pCvs2 && pCvs2.parentElement) pCvs2.parentElement.style.width = "320px";
      if (pCvs2) { pCvs2.width = 240; pCvs2.height = 240; }
      if (pCvs2) { pCvs2.style.width = "240px"; pCvs2.style.height = "240px"; }
      btnFs.textContent = "⛶ Во весь экран";
    }
    requestAnimationFrame(() => {
      const r = canvas.getBoundingClientRect();
      if (r.width > 100 && r.height > 100) {
        canvas.width = Math.round(r.width);
        canvas.height = Math.round(r.height);
        drawEditorCanvas();
      }
    });
  };
  const btnPng = mkTopBtn("Скачать PNG", "#10b981"), btnJson = mkTopBtn("Сохранить JSON", "#3f3f46"), btnSave = mkTopBtn("Применить и закрыть", "#2563eb"), btnCancel = mkTopBtn("Отмена", "#27272a", "#e4e4e7");
  topBtns.append(btnFs, btnPng, btnJson, btnSave, btnCancel); header.appendChild(topBtns);

  const body = document.createElement("div"); body.style.cssText = "flex:1;display:grid;grid-template-columns:1fr 330px;overflow:hidden;";
  const leftCol = document.createElement("div"); leftCol.style.cssText = "display:flex;flex-direction:column;background:#fafafa;position:relative;overflow:hidden;";
  const toolbar = document.createElement("div"); toolbar.style.cssText = "padding:8px 12px;background:#f4f4f5;border-bottom:1px solid #e4e7eb;display:flex;gap:6px;flex-wrap:wrap;align-items:center;";
  const mkToolBtn = (txt, bg = "#fff", col = "#111827") => { const b = document.createElement("button"); b.textContent = txt; b.style.cssText = `background:${bg};color:${col};border:1px solid #d1d5db;padding:4px 10px;border-radius:4px;font-size:12px;font-weight:600;cursor:pointer;`; return b; };
  const bAddLight = mkToolBtn("+ Прибор", "#111827", "#fff"), bAddRef = mkToolBtn("+ Отражатель"), bAddFlag = mkToolBtn("+ Флаг", "#18181b", "#fff"), bAddWin = mkToolBtn("+ Окно"), bAddSun = mkToolBtn("+ Солнце"), bDel = mkToolBtn("Удалить", "#fee2e2", "#991b1b");

  const sep = document.createElement("span"); sep.style.cssText = "width:1px;height:20px;background:#d1d5db;margin:0 4px;";
  const selPreset = document.createElement("select"); selPreset.style.cssText = "background:#fff;color:#111827;border:1px solid #d1d5db;padding:4px 8px;border-radius:4px;font-size:12px;";
  Object.entries(SCHEME_PRESETS).forEach(([k, v]) => { const o = document.createElement("option"); o.value = k; o.textContent = v.name; selPreset.appendChild(o); });
  const bLoadPreset = mkToolBtn("Загрузить схему", "#2563eb", "#fff");
    const bEditModel = mkToolBtn("Модель / Фон");
  const bEditAtmo = mkToolBtn("Дым и ветер", "#e0f2fe", "#0369a1");
  bEditAtmo.onclick = () => { selectedTarget = { kind: "atmo" }; drawEditorCanvas(); renderInspector(); };
  bEditModel.onclick = () => { selectedTarget = { kind: "bg" }; drawEditorCanvas(); renderInspector(); };
    const selPropType = document.createElement("select");
  selPropType.style.cssText = "background:#fff;color:#111827;border:1px solid #d1d5db;padding:4px 6px;border-radius:4px;font-size:12px;";
  Object.entries(PROP_SPECS).forEach(([k, v]) => { const o = document.createElement("option"); o.value = k; o.textContent = v.label; selPropType.appendChild(o); });
  const bAddProp = mkToolBtn("+ Предмет", "#0f766e", "#fff");
  bAddProp.onclick = () => {
    state.studio.props = state.studio.props || new Array();
    const k = selPropType.value, sp = PROP_SPECS[k];
    state.studio.props.push({ kind: k, x: k === "bg_wall" ? 0 : 0.7, y: k === "bg_wall" ? -2.2 : 0.4, rot_deg: 0, w: sp.w, d: sp.d, h: sp.h, color: sp.col });
    selectedTarget = { kind: "prop", idx: state.studio.props.length - 1 };
    drawEditorCanvas(); renderInspector();
  };
  toolbar.append(bAddLight, bAddRef, bAddFlag, bAddWin, bAddSun, selPropType, bAddProp, bEditModel, bEditAtmo, bDel, sep, selPreset, bLoadPreset);

  const canvas = document.createElement("canvas"); canvas.width = 780; canvas.height = 620; canvas.style.cssText = "width:100%;height:100%;cursor:grab;display:block;";
  leftCol.append(toolbar, canvas);

  const rightCol = document.createElement("div"); rightCol.style.cssText = "background:#18181b;border-left:1px solid #27272a;padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;";
  const prevBox = document.createElement("div"); prevBox.style.cssText = "display:flex;align-items:center;gap:12px;background:#09090b;padding:8px;border-radius:6px;border:1px solid #27272a;";
  var prevCvs = document.createElement("canvas"); prevCvs.width = 110; prevCvs.height = 110; prevCvs.style.cssText = "border-radius:4px;border:1px solid #3f3f46;";
  const prevInfo = document.createElement("div"); prevInfo.style.cssText = "font-size:11.5px;color:#a1a1aa;line-height:1.4;";
  prevInfo.innerHTML = "<b style='color:#fff'>Живое 3D-превью</b><br>Тяните прибор для позиции, жёлтую точку — для поворота.";
  prevBox.append(prevCvs, prevInfo);

  const inspector = document.createElement("div"); inspector.style.cssText = "display:flex;flex-direction:column;gap:8px;font-size:12px;";
  rightCol.append(prevBox, inspector); body.append(leftCol, rightCol); modal.append(header, body); overlay.appendChild(modal); document.body.appendChild(overlay);
  function toMeters(px, py) { return { x: (px - canvas.width / 2) / scale, y: (py - canvas.height * 0.44) / scale }; }
  function getLightAimRad(l, lx, ly, cx, my) {
    if (typeof l.aim_deg === "number") return (l.aim_deg - 90) * Math.PI / 180;
    return Math.atan2(my - ly, cx - lx);
  }
  function getRotateHandlePos(l, lx, ly, cx, my) {
    const theta = getLightAimRad(l, lx, ly, cx, my);
    return { hx: lx + Math.cos(theta) * 54, hy: ly + Math.sin(theta) * 54, theta };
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

function getBeamToModelFactor(l, opt) {
  if (opt.isNeg) return 1.0;
  const lt = (l.type || "").toLowerCase();
  if (lt.includes("солнц") || lt.includes("небо")) return 1.0;
  // Угол от прибора к модели: если прибор стоит на angle_deg, вектор к модели направлен на (angle_deg + 180)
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

function applyEditorSCurve(v, scale) {
  const x = Math.max(0, Math.min(1.5, v));
  const n = Math.min(1, x);
  // S-образная кривая (усиление контраста в средних тонах и углубление теней)
  const s = n * n * (3 - 2 * n);
  const blended = n * 0.25 + s * 0.75;
  return Math.max(0, Math.min(255, Math.round(blended * scale)));
}

  prevCvs.style.cursor = "grab";
  prevCvs.title = "Колёсико: зум | Перетаскивание: сдвиг кадра | Двойной клик: сброс";
  let pvDrag = null;
  prevCvs.onwheel = (e) => {
    e.preventDefault();
    const curZ = Number(state.studio.model_zoom || 1.0);
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    state.studio.model_zoom = Math.max(0.22, Math.min(3.5, curZ * factor));
    render3DPreview();
  };
  prevCvs.oncontextmenu = (e) => e.preventDefault();
  prevCvs.onmousedown = (e) => {
    pvDrag = { viewAz0: getCamViewAzDeg(),
      x: e.clientX, y: e.clientY,
      pan: (e.button === 2 || e.shiftKey),
      yaw0: Number(state.studio.model_yaw_deg || 0),
      pitch0: Number(state.studio.model_pitch_deg || 0),
      px0: Number(state.studio.model_pan_x || 0),
      py0: Number(state.studio.model_pan_y || 0)
    };
    prevCvs.style.cursor = "grabbing";
  };
  window.addEventListener("mousemove", (e) => {
    if (!pvDrag) return;
    const dx = e.clientX - pvDrag.x, dy = e.clientY - pvDrag.y;
    if (pvDrag.pan) {
      const z = Math.max(0.22, Number(state.studio.model_zoom || 1.0));
      state.studio.model_pan_x = pvDrag.px0 + (dx / prevCvs.width) * (1.2 / z);
      state.studio.model_pan_y = pvDrag.py0 - (dy / prevCvs.height) * (1.2 / z);
    } else {
      let wYaw = Math.round(pvDrag.yaw0 + dx * 0.7); wYaw = ((wYaw + 540) % 360) - 180; state.studio.model_yaw_deg = wYaw;
      state.studio.model_pitch_deg = Math.round(Math.max(-65, Math.min(65, pvDrag.pitch0 + dy * 0.5)));
    }
    drawEditorCanvas(); if (selectedTarget?.kind === "model" || selectedTarget?.kind === "bg") renderInspector();
  });
  window.addEventListener("mouseup", () => { if (pvDrag) { pvDrag = null; prevCvs.style.cursor = "grab"; } });
  prevCvs.ondblclick = () => {
    state.studio.model_yaw_deg = Math.round(getCamViewAzDeg()); state.studio.model_pitch_deg = 0;
    state.studio.model_zoom = 1.0; state.studio.model_pan_x = 0; state.studio.model_pan_y = 0;
    render3DPreview();
  };
  function getCamViewAzDeg() {
    const modXm = Number(state.studio.model_x_m) || 0, modYm = Number(state.studio.model_y_m) || 0;
    const camXm = Number(state.camera.x_m) || 0;
    const camYm = (state.camera.y_m != null ? Number(state.camera.y_m) : Number(state.camera.distance_m || 2.0));
    return Math.atan2(camXm - modXm, camYm - modYm) * 180 / Math.PI;
  }
function render3DPreview() {
  if (window.Studio3DMesh) {
    const w = prevCvs.width, h = prevCvs.height, fh = state.studio.face_height_m || 1.6;
    const poseL = (state.studio.model_pose || "стоя").toLowerCase();
    const effFh = poseL.includes("лёж") ? 0.35 : (poseL.includes("сид") ? 1.20 : fh);
    const hairStyle = state.studio.hair_style || "bob";
    const hLen = hairStyle === "none" ? 0.0 : (hairStyle === "short" ? 0.25 : (hairStyle === "long" ? 0.95 : 0.58));
    const hairHex = (state.studio.hair_color || "#2b1d14").replace("#", "");
    const hRgb = [(parseInt(hairHex.slice(0,2),16)||43)/255, (parseInt(hairHex.slice(2,4),16)||29)/255, (parseInt(hairHex.slice(4,6),16)||20)/255];
    const bgStr = (state.studio.bg_type || "").toLowerCase();
    const bgRgb = (bgStr.includes("бел") || bgStr.includes("циклорам")) ? [0.78,0.80,0.84] : (bgStr.includes("сер") ? [0.34,0.36,0.40] : [0.11,0.12,0.15]);

    const modXm = Number(state.studio.model_x_m) || 0, modYm = Number(state.studio.model_y_m) || 0;
    const camXm = Number(state.camera.x_m) || 0, camYm = (state.camera.y_m != null ? Number(state.camera.y_m) : Number(state.camera.distance_m || 2.0));
    const viewAz = Math.atan2(camXm - modXm, camYm - modYm);

    const activeLights = state.lights.filter(x => !x.is_off);
    const isReflItem = (it) => { const t = (it.type || "").toLowerCase(), r = (it.role || "").toLowerCase(); return t.includes("отражатель") || r.includes("отражатель") || isVFlatItem(it); };

    const directItems = activeLights.filter(l => !isReflItem(l) && !isFlagItem(l));
    const directData = directItems.map(l => {
      const rawAz = (Number(l.angle_deg) || 0) * Math.PI / 180;
      const dist2d = Math.max(0.2, Number(l.distance_m || 2.0));
      const lxM = Math.sin(rawAz) * dist2d, lyM = Math.cos(rawAz) * dist2d;
      const worldLightAz = Math.atan2(lxM - modXm, lyM - modYm);
      const az = worldLightAz - viewAz;
      const lzM = (l.height_m != null) ? Number(l.height_m) : 2.0;
      const dh = lzM - effFh; // положительный, если прибор выше лица
      const d2dMod = Math.max(0.2, Math.hypot(modXm - lxM, modYm - lyM));
      const d3dMod = Math.max(0.25, Math.hypot(d2dMod, dh));
      // Вектор направления от модели к прибору (для шейдера)
      const el = Math.atan2(dh, d2dMod);

      // 3D-единичный вектор от прибора на лицо модели M
      const mx3 = (modXm - lxM) / d3dMod, my3 = (modYm - lyM) / d3dMod, mz3 = (effFh - lzM) / d3dMod;
      // 3D-единичный вектор оси луча прибора B (tilt_deg: <0 вниз, >0 вверх)
      const toModelDeg = Math.atan2(modXm - lxM, -(modYm - lyM)) * 180 / Math.PI;
      const aimDeg = (typeof l.aim_deg === "number") ? l.aim_deg : toModelDeg; const aimRad = (aimDeg - 90) * Math.PI / 180;
      const autoTiltRad = Math.atan2(effFh - lzM, d2dMod);
      const tiltRad = (typeof l.tilt_deg === "number") ? (l.tilt_deg * Math.PI / 180) : autoTiltRad;
      const bx3 = Math.cos(aimRad) * Math.cos(tiltRad), by3 = Math.sin(aimRad) * Math.cos(tiltRad), bz3 = Math.sin(tiltRad);

      // Истинный 3D-угол между осью луча и лицом модели (учитывает и горизонтальный поворот, и вертикальный наклон!)
      const dotBM = Math.max(-1, Math.min(1, mx3 * bx3 + my3 * by3 + mz3 * bz3));
      const diffDeg = Math.acos(dotBM) * 180 / Math.PI;
      const opt = getModifierOptics(l);
      const halfCone = Math.max(8, opt.beamDeg * 0.65);
      const coneF = diffDeg <= halfCone ? Math.cos((diffDeg / halfCone) * (Math.PI * 0.45)) : Math.max(0.01, 0.12 * Math.exp(-(diffDeg - halfCone) / 22));
      const hx = (l.color_hex || "#ffffff").replace("#", "");
      const isRing = (l.type || "").toLowerCase().includes("кольц");
      const phys = computeLightPhysics(l);
      const camRefF = Number(state.camera._ref_f || state.camera.key_aperture || 5.6);
      if (state.camera._ref_f == null) state.camera._ref_f = camRefF;
      const camExpGain = Math.pow(camRefF / Math.max(1.0, Number(state.camera.key_aperture || 5.6)), 2) * (Number(state.camera.iso || 100) / 100.0);
      const basePwr = phys.relGain * camExpGain;
      return {
        src: l, lxM, lyM, dist2d, aimDeg, opt, basePwr,
        vec: {
          x: Math.sin(az) * Math.cos(el), y: Math.sin(el), z: Math.cos(az) * Math.cos(el),
          i: basePwr * coneF * getFlagTransmission(lxM, lyM, (l.height_m != null ? Number(l.height_m) : 2.0), modXm, modYm, effFh, opt.wrap),
          r: parseInt(hx.slice(0,2),16)/255 || 1, g: parseInt(hx.slice(2,4),16)/255 || 1, b: parseInt(hx.slice(4,6),16)/255 || 1,
          isNeg: opt.isNeg, wrap: opt.wrap, specPow: opt.specPow, specAmp: opt.specAmp, shape: isRing ? 2 : 1
        }
      };
    });

    // 2. Отражатель: расчёт через плоскость, нормаль и вектор отражения computeReflectorBounce (-0.5 EV)
    const reflVectors = activeLights.filter(isReflItem).map(rItem => {
      const rb = computeReflectorBounce(rItem);
      const toModX = modXm - rb.rxM, toModY = modYm - rb.ryM, toModZ = effFh - rb.rzM;
      const dReflMod = Math.max(0.25, Math.hypot(toModX, toModY, toModZ));
      const dotMod = (toModX / dReflMod) * rb.reflDirX + (toModY / dReflMod) * rb.reflDirY + (toModZ / dReflMod) * (rb.reflDirZ || 0);
      const angMod = Math.acos(Math.max(-1, Math.min(1, dotMod))) * 180 / Math.PI;
      const cHalf = rb.outConeHalf || 52; const coneK = angMod <= cHalf ? Math.cos((angMod / cHalf) * (Math.PI * 0.45)) : Math.max(0.0, 0.18 * Math.exp(-(angMod - cHalf) / 18));
      const distFalloff = Math.min(2.2, Math.pow(1.2 / dReflMod, 2));
      const outI = rb.outPower * coneK * distFalloff;
      const md = (rItem.modifier || "").toLowerCase();
      const tint = md.includes("золот") ? [1.0, 0.84, 0.56] : (md.includes("серебр") ? [1.05, 1.06, 1.08] : [0.96, 0.95, 0.93]);
      const az = Math.atan2(rb.rxM - modXm, rb.ryM - modYm) - viewAz;
      const dh = (rItem.height_m != null ? Number(rItem.height_m) : 1.3) - effFh;
      const el = Math.atan2(dh, dReflMod);
      const opt = getModifierOptics(rItem);
      return {
        x: Math.sin(az) * Math.cos(el), y: Math.sin(el), z: Math.cos(az) * Math.cos(el),
        i: outI, r: rb.r * tint[0], g: rb.g * tint[1], b: rb.b * tint[2],
        isNeg: false, wrap: opt.wrap, specPow: opt.specPow, specAmp: opt.specAmp, shape: 1
      };
    });
    const glLights = directData.map(d => d.vec).concat(reflVectors);
    const skinTone = state.studio.skin_tone || "eu";
    const skinRgb = skinTone === "af" ? [0.34, 0.21, 0.15] : (skinTone === "as" ? [0.85, 0.72, 0.56] : (skinTone === "tan" ? [0.68, 0.49, 0.37] : [0.88, 0.73, 0.64]));
    const renderOpts = {
      skinRgb,
      yawDeg: (((Number(state.studio.model_yaw_deg) || 0) - getCamViewAzDeg() + 540) % 360) - 180, pitchDeg: 0, zoom: Number(state.studio.model_zoom || 1.0) * ((Number(state.camera.focal_mm) || 50) / (Math.max(0.4, Number(state.camera.distance_m) || 2.0) * 25.0)), panX: Number(state.studio.model_pan_x || 0), panY: Number(state.studio.model_pan_y || 0),
      mode: (state.studio.model_sex === "planes" ? 2.0 : (state.studio.model_sex === "m" ? 1.0 : 0.0)),
      isMale: (state.studio.model_sex || "f") === "m",
      bgRgb, hairRgb: hRgb, hairLen: hLen, lights: glLights
    };
    if (window.Studio3DMesh) {

      if (window.Studio3DMesh.isWaiting && window.Studio3DMesh.isWaiting() && state.studio.model_file !== "none_2d") {
        return;
      }
      if (window.Studio3DMesh.hasMesh() && window.Studio3DMesh.render(prevCvs, renderOpts)) {
        const camD = state.camera.distance_m || 2.0;
        const blockedBy = activeLights.find(l => Math.abs(l.angle_deg || 0) <= 12 && (l.distance_m || 2) < (camD - 0.15) && (l.height_m || 2) < 2.1);
        prevCvs.style.boxShadow = blockedBy ? "0 0 0 2.5px #c8372d" : "none";
        return;
      }
    }
  }
  prevCvs.dataset.ctx = "2d"; const ctx = prevCvs.getContext("2d"), w = prevCvs.width, h = prevCvs.height;
  const img = ctx.createImageData(w, h), d = img.data, fh = state.studio.face_height_m || 1.6;
  const hairStyle = state.studio.hair_style || "bob";
  const atm = state.studio.atmosphere || { haze: "none", wind: "none", wind_dir: "front" };
  const windForce = atm.wind === "strong" ? 1.0 : (atm.wind === "medium" ? 0.6 : (atm.wind === "light" ? 0.3 : 0));
  const hazeAlpha = atm.haze === "heavy" ? 0.32 : (atm.haze === "medium" ? 0.18 : (atm.haze === "light" ? 0.09 : 0));
  const hairHex = (state.studio.hair_color || "#2b1d14").replace("#", "");
  const hrBase = (parseInt(hairHex.slice(0, 2), 16) || 43) / 255;
  const hgBase = (parseInt(hairHex.slice(2, 4), 16) || 29) / 255;
  const hbBase = (parseInt(hairHex.slice(4, 6), 16) || 20) / 255;

  const activeLights = state.lights.filter(function(x) { return !x.is_off; }); const vecs = activeLights.map(l => {
    const modXm = Number(state.studio.model_x_m) || 0, modYm = Number(state.studio.model_y_m) || 0;
      const camXm = Number(state.camera.x_m) || 0, camYm = (state.camera.y_m != null ? Number(state.camera.y_m) : Number(state.camera.distance_m || 2.0));
      const viewAz = Math.atan2(camXm - modXm, camYm - modYm);
      const az = ((l.angle_deg * Math.PI) / 180) - viewAz;
    const poseL = (state.studio.model_pose || "стоя").toLowerCase();
    const effFh = poseL.includes("лёж") ? 0.35 : (poseL.includes("сид") ? 1.20 : fh);
    const dh = (l.height_m != null ? Number(l.height_m) : 2.0) - effFh;
    const dist2d = Math.max(0.2, Number(l.distance_m || 2.0));
    const el = (typeof l.tilt_deg === "number") ? (l.tilt_deg * Math.PI) / 180 : Math.atan2(dh, dist2d);
    const dist3dRatio = dist2d / Math.hypot(dist2d, dh);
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
      x: Math.sin(az) * Math.cos(el),
      y: Math.sin(el),
      z: Math.cos(az) * Math.cos(el),
      i: Math.pow(2, l.ev_offset || 0) * coneFactor * (dist3dRatio * dist3dRatio),
      role: l.role || "", r: parseInt(hx.slice(0, 2), 16) / 255 || 1,
      g: parseInt(hx.slice(2, 4), 16) / 255 || 1,
      b: parseInt(hx.slice(4, 6), 16) / 255 || 1,
      opt
    };
  });

  const cx = w / 2, cy = h * 0.43, rx = w * 0.27, ry = h * 0.32;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const idx = (py * w + px) * 4;
      const nx = (px - cx) / rx, ny = -(py - cy) / ry;
      const d2 = nx * nx + ny * ny;

      const snx = (px - cx) / (w * 0.45), sny = -(py - (h * 0.93)) / (h * 0.22);
      const sd2 = snx * snx + sny * sny;

      let inHair = false, hnx = 0, hny = 0, hnz = 0;
      if (hairStyle !== "none") {
        const topRx = rx * (hairStyle === "short" ? 1.12 : 1.24);
        const topRy = ry * (hairStyle === "short" ? 1.15 : 1.26);
        const hTopX = (px - cx) / topRx, hTopY = -(py - (cy - h * 0.03)) / topRy;
        const dTop = hTopX * hTopX + hTopY * hTopY;

        const isBackHair = (d2 > 1.0 && dTop <= 1.0 && ny > -0.25);
        const isBangs = (d2 <= 1.0 && ny > 0.48 + 0.08 * Math.sin(nx * 9.0));
        let isSideLocks = false;

        if ((hairStyle === "bob" || hairStyle === "long") && d2 > 0.96) {
          const maxDrop = hairStyle === "long" ? h * 0.95 : cy + ry * 1.18;
          const wAim = ((atm.wind_obj && typeof atm.wind_obj.aim_deg === "number") ? atm.wind_obj.aim_deg : 0) * Math.PI / 180; const windShiftX = windForce * Math.sin(wAim) * 14; const windSpread = windForce * (6 + Math.abs(Math.cos(wAim)) * 5); const halfSpan = rx * (hairStyle === "long" ? 1.28 : 1.22) + windSpread;
          const innerSpan = rx * 0.86;
          if (py >= cy - ry * 0.1 && py <= maxDrop && Math.abs(px - cx - windShiftX) <= halfSpan && Math.abs(px - cx) >= innerSpan) {
            isSideLocks = true;
          }
        }

        if (isBackHair || isBangs || isSideLocks) {
          inHair = true;
          hnx = Math.max(-1, Math.min(1, (px - cx) / (rx * 1.25)));
          hny = Math.max(-1, Math.min(1, -(py - cy) / (ry * 1.3)));
          hnz = Math.sqrt(Math.max(0.05, 1.0 - Math.min(0.95, hnx * hnx * 0.7 + hny * hny * 0.5)));
        }
      }

      if (inHair) {
        const strand = 0.86 + 0.14 * Math.sin((px - cx) * 0.95 + Math.sin(py * 0.12) * 2.0);
                const bgStrH = (state.studio.bg_type || "").toLowerCase();
        const bgAlbH = (bgStrH.includes("бел") || bgStrH.includes("циклорам")) ? 0.85 : (bgStrH.includes("сер") ? 0.38 : 0.15);
        const hairRimBg = bgAlbH * (1.0 / (1.0 + Math.pow((state.studio.model_to_bg_m || 2.5) * 0.55, 2))) * Math.pow(Math.max(0, 1.0 - hnz), 1.5) * 0.42;
        let r = hrBase * 0.16 + hairRimBg, g = hgBase * 0.16 + hairRimBg, b = hbBase * 0.16 + hairRimBg;
        vecs.forEach(v => {
          if (v.opt.isNeg) return;
          const rawDot = hnx * v.x + hny * v.y + hnz * v.z;
          const diff = Math.max(0, (rawDot + v.opt.wrap * 0.6) / (1 + v.opt.wrap * 0.6));
          const sinTH = Math.min(1, Math.abs(hny + v.y) * 0.5);
          const spec = Math.pow(Math.max(0, Math.sqrt(1 - sinTH * sinTH)), Math.max(6, v.opt.specPow * 0.6)) * (v.opt.specAmp * 1.4);
          const rim = (v.z < 0.1 && (Math.abs(hnx) > 0.65 || hny > 0.65)) ? Math.pow(Math.max(0, -v.z + 0.4), 1.5) * 0.55 : 0;
          const total = (diff * 0.78 + spec + rim) * v.i * strand;
          r += total * (hrBase * 0.85 + 0.15) * v.r;
          g += total * (hgBase * 0.85 + 0.15) * v.g;
          b += total * (hbBase * 0.85 + 0.15) * v.b;
        });
        d[idx] = applyEditorSCurve(r, 236); d[idx + 1] = applyEditorSCurve(g, 230); d[idx + 2] = applyEditorSCurve(b, 224);
        d[idx + 3] = 255;
      } else if (d2 <= 1.0 || sd2 <= 1.0) {
        const useHead = d2 <= 1.0;
        const cnx = useHead ? nx : snx, cny = useHead ? ny : sny;
        const nz = Math.sqrt(Math.max(0, 1.0 - (useHead ? d2 : sd2)));
                // Оценка отражённого света от светлого фона и взаимного отражения от модели
        const bgStr = (state.studio.bg_type || "").toLowerCase();
        const bgAlbedo = (bgStr.includes("бел") || bgStr.includes("циклорам")) ? 0.85 : (bgStr.includes("светл") ? 0.62 : (bgStr.includes("сер") ? 0.38 : 0.14));
        const bgDistF = 1.0 / (1.0 + Math.pow((state.studio.model_to_bg_m || 2.5) * 0.55, 2));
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
          if (v.opt.isNeg) {
            const negMask = Math.max(0, rawDot);
            r -= negMask * 0.14;
            g -= negMask * 0.14;
            b -= negMask * 0.14;
            return;
          }

          // Характер светотени по размеру насадки (wrap lighting)
          let browNoseShadow = 1.0;
          if (useHead && v.y > 0.25) {
            const underNose = (ny < -0.05 && ny > -0.28 && Math.abs(nx + v.x * 0.28) < 0.16);
            const eyeSockets = (ny > 0.04 && ny < 0.22 && Math.abs(Math.abs(nx + v.x * 0.15) - 0.32) < 0.14);
            const underChin = (ny < -0.76);
            if (underNose || eyeSockets || underChin) {
              browNoseShadow = Math.max(0.18, 1.0 - (v.y - 0.25) * (1.25 - v.opt.wrap * 0.85));
            }
          }
          const diff = Math.max(0, (rawDot + v.opt.wrap) / (1.0 + v.opt.wrap)) * browNoseShadow;

          // Зеркальный блик по Блинн-Фонгу (зависит от жёсткости насадки)
          const hx = v.x, hy = v.y, hz = v.z + 1.0;
          const hLen = Math.hypot(hx, hy, hz) || 1;
          const nDotH = Math.max(0, (cnx * hx + cny * hy + nz * hz) / hLen);
          const spec = Math.pow(nDotH, v.opt.specPow) * v.opt.specAmp;

          // Проекция гобо (жалюзи или листва)
          let goboMask = 1.0;
          if (v.opt.gobo === "blinds") {
            goboMask = Math.sin((py + px * 0.35) * 0.42) > -0.15 ? 1.0 : 0.18;
          } else if (v.opt.gobo === "foliage") {
            goboMask = (Math.sin(px * 0.28) * Math.cos(py * 0.31) + Math.sin((px - py) * 0.19)) > -0.2 ? 1.0 : 0.22;
          }

          const contrib = (diff * 0.85 + spec) * v.i * goboMask;
          r += contrib * v.r;
          g += contrib * v.g;
          b += contrib * v.b;
        });

        d[idx] = applyEditorSCurve(r, 228); d[idx + 1] = applyEditorSCurve(g, 204); d[idx + 2] = applyEditorSCurve(b, 190);
        d[idx + 3] = 255;
      } else {
        d[idx] = 28; d[idx + 1] = 28; d[idx + 2] = 32; d[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  if (hazeAlpha > 0) {
    const hGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 8, w * 0.5, h * 0.5, w * 0.65);
    hGrad.addColorStop(0, "rgba(226, 232, 240, " + (hazeAlpha * 0.45) + ")");
    hGrad.addColorStop(1, "rgba(148, 163, 184, " + hazeAlpha + ")");
    ctx.fillStyle = hGrad; ctx.fillRect(0, 0, w, h);
  }
  const camD = state.camera.distance_m || 2.0;
  const blockedBy = activeLights.find(function(l) {
    return Math.abs(l.angle_deg || 0) <= 12 && (l.distance_m || 2) < (camD - 0.15) && (l.height_m || 2) < 2.1;
  });
  prevCvs.style.boxShadow = blockedBy ? "0 0 0 2.5px #c8372d" : "none";
  if (blockedBy) {
    ctx.fillStyle = "#c8372d";
    ctx.fillRect(0, 0, w, 20);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Поз. №" + blockedBy.id + " в кадре!", w / 2, 13);
  }
}
function hexToRgba(hex, alpha) {
  const h = (hex || "#f59e0b").replace("#", "");
  if (h.length !== 6) return `rgba(245, 158, 11, ${alpha})`;
  let r = parseInt(h.slice(0, 2), 16);
  let g = parseInt(h.slice(2, 4), 16);
  let b = parseInt(h.slice(4, 6), 16);
  // Усиливаем насыщенность блеклых пастельных цветов до середины спектра
  const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
  if (maxC > 220 && (maxC - minC) < 55) {
    r = Math.round(r * 0.96);
    g = Math.round(g * 0.76);
    b = Math.round(b * 0.35);
  } else if ((maxC - minC) > 0 && (maxC - minC) < 140) {
    const mid = (maxC + minC) * 0.5;
    r = Math.max(0, Math.min(255, Math.round(mid + (r - mid) * 1.45)));
    g = Math.max(0, Math.min(255, Math.round(mid + (g - mid) * 1.45)));
    b = Math.max(0, Math.min(255, Math.round(mid + (b - mid) * 1.45)));
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

  function parseShutterSec(shStr) {
    const s = String(shStr || "1/160").replace(",", ".").trim();
    const m = s.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
    if (m) return Math.max(1e-5, Number(m[1]) / Math.max(1, Number(m[2])));
    const v = parseFloat(s);
    return (!isNaN(v) && v > 0) ? v : (1 / 160);
  }

  function formatFlashFraction(ratio) {
    if (ratio >= 0.95) return "1/1 (100%)";
    if (ratio <= 0.012) return "1/64 (мин)";
    const stopsDown = -Math.log2(Math.max(1e-4, ratio));
    const whole = Math.floor(stopsDown);
    const tenths = Math.round((stopsDown - whole) * 10);
    const denom = Math.pow(2, whole);
    return tenths > 0 ? `1/${denom} −0.${tenths}` : `1/${denom}`;
  }

  // Абсолютный фотометрический расчёт от физических органов управления (диммер 0..100% для LED, стопы 5..10 для вспышек)
  function computeLightPhysics(l) {
    const modXm = Number(state.studio.model_x_m) || 0, modYm = Number(state.studio.model_y_m) || 0;
    const poseL = (state.studio.model_pose || "стоя").toLowerCase();
    const effFh = poseL.includes("лёж") ? 0.35 : (poseL.includes("сид") ? 1.20 : (state.studio.face_height_m || 1.6));
    const rad = (Number(l.angle_deg) || 0) * Math.PI / 180;
    const dPlan = Math.max(0.2, Number(l.distance_m || 2.0));
    const lx = Math.sin(rad) * dPlan, ly = Math.cos(rad) * dPlan;
    const lz = (l.height_m != null) ? Number(l.height_m) : 2.0;

    const d2dModel = Math.max(0.25, Math.hypot(lx - modXm, ly - modYm));
    const d3dModel = Math.max(0.30, Math.hypot(d2dModel, lz - effFh));
    if (l._ref_d3d == null) l._ref_d3d = d3dModel;

    const iso = Math.max(25, Number(state.camera.iso || 100));
    const fNum = Math.max(1.0, Number(state.camera.key_aperture || 5.6));
    const tSec = parseShutterSec(state.camera.shutter);
    const hKey = (250.0 * fNum * fNum) / iso;
    const eKeyLux = hKey / tSec;

    const md = (l.modifier || "").toLowerCase();
    const modEff = md.includes("сот") ? 0.34 : (md.includes("октобокс") ? 0.48 : (md.includes("софтбокс") || md.includes("стрип") ? 0.56 : (md.includes("зонт") ? 0.52 : (md.includes("тарелк") ? 0.72 : (md.includes("тубус") ? 0.82 : 0.95)))));
    const lt = (l.type || "").toLowerCase();
    const isFlash = lt.includes("импульс") || lt.includes("вспыш");
    const isNatural = lt.includes("солнц") || lt.includes("окно") || lt.includes("небо");

    if (isFlash) {
      const maxWs = Number(l.nominal_power) || 500;
      if (l.flash_stop == null) {
        const initH = hKey * Math.pow(2, Number(l.ev_offset || 0));
        const initWs = Math.max(15, Math.min(maxWs, (initH * d3dModel * d3dModel) / (40.0 * modEff)));
        l.flash_stop = Math.max(5.0, Math.min(10.0, Math.round((10.0 + Math.log2(initWs / maxWs)) * 2) / 2));
      }
      const stopVal = Math.max(5.0, Math.min(10.0, Number(l.flash_stop)));
      const pwrRatio = Math.pow(2, stopVal - 10.0);
      const actWs = maxWs * pwrRatio;
      const bAimRf = (((typeof l.aim_deg === "number") ? l.aim_deg : (Math.atan2(modXm - lx, -(modYm - ly)) * 180 / Math.PI)) - 90) * Math.PI / 180;
      const bTiltRf = (typeof l.tilt_deg === "number") ? (l.tilt_deg * Math.PI / 180) : Math.atan2(effFh - lz, d2dModel);
      const dotLf = Math.max(-1, Math.min(1, ((modXm - lx)/d3dModel)*Math.cos(bAimRf)*Math.cos(bTiltRf) + ((modYm - ly)/d3dModel)*Math.sin(bAimRf)*Math.cos(bTiltRf) + ((effFh - lz)/d3dModel)*Math.sin(bTiltRf)));
      const ang3df = Math.acos(dotLf) * 180 / Math.PI;
      const hCf = Math.max(8, getModifierOptics(l).beamDeg * 0.65);
      const beamAttnf = ang3df <= hCf ? Math.cos((ang3df / hCf) * (Math.PI * 0.45)) : Math.max(0.01, 0.12 * Math.exp(-(ang3df - hCf) / 22));
      const hVal = ((actWs * 40.0 * modEff) / (d3dModel * d3dModel)) * beamAttnf;
      const luxVal = hVal / tSec;
      const fStopAtModel = Math.sqrt(Math.max(0.01, (hVal * iso) / 250.0));
      const relGain = hVal / Math.max(1e-4, hKey);
      const frac = formatFlashFraction(pwrRatio);
      return {
        mode: "flash", d3d: d3dModel, relGain, lux: Math.round(luxVal), fStop: fStopAtModel,
        ws: Math.round(actWs), maxWs, stopVal, frac,
        summary: `Стоп ${stopVal.toFixed(1)} (${Math.round(actWs)} Дж · ${frac}) · f/${fStopAtModel.toFixed(1)}`
      };
    } else if (isNatural) {
      const invSqGain = Math.pow(l._ref_d3d / d3dModel, 2);
      const relGain = Math.pow(2, Number(l.ev_offset || 0)) * invSqGain;
      const luxVal = eKeyLux * relGain;
      const fStopAtModel = Math.sqrt(Math.max(0.01, (luxVal * tSec * iso) / 250.0));
      return {
        mode: "natural", d3d: d3dModel, relGain, lux: Math.round(luxVal), fStop: fStopAtModel,
        summary: `${Math.round(luxVal)} лк · f/${fStopAtModel.toFixed(1)}`
      };
    } else {
      const maxW = Number(l.nominal_power) || 300;
      if (l.dimmer_pct == null) {
        const initLux = eKeyLux * Math.pow(2, Number(l.ev_offset || 0));
        const initW = (initLux * d3dModel * d3dModel) / (85.0 * modEff);
        l.dimmer_pct = Math.max(10, Math.min(100, Math.round((initW / maxW) * 10) * 10));
      }
      const pct = Math.max(0, Math.min(100, Math.round(Number(l.dimmer_pct) / 10) * 10));
      const actW = maxW * (pct / 100.0);
      const bAimR = (((typeof l.aim_deg === "number") ? l.aim_deg : (Math.atan2(modXm - lx, -(modYm - ly)) * 180 / Math.PI)) - 90) * Math.PI / 180;
      const bTiltR = (typeof l.tilt_deg === "number") ? (l.tilt_deg * Math.PI / 180) : Math.atan2(effFh - lz, d2dModel);
      const dotL = Math.max(-1, Math.min(1, ((modXm - lx)/d3dModel)*Math.cos(bAimR)*Math.cos(bTiltR) + ((modYm - ly)/d3dModel)*Math.sin(bAimR)*Math.cos(bTiltR) + ((effFh - lz)/d3dModel)*Math.sin(bTiltR)));
      const ang3d = Math.acos(dotL) * 180 / Math.PI;
      const hC = Math.max(8, getModifierOptics(l).beamDeg * 0.65);
      const beamAttn = ang3d <= hC ? Math.cos((ang3d / hC) * (Math.PI * 0.45)) : Math.max(0.01, 0.12 * Math.exp(-(ang3d - hC) / 22));
      const luxVal = ((actW * 85.0 * modEff) / (d3dModel * d3dModel)) * beamAttn;
      const fStopAtModel = Math.sqrt(Math.max(0.01, (luxVal * tSec * iso) / 250.0));
      const relGain = luxVal / Math.max(1e-4, eKeyLux);
      return {
        mode: "led", d3d: d3dModel, relGain, lux: Math.round(luxVal), fStop: fStopAtModel,
        watts: Math.round(actW), maxW, pct,
        summary: `${pct}% (${Math.round(actW)} Вт) · ${Math.round(luxVal)} лк · f/${fStopAtModel.toFixed(1)}`
      };
    }
  }
  function isVFlatItem(it) {
    const t = (it.type || "").toLowerCase(), r = (it.role || "").toLowerCase(), m = (it.modifier || "").toLowerCase();
    return t.includes("v-flat") || t.includes("v-флет") || m.includes("v-flat") || m.includes("v-флет") || r.includes("v-флет");
  }
  function isReflItem(it) {
    const t = (it.type || "").toLowerCase(), r = (it.role || "").toLowerCase();
    return t.includes("отражатель") || r.includes("отражатель") || isVFlatItem(it);
  }
  function isFlagItem(it) {
    const t = (it.type || "").toLowerCase(), r = (it.role || "").toLowerCase(), m = (it.modifier || "").toLowerCase();
    return t.includes("флаг") || r.includes("флаг") || m.includes("флаг");
  }

  // Возвращает коэффициент пропускания света (1.0 = свет проходит свободно, 0.04 = отрезан флагом 1.0x2.0 м)
  function getFlagTransmission(sx, sy, sz, tx, ty, tz, srcWrap) {
    let trans = 1.0;
    const dx = tx - sx, dy = ty - sy, dz = tz - sz;
    const segLen2 = dx * dx + dy * dy;
    if (segLen2 < 1e-5) return 1.0;

    (state.lights || []).forEach(fl => {
      if (fl.is_off || !isFlagItem(fl)) return;
      const fAz = (Number(fl.angle_deg) || 0) * Math.PI / 180;
      const fDist = Math.max(0.2, Number(fl.distance_m || 1.2));
      const fx = Math.sin(fAz) * fDist, fy = Math.cos(fAz) * fDist;
      const fAim = (typeof fl.aim_deg === "number") ? fl.aim_deg : 0;
      const nRad = (fAim - 90) * Math.PI / 180;
      // Вектор вдоль полотна флага (ширина 1.0 м => полуширина 0.5 м)
      const txDir = -Math.sin(nRad), tyDir = Math.cos(nRad);
      const halfW = (Number(fl.width_m) || 1.0) * 0.5;
      const panelH = Number(fl.panel_h_m) || 2.0;
      const zBottom = Math.max(0.0, (Number(fl.height_m) || 1.8) - panelH * 0.5);
      const zTop = zBottom + panelH;

      // Пересечение 2D-отрезка (sx,sy)->(tx,ty) с отрезком полотна флага (fx±txDir*halfW, fy±tyDir*halfW)
      const rx = txDir * halfW, ry = tyDir * halfW;
      const denom = dx * (2 * ry) - dy * (2 * rx);
      if (Math.abs(denom) < 1e-6) return;
      const qpx = (fx - rx) - sx, qpy = (fy - ry) - sy;
      const tRay = (qpx * (2 * ry) - qpy * (2 * rx)) / denom;
      const uSeg = (qpx * dy - qpy * dx) / denom; // от 0 до 1 по ширине флага

      if (tRay > 0.03 && tRay < 0.98) {
        // Проверка по вертикали (высота полотна 2.0 м)
        const zHit = sz + dz * tRay;
        if (zHit < zBottom - 0.15 || zHit > zTop + 0.15) return;
        const vFade = (zHit < zBottom) ? (1 - (zBottom - zHit)/0.15) : (zHit > zTop ? (1 - (zHit - zTop)/0.15) : 1.0);

        // Мягкость края тени зависит от размера насадки источника (srcWrap)
        const penumbra = 0.08 + (srcWrap || 0.25) * 0.45;
        let hMask = 0.0;
        if (uSeg >= 0 && uSeg <= 1) hMask = 1.0;
        else if (uSeg < 0 && uSeg > -penumbra) hMask = 1.0 - (-uSeg / penumbra);
        else if (uSeg > 1 && uSeg < 1 + penumbra) hMask = 1.0 - ((uSeg - 1) / penumbra);

        const block = Math.max(0, Math.min(1, hMask * vFade));
        trans *= (1.0 - block * 0.96);
      }
    });
    // Проверка перекрытия 3D-луча предметами интерьера (state.studio.props) с учётом их высоты h и поворота rot_deg
    (state.studio.props || new Array()).forEach(pr => {
      if (pr.kind === "rug") return;
      const b = getPropBox(pr);
      const pH = Number(b.h) || 0.8;
      if (pH <= 0.05) return;
      // Предмет стоит от пола (z=0) до z=pH; проверяем пересечение 3D-луча (sx,sy,sz)->(tx,ty,tz) с его OBB
      const cosR = b.ux[0], sinR = b.ux[1];
      const toLocal = (wx, wy) => {
        const rx = wx - b.x, ry = wy - b.y;
        return [rx * cosR + ry * sinR, -rx * sinR + ry * cosR];
      };
      const p0 = toLocal(sx, sy), p1 = toLocal(tx, ty);
      const ldx = p1[0] - p0[0], ldy = p1[1] - p0[1];
      let t0 = 0.02, t1 = 0.98;
      const clipAxis = (o, d, hSize) => {
        if (Math.abs(d) < 1e-6) return Math.abs(o) <= hSize;
        let a = (-hSize - o) / d, c = (hSize - o) / d;
        if (a > c) { const tmp = a; a = c; c = tmp; }
        t0 = Math.max(t0, a); t1 = Math.min(t1, c);
        return t0 <= t1;
      };
      if (clipAxis(p0[0], ldx, b.hw) && clipAxis(p0[1], ldy, b.hd)) {
        const tMid = (t0 + t1) * 0.5;
        const zAtHit = sz + dz * tMid;
        if (zAtHit <= pH + 0.12) {
          const vFade = zAtHit <= pH ? 1.0 : Math.max(0, 1.0 - (zAtHit - pH) / 0.12);
          const maxAtten = (pr.kind === "bg_wall") ? 0.94 : (1.0 - Math.pow(2, -0.25)); trans *= (1.0 - maxAtten * vFade);
        }
      }
    });

    return Math.max(0.04, trans);
  }

  // 3D-физический расчёт отражателя (плоскость 1.0 м с горизонтальным aim_deg и вертикальным наклоном tilt_deg)
  function computeReflectorBounce(rItem) {
    const modXm = Number(state.studio.model_x_m) || 0, modYm = Number(state.studio.model_y_m) || 0;
    const poseL = (state.studio.model_pose || "стоя").toLowerCase();
    const effFh = poseL.includes("лёж") ? 0.35 : (poseL.includes("сид") ? 1.20 : (state.studio.face_height_m || 1.6));

    const rAz = (Number(rItem.angle_deg) || 0) * Math.PI / 180;
    const rDist = Math.max(0.2, Number(rItem.distance_m || 1.2));
    const rxM = Math.sin(rAz) * rDist, ryM = Math.cos(rAz) * rDist;
    const rzM = (rItem.height_m != null) ? Number(rItem.height_m) : 1.25;

    const defAim = Math.atan2(modXm - rxM, -(modYm - ryM)) * 180 / Math.PI;
    const rAimDeg = (typeof rItem.aim_deg === "number") ? rItem.aim_deg : defAim;
    const isVF = isVFlatItem(rItem);
    if (isVF) rItem.tilt_deg = 0; // V-флет всегда стоит строго вертикально
    const openDeg = isVF ? Math.max(0, Math.min(180, Number(rItem.vflat_angle_deg ?? 90))) : 0;
    const apertureF = isVF ? Math.sin((openDeg * 0.5) * Math.PI / 180) : 1.0;
    const focusBoost = isVF ? (1.0 + 0.45 * Math.cos((openDeg * 0.5) * Math.PI / 180) * apertureF) : 1.0;
    const wingOffsets = isVF ? [-(90 - openDeg * 0.5), (90 - openDeg * 0.5)] : [0];

    const nRad = (rAimDeg - 90) * Math.PI / 180;
    const defTiltRad = isVF ? 0 : Math.atan2(effFh - rzM, Math.max(0.2, Math.hypot(modXm - rxM, modYm - ryM)));
    const rTiltRad = isVF ? 0 : ((typeof rItem.tilt_deg === "number") ? (rItem.tilt_deg * Math.PI / 180) : defTiltRad);

    const cosNT = Math.cos(rTiltRad);
    const nx = Math.cos(nRad) * cosNT, ny = Math.sin(nRad) * cosNT, nz = Math.sin(rTiltRad);

    let incI = 0, incR = 0, incG = 0, incB = 0, rdx = nx, rdy = ny, rdz = nz, wSum = 0;
    (state.lights || []).forEach(src => {
      if (src.is_off) return;
      const st = (src.type || "").toLowerCase(), sr = (src.role || "").toLowerCase();
      if (st.includes("отражатель") || sr.includes("отражатель") || st.includes("флаг")) return;
      const opt = getModifierOptics(src);
      if (opt.isNeg) return;

      const sAz = (Number(src.angle_deg) || 0) * Math.PI / 180;
      const sDist = Math.max(0.2, Number(src.distance_m || 2.0));
      const sxM = Math.sin(sAz) * sDist, syM = Math.cos(sAz) * sDist;
      const szM = (src.height_m != null) ? Number(src.height_m) : 2.0;

      const sDefAim = Math.atan2(modXm - sxM, -(modYm - syM)) * 180 / Math.PI;
      const sAimRad = (((typeof src.aim_deg === "number") ? src.aim_deg : sDefAim) - 90) * Math.PI / 180;
      const sDefTilt = Math.atan2(effFh - szM, Math.max(0.2, Math.hypot(modXm - sxM, modYm - syM)));
      const sTiltRad = (typeof src.tilt_deg === "number") ? (src.tilt_deg * Math.PI / 180) : sDefTilt;
      const bdx = Math.cos(sAimRad) * Math.cos(sTiltRad), bdy = Math.sin(sAimRad) * Math.cos(sTiltRad), bdz = Math.sin(sTiltRad);

      // 3D-вектор от источника к центру отражателя
      const vx = rxM - sxM, vy = ryM - syM, vz = rzM - szM;
      const dSR = Math.max(0.3, Math.hypot(vx, vy, vz));
      const ux = vx / dSR, uy = vy / dSR, uz = vz / dSR;

      wingOffsets.forEach(wOffDeg => {
        const wnRad = (rAimDeg + wOffDeg - 90) * Math.PI / 180;
        const wnx = Math.cos(wnRad) * cosNT, wny = Math.sin(wnRad) * cosNT, wnz = nz;
        const cosInc = -(ux * wnx + uy * wny + uz * wnz);
        if (cosInc <= 0.03) return;

      const cosBeam = ux * bdx + uy * bdy + uz * bdz;
      const angOff = Math.acos(Math.max(-1, Math.min(1, cosBeam))) * 180 / Math.PI;
      const halfSpan = Math.max(22, opt.beamDeg * 0.62) + (Math.atan2(0.5 * cosInc, dSR) * 180 / Math.PI);
      if (angOff > halfSpan * 1.25) return;

      const beamK = angOff <= halfSpan ? Math.cos((angOff / halfSpan) * (Math.PI * 0.45)) : 0.22 * Math.exp(-(angOff - halfSpan) / 18);
      const srcPwr = Math.pow(2, Number(src.ev_offset || 0)) * Math.max(0.45, Math.min(2.0, sDist / dSR));
      const flagTr = getFlagTransmission(sxM, syM, szM, rxM, ryM, rzM, opt.wrap); const hitE = srcPwr * beamK * cosInc * flagTr * apertureF * focusBoost;

      // 3D-закон отражения R = U - 2*(U·N)*N
      const dotUN = ux * wnx + uy * wny + uz * wnz;
        const rx3 = ux - 2 * dotUN * wnx, ry3 = uy - 2 * dotUN * wny, rz3 = uz - 2 * dotUN * wnz;
        const mx3 = rx3 * 0.55 + wnx * 0.45, my3 = ry3 * 0.55 + wny * 0.45, mz3 = rz3 * 0.55 + wnz * 0.45;
      const mL = Math.hypot(mx3, my3, mz3) || 1;

      const hx = (src.color_hex || "#ffffff").replace("#", "");
      incI += hitE;
      incR += hitE * (parseInt(hx.slice(0,2),16)/255 || 1);
      incG += hitE * (parseInt(hx.slice(2,4),16)/255 || 1);
      incB += hitE * (parseInt(hx.slice(4,6),16)/255 || 1);
        rdx += (mx3 / mL) * hitE; rdy += (my3 / mL) * hitE; rdz += (mz3 / mL) * hitE;
        wSum += hitE;
      });
    });

    if (wSum > 1e-5) { const rl = Math.hypot(rdx, rdy, rdz) || 1; rdx /= rl; rdy /= rl; rdz /= rl; }
    const reflOutRad = Math.atan2(rdy, rdx);
    const isBlackVf = isVFlatItem(rItem) && ((rItem.modifier || "").toLowerCase().includes("чёрн") || (rItem.modifier || "").toLowerCase().includes("черн")); const gain = isBlackVf ? 0.0 : Math.pow(2, -0.5 + Number(rItem.ev_offset || 0));
    const outConeHalf = isVF ? Math.max(14, Math.min(68, 12 + openDeg * 0.32)) : 52; return {
      incI, outPower: incI * gain, outConeHalf, openDeg, rxM, ryM, rzM, nx, ny, nz, reflDirX: rdx, reflDirY: rdy, reflDirZ: rdz, reflOutRad,
      r: incI > 1e-5 ? incR / incI : 1, g: incI > 1e-5 ? incG / incI : 1, b: incI > 1e-5 ? incB / incI : 1
    };
  }
function drawEditorLightIcon(ctx, lx, ly, cx, my, l, isSel) {
  const { hx, hy, theta } = getRotateHandlePos(l, lx, ly, cx, my);
  const lt = (l.type || "").toLowerCase(), rl = (l.role || "").toLowerCase(), md = (l.modifier || "").toLowerCase();
  const col = l.color_hex || "#111827", opt = getModifierOptics(l), cLow = col.toLowerCase();
  const beamColor = (cLow === "#111827" || cLow === "#ffffff" || cLow === "#fff8ee" || cLow === "#e0f2fe") ? "#f59e0b" : col;

  if (isSel) {
    ctx.save(); ctx.strokeStyle = "#075bc5"; ctx.lineWidth = 2; ctx.setLineDash(new Array(4, 3));
    ctx.beginPath(); ctx.arc(lx, ly, 38, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }

  ctx.save(); ctx.translate(lx, ly); ctx.rotate(theta);

  // Световой пучок (для отражателя не рисуется как у активного прибора)
  const isPassiveRefl = isReflItem(l) || isVFlatItem(l);
  if (isPassiveRefl && !l.is_off) {
    const rb = computeReflectorBounce(l);
    if (rb.outPower > 0.004) {
      ctx.save();
      ctx.rotate(rb.reflOutRad - theta);
      const rLen = Math.max(55, Math.min(240, 145 * Math.pow(rb.outPower, 0.35)));
      const rCol = md.includes("золот") ? "#f59e0b" : (md.includes("серебр") ? "#38bdf8" : "#fde047");
      const rGrad = ctx.createLinearGradient(8, 0, rLen, 0);
      rGrad.addColorStop(0, hexToRgba(rCol, isSel ? 0.52 : 0.38));
      rGrad.addColorStop(1, hexToRgba(rCol, 0.0));
      ctx.fillStyle = rGrad;
      ctx.beginPath(); ctx.moveTo(8, -26); ctx.lineTo(rLen, -26 - Math.tan(((rb.outConeHalf || 52) * 0.65) * Math.PI / 180) * rLen); ctx.lineTo(rLen, 26 + Math.tan(((rb.outConeHalf || 52) * 0.65) * Math.PI / 180) * rLen); ctx.lineTo(8, 26); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hexToRgba(rCol, 0.75); ctx.lineWidth = 1.2; ctx.setLineDash(new Array(4, 4));
      ctx.beginPath(); ctx.moveTo(8, -26); ctx.lineTo(rLen * 0.85, -26 - Math.tan(((rb.outConeHalf || 52) * 0.65) * Math.PI / 180) * rLen * 0.85); ctx.moveTo(8, 26); ctx.lineTo(rLen * 0.85, 26 + Math.tan(((rb.outConeHalf || 52) * 0.65) * Math.PI / 180) * rLen * 0.85); ctx.stroke();
      ctx.setLineDash(new Array());
      ctx.restore();
    }
  }
  if (!opt.isNeg && !isPassiveRefl) {
    const evNorm = Math.max(-7, Math.min(7, Number(l.ev_offset || 0))); const pwrScale = Math.max(0.28, Math.min(1.65, 1.0 + evNorm * 0.10));
    const beamLen = (lt.includes("солнц") ? 260 : 210) * pwrScale;
    const halfRad = (opt.beamDeg * 0.5) * Math.PI / 180;
    const startW = (lt.includes("окно") ? 46 : (opt.beamDeg > 85 ? 28 : 14));
    const endW = startW + Math.tan(halfRad) * beamLen;
    const grad = ctx.createLinearGradient(10, 0, beamLen, 0);
    grad.addColorStop(0, hexToRgba(beamColor, isSel ? 0.58 : 0.45));
    grad.addColorStop(0.55, hexToRgba(beamColor, isSel ? 0.30 : 0.22));
    grad.addColorStop(1, hexToRgba(beamColor, 0.0));
    ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(10, -startW); ctx.lineTo(beamLen, -endW); ctx.lineTo(beamLen, endW); ctx.lineTo(10, startW); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = hexToRgba(beamColor, isSel ? 0.92 : 0.68); ctx.lineWidth = 1.2; ctx.setLineDash(new Array(5, 4));
    ctx.beginPath(); ctx.moveTo(10, -startW); ctx.lineTo(beamLen * 0.85, -endW * 0.85); ctx.moveTo(10, startW); ctx.lineTo(beamLen * 0.85, endW * 0.85); ctx.stroke();
    ctx.setLineDash(new Array());
  }

  // Детальные силуэты источников и модификаторов (в стиле tools.css / lights.js)
  if (lt.includes("солнц") || lt.includes("sun")) {
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2.5;
    for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a)*20, Math.sin(a)*20); ctx.lineTo(Math.cos(a)*32, Math.sin(a)*32); ctx.stroke(); }
    ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  } else if (lt.includes("окно") || lt.includes("небо") || lt.includes("window") || lt.includes("sky")) {
    ctx.fillStyle = "#bae6fd"; ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 2.5; ctx.fillRect(-6, -50, 12, 100); ctx.strokeRect(-6, -50, 12, 100);
    ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(6, -16); ctx.moveTo(-6, 16); ctx.lineTo(6, 16); ctx.stroke();
  } else if (lt.includes("v-флет")) {
    ctx.strokeStyle = md.includes("чёрн") ? "#111827" : "#64748b"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(14, -34); ctx.lineTo(-10, 0); ctx.lineTo(14, 34); ctx.stroke();
  } else if (rl.includes("отражатель") || lt.includes("отражатель") || lt.includes("флаг") || lt.includes("рассеиватель")) {
    let fillCol = "#ffffff";
    if (opt.isNeg) fillCol = "#18181b"; else if (md.includes("серебр")) fillCol = "#cbd5e1"; else if (md.includes("золот")) fillCol = "#fde047"; else if (lt.includes("рассеиватель")) fillCol = "rgba(224,242,254,0.8)";
    ctx.fillStyle = fillCol; ctx.strokeStyle = opt.isNeg ? "#c8372d" : "#1d1d1f"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(-5, -36, 10, 72, 3); ctx.fill(); ctx.stroke();
  } else if (lt.includes("меч")) {
    ctx.fillStyle = "#e0f2fe"; ctx.strokeStyle = col; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(-4, -38, 8, 76, 4); ctx.fill(); ctx.stroke();
  } else if (lt.includes("кольц")) {
    ctx.strokeStyle = "#1d1d1f"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI*2); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI*2); ctx.stroke();
  } else if (md.includes("зонт")) {
    const isBounce = md.includes("отраж");
    ctx.strokeStyle = "#1d1d1f"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(22, 0); ctx.stroke();
    ctx.fillStyle = isBounce ? (md.includes("серебр") ? "#cbd5e1" : "#f8fafc") : "rgba(255,255,255,0.85)";
    ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
    if (isBounce) ctx.arc(-4, 0, 28, -Math.PI*0.42, Math.PI*0.42);
    else ctx.arc(14, 0, 28, Math.PI*0.58, Math.PI*1.42);
    ctx.stroke(); ctx.fill();
  } else if (md.includes("тарелка")) {
    ctx.fillStyle = "#374151"; ctx.strokeStyle = col; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(10, -24); ctx.lineTo(10, 24); ctx.lineTo(-10, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e5e7eb"; ctx.fillRect(12, -9, 4, 18); // центральный дефлектор
  } else if (md.includes("тубус")) {
    ctx.fillStyle = "#18181b"; ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, -9); ctx.lineTo(22, -5); ctx.lineTo(22, 5); ctx.lineTo(-12, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (md.includes("фонарь") || md.includes("шар")) {
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = col; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(8, 0, 20, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  } else {
    const isOcto = md.includes("окто") || md.includes("парабол");
    const isStrip = md.includes("стрип");
    const isWide = isOcto || isStrip || md.includes("софт") || md.includes("панел");
    const fh = isStrip ? 34 : (isOcto ? 30 : (isWide ? 26 : 16));
    ctx.fillStyle = "#1f2937"; ctx.strokeStyle = col; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-11, -9);
    if (isOcto) { ctx.lineTo(4, -fh*0.72); ctx.lineTo(13, -fh); ctx.lineTo(13, fh); ctx.lineTo(4, fh*0.72); }
    else { ctx.lineTo(12, -fh); ctx.lineTo(12, fh); }
    ctx.lineTo(-11, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = opt.gobo ? "#f59e0b" : "#ffffff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(12, -fh + 2); ctx.lineTo(12, fh - 2); ctx.stroke();
    if (md.includes("шторк")) {
      ctx.strokeStyle = "#111827"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(12, -fh); ctx.lineTo(22, -fh - 7); ctx.moveTo(12, fh); ctx.lineTo(22, fh + 7); ctx.stroke();
    }
  }
  ctx.restore();

  if (isSel) {
    ctx.save(); ctx.strokeStyle = "#075bc5"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#1d1d1f"; ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  const isLightBadge = lt.includes("солнц") || rl.includes("отражатель") || lt.includes("отражатель");
  ctx.beginPath(); ctx.arc(lx, ly, 13, 0, Math.PI * 2); ctx.fillStyle = isLightBadge ? "#fff" : "#1d1d1f"; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = isLightBadge ? "#1d1d1f" : col; ctx.stroke();
  ctx.fillStyle = isLightBadge ? "#1d1d1f" : "#fff"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(l.id), lx, ly);
}
function getAtmoPos(kind, cx, my, scale) {
  const atm = state.studio.atmosphere || {};
  const obj = kind === "haze"
    ? (atm.haze_obj || { angle_deg: -115, distance_m: 2.2, aim_deg: 65 })
    : (atm.wind_obj || { angle_deg: 55, distance_m: 1.7, aim_deg: -125 });
  const rad = (obj.angle_deg * Math.PI) / 180;
  const ax = cx + Math.sin(rad) * obj.distance_m * scale;
  const ay = my + Math.cos(rad) * obj.distance_m * scale;
  const theta = (obj.aim_deg - 90) * Math.PI / 180;
  return { obj, ax, ay, theta, hx: ax + Math.cos(theta) * 50, hy: ay + Math.sin(theta) * 50 };
}

function drawAtmoDevice(ctx, kind, cx, my, scale, isSel) {
  const atm = state.studio.atmosphere || {};
  const level = kind === "haze" ? atm.haze : atm.wind;
  if (!level || level === "none") return;
  const { obj, ax, ay, theta, hx, hy } = getAtmoPos(kind, cx, my, scale);
  const isHaze = kind === "haze";
  const mainCol = isHaze ? "#64748b" : "#0284c7";

  if (isSel) {
    ctx.save(); ctx.strokeStyle = "#075bc5"; ctx.lineWidth = 2; ctx.setLineDash(new Array(4, 3));
    ctx.beginPath(); ctx.arc(ax, ay, 34, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }

  ctx.save(); ctx.translate(ax, ay); ctx.rotate(theta);
  const flowLen = level === "strong" || level === "heavy" ? 210 : (level === "medium" ? 165 : 125);
  const grad = ctx.createLinearGradient(14, 0, flowLen, 0);
  grad.addColorStop(0, isHaze ? "rgba(148,163,184,0.48)" : "rgba(14,165,233,0.42)");
  grad.addColorStop(1, "rgba(148,163,184,0)");
  ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(14, -18); ctx.lineTo(flowLen, -48); ctx.lineTo(flowLen, 48); ctx.lineTo(14, 18); ctx.closePath(); ctx.fill();

  if (!isHaze) {
    ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 1.6; ctx.setLineDash(new Array(6, 4));
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(18, i * 10); ctx.lineTo(flowLen * 0.85, i * 24); ctx.stroke(); }
    ctx.setLineDash(new Array());
  }

  ctx.fillStyle = isHaze ? "#334155" : "#0369a1"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-14, -14, 28, 28, 6); ctx.fill(); ctx.stroke();
  ctx.restore();

  if (isSel) {
    ctx.save(); ctx.strokeStyle = "#075bc5"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#1d1d1f"; ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(isHaze ? "Д" : "В", ax, ay);
  ctx.fillStyle = mainCol; ctx.font = "11px sans-serif"; ctx.textBaseline = "alphabetic";
  ctx.fillText((isHaze ? "Дым-машина" : "Вентилятор") + ` (луч ${obj.aim_deg}°)`, ax, ay + 30);
}

function getPropBox(pr) {
  const sp = PROP_SPECS[pr.kind] || PROP_SPECS.cube;
  const a = ((pr.rot_deg || 0) * Math.PI) / 180;
  return { x: pr.x || 0, y: pr.y || 0, hw: (pr.w || sp.w) * 0.5, hd: (pr.d || sp.d) * 0.5, h: pr.h || sp.h, ux: [Math.cos(a), Math.sin(a)], uy: [-Math.sin(a), Math.cos(a)], sp };
}

function checkSatOverlap(A, B) {
  const axes = [A.ux, A.uy, B.ux, B.uy], dx = B.x - A.x, dy = B.y - A.y;
  for (let i = 0; i < 4; i++) {
    const n = axes[i];
    const ra = A.hw * Math.abs(A.ux[0] * n[0] + A.ux[1] * n[1]) + A.hd * Math.abs(A.uy[0] * n[0] + A.uy[1] * n[1]);
    const rb = B.hw * Math.abs(B.ux[0] * n[0] + B.ux[1] * n[1]) + B.hd * Math.abs(B.uy[0] * n[0] + B.uy[1] * n[1]);
    if (ra + rb - 0.02 <= Math.abs(dx * n[0] + dy * n[1])) return false;
  }
  return true;
}

function drawPropShadowsAndItems(ctx, cx, my, scale) {
  const props = state.studio.props || [];
  const activeLights = state.lights.filter(l => !l.is_off);
  const pose = (state.studio.model_pose || "стоя").toLowerCase();
  const modelBox = { x: 0, y: 0, hw: pose.includes("лёж") ? 0.85 : 0.24, hd: 0.28, ux: new Array(1, 0), uy: new Array(0, 1) };
  const collisions = [];

  // 1. Сначала рисуем ковры (лежат под всем)
  props.forEach((pr, idx) => {
    if (pr.kind !== "rug") return;
    const b = getPropBox(pr), px = cx + b.x * scale, py = my + b.y * scale, isSel = selectedTarget?.kind === "prop" && selectedTarget.idx === idx;
    ctx.save(); ctx.translate(px, py); ctx.rotate((pr.rot_deg || 0) * Math.PI / 180);
    ctx.fillStyle = pr.color || b.sp.col; ctx.strokeStyle = isSel ? "#075bc5" : "#a8a29e"; ctx.lineWidth = isSel ? 2.5 : 1.5;
    ctx.beginPath(); ctx.roundRect(-b.hw * scale, -b.hd * scale, b.hw * 2 * scale, b.hd * 2 * scale, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
  });

  // 2. Отбрасываемые тени от объёмных предметов и модели
  const casters = [{ x: 0, y: 0, hw: 0.22, hd: 0.14, h: state.studio.face_height_m || 1.6, rot: 0, isModel: true }];
  props.forEach(pr => { if (pr.kind !== "rug") { const b = getPropBox(pr); casters.push({ x: b.x, y: b.y, hw: b.hw, hd: b.hd, h: b.h, rot: pr.rot_deg || 0 }); } });

  activeLights.forEach(l => {
    const opt = getModifierOptics(l);
    if (opt.isNeg) return;
    const rad = (l.angle_deg * Math.PI) / 180, lx = Math.sin(rad) * l.distance_m, ly = Math.cos(rad) * l.distance_m;
    const lh = Math.max(0.4, l.height_m || 2.0), alpha = Math.min(0.26, 0.10 * Math.pow(2, (l.ev_offset || 0) * 0.35));
    casters.forEach(c => {
      const dx = c.x - lx, dy = c.y - ly, dist = Math.hypot(dx, dy) || 0.1;
      const shLen = Math.min(2.4, (c.h / lh) * Math.min(2.2, dist * 0.75));
      const ux = dx / dist, uy = dy / dist;
      ctx.save();
      ctx.fillStyle = `rgba(15, 23, 42, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx + (c.x + ux * shLen * 0.5) * scale, my + (c.y + uy * shLen * 0.5) * scale, (c.hw + shLen * 0.45) * scale, (c.hd + shLen * 0.25) * scale, Math.atan2(uy, ux), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  });

  // 3. Отрисовка предметов интерьера и проверка перекрытий
  props.forEach((pr, idx) => {
    if (pr.kind === "rug") return;
    const b = getPropBox(pr), px = cx + b.x * scale, py = my + b.y * scale, isSel = selectedTarget?.kind === "prop" && selectedTarget.idx === idx;
    let hasHit = false;

    // Проверка наложения на модель (разрешено, если модель сидит/лежит на подходящей мебели)
    if (checkSatOverlap(b, modelBox)) {
      const allowedRest = (pose.includes("сид") && b.sp.sit) || (pose.includes("лёж") && b.sp.lie);
      if (!allowedRest) { hasHit = true; collisions.push(`${b.sp.label} ↔ Модель`); }
    }
    // Проверка наложения на другие предметы
    props.forEach((pr2, idx2) => {
      if (idx2 <= idx || pr2.kind === "rug") return;
      const b2 = getPropBox(pr2);
      if (checkSatOverlap(b, b2)) { hasHit = true; collisions.push(`${b.sp.label} ↔ ${b2.sp.label}`); }
    });
    // Проверка перекрытия камеры высоким предметом
    const camD = state.camera.distance_m || 2.0;
    if (b.h >= 0.9 && b.y > 0.1 && b.y < camD && Math.abs(b.x) < (b.hw + 0.18)) {
      collisions.push(`${b.sp.label} перекрывает обзор камеры`);
    }

    ctx.save(); ctx.translate(px, py); ctx.rotate((pr.rot_deg || 0) * Math.PI / 180);
    const rw = b.hw * 2 * scale, rd = b.hd * 2 * scale;
    ctx.fillStyle = pr.color || b.sp.col;
    ctx.strokeStyle = hasHit ? "#dc2626" : (isSel ? "#075bc5" : "#1f2937");
    ctx.lineWidth = hasHit || isSel ? 2.5 : 1.5;

    if (pr.kind === "plant") {
      ctx.beginPath(); ctx.arc(0, 0, b.hw * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#bbf7d0"; ctx.lineWidth = 1.5;
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * b.hw * scale * 0.8, Math.sin(a) * b.hw * scale * 0.8); ctx.stroke(); }
    } else {
      ctx.beginPath(); ctx.roundRect(-rw / 2, -rd / 2, rw, rd, 4); ctx.fill(); ctx.stroke();
      if (pr.kind === "chair" || pr.kind === "sofa" || pr.kind === "armchair") {
        ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fillRect(-rw / 2, -rd / 2, rw, Math.max(5, rd * 0.22)); // спинка
      }
    }
    ctx.restore();

    if (isSel) {
      const th = ((pr.rot_deg || 0) - 90) * Math.PI / 180, hx = px + Math.cos(th) * 44, hy = py + Math.sin(th) * 44;
      ctx.save(); ctx.strokeStyle = "#075bc5"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#1d1d1f"; ctx.beginPath(); ctx.arc(hx, hy, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle = hasHit ? "#dc2626" : "#374151"; ctx.font = "11px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(b.sp.label, px, py + b.hd * scale + 13);
  });

  if (collisions.length > 0) {
    ctx.save(); ctx.fillStyle = "rgba(220, 38, 38, 0.92)"; ctx.fillRect(14, 10, canvas.width - 28, 24);
    ctx.fillStyle = "#fff"; ctx.font = "bold 11.5px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("Перекрытие / коллизия: " + collisions.slice(0, 2).join(" · "), canvas.width / 2, 26); ctx.restore();
  }
}

function drawEditorCanvas() {
    const ctx = canvas.getContext("2d"), W = canvas.width, H = canvas.height, cx = W / 2, my = H * 0.44, gs = scale / 2;
    ctx.fillStyle = "#fafafa"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#e5e7eb"; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = cx % gs; x < W; x += gs) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = my % gs; y < H; y += gs) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    const bgY = my - (state.studio.model_to_bg_m || 2.5) * scale;
    ctx.fillStyle = (selectedTarget?.kind === "bg") ? "#2563eb" : "#9ca3af"; ctx.fillRect(cx - 140, bgY - 5, 280, 10);
    ctx.fillStyle = "#4b5563"; ctx.font = "12px sans-serif"; ctx.textAlign = "left"; ctx.fillText(`Фон: ${(state.studio.model_to_bg_m || 2.5).toFixed(2)} м`, cx + 148, bgY + 4);

    const modX = cx + (Number(state.studio.model_x_m) || 0) * scale;
    const modY = my + (Number(state.studio.model_y_m) || 0) * scale;
    const yawRad = (90 - (Number(state.studio.model_yaw_deg) || 0)) * Math.PI / 180;
    const isModSel = selectedTarget?.kind === "model" || selectedTarget?.kind === "bg";

    drawPropShadowsAndItems(ctx, modX, modY, scale);
    ctx.save();
    ctx.translate(modX, modY);
    ctx.rotate(yawRad - Math.PI / 2);
    ctx.fillStyle = isModSel ? "#dbeafe" : "#d1d5db";
    ctx.strokeStyle = isModSel ? "#2563eb" : "#4b5563";
    ctx.lineWidth = isModSel ? 2.5 : 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Нос (указывает направление взгляда модели)
    ctx.fillStyle = isModSel ? "#2563eb" : "#374151";
    ctx.beginPath(); ctx.moveTo(-4, 7); ctx.lineTo(0, 15); ctx.lineTo(4, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1f2937"; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Синяя ручка поворота модели на холсте
    const mhx = modX + Math.cos(yawRad) * 44, mhy = modY + Math.sin(yawRad) * 44;
    ctx.strokeStyle = "#3b82f6"; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(modX, modY); ctx.lineTo(mhx, mhy); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#2563eb"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mhx, mhy, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Фотоаппарат всегда направлен объективом на текущую позицию модели (modX, modY)
    const camX = cx + (Number(state.camera.x_m) || 0) * scale;
    const camY = my + (state.camera.y_m != null ? Number(state.camera.y_m) : Number(state.camera.distance_m || 2.0)) * scale;
    const realCamDist = Math.max(0.35, Math.hypot((camX - modX) / scale, (camY - modY) / scale));
    if (state.camera._focal_per_m == null) {
      state.camera._focal_per_m = (Number(state.camera.focal_mm) || 50) / Math.max(0.5, Number(state.camera.distance_m) || 2.0);
    }
    state.camera.distance_m = Number(realCamDist.toFixed(2));
    state.camera.focal_mm = Math.max(14, Math.min(300, Math.round(realCamDist * state.camera._focal_per_m)));
    const camAimRad = Math.atan2(modY - camY, modX - camX);

    // Отрисовка реального угла обзора объектива (Full-Frame FOV) от камеры к модели
    const halfFovRad = Math.atan(18.0 / Math.max(14, state.camera.focal_mm));
    const fovLen = Math.hypot(modX - camX, modY - camY) + 55;
    ctx.fillStyle = "rgba(59, 130, 246, 0.06)";
    ctx.beginPath();
    ctx.moveTo(camX, camY);
    ctx.lineTo(camX + Math.cos(camAimRad - halfFovRad) * fovLen, camY + Math.sin(camAimRad - halfFovRad) * fovLen);
    ctx.lineTo(camX + Math.cos(camAimRad + halfFovRad) * fovLen, camY + Math.sin(camAimRad + halfFovRad) * fovLen);
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = "rgba(37,99,235,0.38)"; ctx.lineWidth = 1.1; ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(camX, camY); ctx.lineTo(modX, modY);
    ctx.moveTo(camX, camY); ctx.lineTo(camX + Math.cos(camAimRad - halfFovRad) * fovLen, camY + Math.sin(camAimRad - halfFovRad) * fovLen);
    ctx.moveTo(camX, camY); ctx.lineTo(camX + Math.cos(camAimRad + halfFovRad) * fovLen, camY + Math.sin(camAimRad + halfFovRad) * fovLen);
    ctx.stroke(); ctx.setLineDash([]);

    ctx.save(); ctx.translate(camX, camY); ctx.rotate(camAimRad);
    ctx.fillStyle = (selectedTarget?.kind === "camera") ? "#2563eb" : "#111827";
    ctx.beginPath(); ctx.roundRect(-14, -17, 26, 34, 4); ctx.fill();
    ctx.fillStyle = "#374151"; ctx.fillRect(12, -9, 7, 18);
    ctx.restore();
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(state.lights.length + 1), camX, camY);
    ctx.textAlign = "left"; ctx.fillStyle = "#111827"; ctx.fillText(`Камера (${realCamDist.toFixed(2)} м · ${state.camera.focal_mm} мм)`, camX + 24, camY);

    // Отрисовка отрезаемых флагами (1.0x2.0 м) теневых зон на 2D-холсте
    state.lights.forEach(fl => {
      if (fl.is_off || !isFlagItem(fl)) return;
      const fRad = (Number(fl.angle_deg) || 0) * Math.PI / 180;
      const fx = cx + Math.sin(fRad) * (Number(fl.distance_m) || 1.2) * scale;
      const fy = my + Math.cos(fRad) * (Number(fl.distance_m) || 1.2) * scale;
      const nRad = (((typeof fl.aim_deg === "number") ? fl.aim_deg : 0) - 90) * Math.PI / 180;
      const fHalfPx = ((Number(fl.width_m) || 1.0) * 0.5) * scale;
      const p1x = fx - Math.sin(nRad) * fHalfPx, p1y = fy + Math.cos(nRad) * fHalfPx;
      const p2x = fx + Math.sin(nRad) * fHalfPx, p2y = fy - Math.cos(nRad) * fHalfPx;

      state.lights.forEach(src => {
        if (src.is_off || isFlagItem(src) || isReflItem(src)) return;
        const sRad = (Number(src.angle_deg) || 0) * Math.PI / 180;
        const sx = cx + Math.sin(sRad) * (Number(src.distance_m) || 2.0) * scale;
        const sy = my + Math.cos(sRad) * (Number(src.distance_m) || 2.0) * scale;
        const v1x = p1x - sx, v1y = p1y - sy, v2x = p2x - sx, v2y = p2y - sy;
        const l1 = Math.hypot(v1x, v1y) || 1, l2 = Math.hypot(v2x, v2y) || 1;
        const shLen = 280;
        ctx.fillStyle = "rgba(15, 23, 42, 0.24)";
        ctx.beginPath();
        ctx.moveTo(p1x, p1y);
        ctx.lineTo(p1x + (v1x / l1) * shLen, p1y + (v1y / l1) * shLen);
        ctx.lineTo(p2x + (v2x / l2) * shLen, p2y + (v2y / l2) * shLen);
        ctx.lineTo(p2x, p2y);
        ctx.closePath();
        ctx.fill();
      });
    });

    state.lights.forEach((l, idx) => {
      const rad = (l.angle_deg * Math.PI) / 180, lx = cx + Math.sin(rad) * l.distance_m * scale, ly = my + Math.cos(rad) * l.distance_m * scale;
      if (typeof l.aim_deg !== "number") l.aim_deg = Math.round(Math.atan2(cx - lx, -(my - ly)) * 180 / Math.PI);
      ctx.globalAlpha = l.is_off ? 0.35 : 1.0; drawEditorLightIcon(ctx, lx, ly, cx, my, l, selectedTarget?.kind === "light" && selectedTarget.idx === idx); ctx.globalAlpha = 1.0;
      ctx.fillStyle = "#111827"; ctx.font = "12px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      ctx.fillText(`${l.role} (${l.angle_deg > 0 ? "+" : ""}${l.angle_deg}° · луч ${l.aim_deg}°)`, lx, ly + 36);
      ctx.fillStyle = "#4b5563"; const phLbl = (!isFlagItem(l) && !isReflItem(l)) ? ` · ${computeLightPhysics(l).summary}` : "";
      ctx.fillText(`${l.distance_m.toFixed(2)} м · h ${(l.height_m || 2.0).toFixed(1)} м${phLbl}`, lx, ly + 50);

    });
    drawAtmoDevice(ctx, "haze", cx, my, scale, selectedTarget?.kind === "haze");
    drawAtmoDevice(ctx, "wind", cx, my, scale, selectedTarget?.kind === "wind");
    render3DPreview();
  }

  function renderInspector() {
    inspector.innerHTML = "";
    const mkField = (lblTxt, el) => { const w = document.createElement("div"); w.style.cssText = "display:flex;flex-direction:column;gap:3px;"; const lb = document.createElement("label"); lb.textContent = lblTxt; lb.style.color = "#a1a1aa"; el.style.cssText = "background:#27272a;color:#fff;border:1px solid #3f3f46;border-radius:4px;padding:5px 8px;font-size:12px;"; w.append(lb, el); inspector.appendChild(w); };
    if (selectedTarget?.kind === "light" && state.lights[selectedTarget.idx]) {
      const l = state.lights[selectedTarget.idx];
      inspector.innerHTML = "";
      const topRow = document.createElement("div");
      topRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #27272a;padding-bottom:6px;";
      const titleSpan = document.createElement("span");
      titleSpan.textContent = "Источник №" + l.id;
      titleSpan.style.cssText = "font-weight:700;color:#60a5fa;";

      const btnRow = document.createElement("div");
      btnRow.style.cssText = "display:flex;gap:4px;";
      const btnEye = document.createElement("button");
      btnEye.textContent = l.is_off ? "Выкл" : "Вкл";
      btnEye.style.cssText = "padding:2px 8px;border-radius:4px;border:1px solid #3f3f46;font-size:11px;cursor:pointer;background:" + (l.is_off ? "#27272a;color:#a1a1aa;" : "#059669;color:#fff;");
      btnEye.onclick = function() { l.is_off = !l.is_off; drawEditorCanvas(); renderInspector(); };

      const isSolo = !l.is_off && state.lights.length > 1 && state.lights.every(function(x) { return x === l || x.is_off; });
      const btnSolo = document.createElement("button");
      btnSolo.textContent = "Соло";
      btnSolo.style.cssText = "padding:2px 8px;border-radius:4px;border:1px solid #3f3f46;font-size:11px;cursor:pointer;background:" + (isSolo ? "#2563eb;color:#fff;" : "#27272a;color:#e4e4e7;");
      btnSolo.onclick = function() {
        if (isSolo) { state.lights.forEach(function(x) { x.is_off = false; }); }
        else { state.lights.forEach(function(x) { x.is_off = (x !== l); }); }
        drawEditorCanvas(); renderInspector();
      };
      btnRow.append(btnEye, btnSolo);
      topRow.append(titleSpan, btnRow);
      inspector.appendChild(topRow);
      const selR = document.createElement("select"); new Array("Рисующий", "Заполняющий", "Контровой", "На волосы", "На фон", "Акцент", "Отражатель").forEach(r => { const o = document.createElement("option"); o.value = r; o.textContent = r; if (l.role === r) o.selected = true; selR.appendChild(o); }); selR.onchange = () => { l.role = selR.value; drawEditorCanvas(); }; mkField("Роль", selR);
      const selT = document.createElement("select"); (LIGHT_TYPES.includes(l.type) ? LIGHT_TYPES : new Array(l.type, ...LIGHT_TYPES)).forEach(t => { const o = document.createElement("option"); o.value = t; o.textContent = t; if (l.type === t) o.selected = true; selT.appendChild(o); }); selT.onchange = () => {
  l.type = selT.value;
  const lt = l.type.toLowerCase();
  if (lt.includes("отражатель") || lt.includes("v-флет") || lt.includes("рассеиватель")) { l.modifier = "белый"; l.gel = null; }
  else if (lt.includes("флаг")) { l.modifier = "чёрный (поглощение)"; l.gel = null; }
  else if (lt.includes("солнц")) { l.modifier = "прямое солнце"; l.gel = null; }
  else if (lt.includes("окно")) { l.modifier = "окно с тюлем"; l.gel = null; }
  else if (lt.includes("меч") || lt.includes("кольц") || lt.includes("лампа") || lt.includes("свеча")) { l.modifier = "без насадки"; }
  drawEditorCanvas();
  renderInspector();
}; mkField("Прибор", selT);
      function getAllowedModsForType(tStr) { var lt = (tStr || "").toLowerCase(); if (lt.indexOf("флаг") >= 0) return ["чёрный", "без насадки"]; if (lt.indexOf("v-флет") >= 0) return ["белый", "чёрный", "без насадки"]; if (lt.indexOf("отражатель") >= 0 || lt.indexOf("рассеиватель") >= 0) return ["белый", "серебро", "золото", "чёрный", "без насадки"]; if (lt.indexOf("солнц") >= 0) return ["без насадки"]; if (lt.indexOf("окно") >= 0) return ["Окно с переплётом", "Жалюзи", "Широкие ставни", "Арочное окно", "Круглое окно-роза", "без насадки"]; if (lt.indexOf("меч") >= 0 || lt.indexOf("кольц") >= 0 || lt.indexOf("лампа") >= 0 || lt.indexOf("свеча") >= 0) return ["без насадки"]; if (lt.indexOf("гобо") >= 0) return ["Жалюзи", "Широкие ставни", "Окно с переплётом", "Арочное окно", "Круглое окно-роза", "Решётка-ромбы", "Листва", "Блики воды", "Пятна света", "Точки", "без насадки"]; var ex = ["белый", "серебро", "золото", "чёрный", "Окно с переплётом", "Жалюзи", "Широкие ставни", "Арочное окно", "Круглое окно-роза", "Решётка-ромбы", "Листва", "Блики воды", "Пятна света", "Точки"]; return MODIFIERS_LIST.filter(function(m) { return ex.indexOf(m) < 0; }); } const allowedMods = getAllowedModsForType(l.type);
      const curM = allowedMods.includes((l.modifier || "").trim()) ? (l.modifier || "").trim() : "без насадки";
      l.modifier = curM;
      const selM = document.createElement("select");
      allowedMods.forEach(m => { const o = document.createElement("option"); o.value = m; o.textContent = m; if (curM === m) o.selected = true; selM.appendChild(o); });
      selM.onchange = () => { l.modifier = selM.value; drawEditorCanvas(); };
      mkField("Модификатор (совместимые)", selM);
      const selG = document.createElement("select"); GEL_PRESETS.forEach((g, i) => { const o = document.createElement("option"); o.value = String(i); o.textContent = g.label; if ((l.gel || null) === g.val) o.selected = true; selG.appendChild(o); }); selG.onchange = () => { const pr = GEL_PRESETS.at(Number(selG.value)); if (pr) { l.gel = pr.val; l.color_hex = pr.hex; inpC.value = pr.hex; drawEditorCanvas(); } }; mkField("Фильтр / гель", selG);

      const aimRow = document.createElement("div"); aimRow.style.cssText = "display:flex;gap:6px;";
      const inpAim = document.createElement("input"); inpAim.type = "number"; inpAim.min = -180; inpAim.max = 180; inpAim.value = l.aim_deg ?? 0; inpAim.style.cssText = "flex:1;background:#27272a;color:#fff;border:1px solid #3f3f46;border-radius:4px;padding:5px;";
      inpAim.oninput = () => { let d = Number(inpAim.value) || 0; while (d > 180) d -= 360; while (d < -180) d += 360; l.aim_deg = Math.round(d); drawEditorCanvas(); };
      const btnAim = document.createElement("button"); btnAim.textContent = "На модель"; btnAim.style.cssText = "background:#3f3f46;color:#fff;border:none;border-radius:4px;padding:4px 8px;cursor:pointer;";
      btnAim.onclick = () => { const r = (l.angle_deg * Math.PI) / 180; l.aim_deg = Math.round(Math.atan2(-Math.sin(r), Math.cos(r)) * 180 / Math.PI); inpAim.value = l.aim_deg; drawEditorCanvas(); };
      aimRow.append(inpAim, btnAim); const wAim = document.createElement("div"); wAim.innerHTML = "<label style='color:#a1a1aa;display:block;margin-bottom:3px;'>Направление луча (°)</label>"; wAim.appendChild(aimRow); inspector.appendChild(wAim);

      const inpD = document.createElement("input"); inpD.type = "number"; inpD.step = "0.1"; inpD.value = l.distance_m; inpD.oninput = () => { l.distance_m = Math.max(0.3, Number(inpD.value)); drawEditorCanvas(); }; mkField("Дистанция (м)", inpD);
            const fh = state.studio.face_height_m || 1.6;
      if (typeof l.tilt_deg !== "number") {
        l.tilt_deg = Math.round(Math.atan2(fh - (l.height_m || 2.0), Math.max(0.2, l.distance_m || 1.8)) * 180 / Math.PI);
      }

      const tiltWrap = document.createElement("div");
      tiltWrap.style.cssText = "display:flex;align-items:center;gap:6px;";
      const inpTiltRange = document.createElement("input");
      inpTiltRange.type = "range"; inpTiltRange.min = "-90"; inpTiltRange.max = "90"; inpTiltRange.step = "1";
      inpTiltRange.value = String(l.tilt_deg);
      inpTiltRange.style.cssText = "flex:1;cursor:pointer;";

      const inpTiltNum = document.createElement("input");
      inpTiltNum.type = "number"; inpTiltNum.min = "-90"; inpTiltNum.max = "90"; inpTiltNum.step = "1";
      inpTiltNum.value = String(l.tilt_deg);
      inpTiltNum.style.cssText = "width:54px;background:#27272a;color:#fff;border:1px solid #3f3f46;border-radius:4px;padding:4px 5px;font-size:12px;";

      const inpH = document.createElement("input"); inpH.type = "number"; inpH.step = "0.1"; inpH.value = Number(l.height_m || 2.0).toFixed(2);

      const updateTiltOnly = (degVal) => {
        const clamped = Math.max(-90, Math.min(90, Number(degVal) || 0));
        l.tilt_deg = clamped;
        inpTiltRange.value = String(clamped);
        inpTiltNum.value = String(clamped);
        drawEditorCanvas();
      };

      inpTiltRange.oninput = () => updateTiltOnly(inpTiltRange.value);
      inpTiltNum.oninput = () => updateTiltOnly(inpTiltNum.value);

      inpH.oninput = () => {
        l.height_m = Math.max(0.1, Number(inpH.value));
        drawEditorCanvas();
      };

      if (isVFlatItem(l)) {
        l.tilt_deg = 0;
        const vfWrap = document.createElement("div"); vfWrap.style.cssText = "display:flex;align-items:center;gap:6px;";
        const inpVf = document.createElement("input"); inpVf.type = "range"; inpVf.min = "0"; inpVf.max = "180"; inpVf.step = "5";
        inpVf.value = String(l.vflat_angle_deg ?? 90); inpVf.style.cssText = "flex:1;cursor:pointer;";
        const vfVal = document.createElement("span"); vfVal.style.cssText = "color:#38bdf8;font-weight:700;min-width:44px;text-align:right;";
        vfVal.textContent = `${inpVf.value}°`;
        inpVf.oninput = () => { l.vflat_angle_deg = Number(inpVf.value); vfVal.textContent = `${l.vflat_angle_deg}°`; drawEditorCanvas(); };
        vfWrap.append(inpVf, vfVal);
        mkField("Угол раскрытия V-флета (0–180°)", vfWrap);
      } else {
        tiltWrap.append(inpTiltRange, inpTiltNum);
        const wTilt = document.createElement("div");
        wTilt.innerHTML = "<label style='color:#a1a1aa;display:block;margin-bottom:3px;'>Наклон по вертикали (+вниз / −вверх, °)</label>";
        wTilt.appendChild(tiltWrap);
        inspector.appendChild(wTilt);
      }

            mkField("Высота (м)", inpH);
      const isFl = (l.type || "").toLowerCase().includes("импульс") || (l.type || "").toLowerCase().includes("вспыш");
      const isNat = (l.type || "").toLowerCase().includes("солнц") || (l.type || "").toLowerCase().includes("окно") || (l.type || "").toLowerCase().includes("небо");

      if (isFlagItem(l)) {
        // Для флага регулировка мощности не требуется
      } else if (isReflItem(l) || isNat) {
        const inpEvSld = document.createElement("input");
        inpEvSld.type = "range"; inpEvSld.min = isReflItem(l) ? "-2.0" : "-4.0"; inpEvSld.max = isReflItem(l) ? "2.0" : "4.0"; inpEvSld.step = "0.5";
        inpEvSld.value = Number(l.ev_offset || 0);
        const evLbl = document.createElement("span"); evLbl.style.cssText = "color:#38bdf8;font-weight:700;margin-left:6px;";
        evLbl.textContent = `${Number(inpEvSld.value) >= 0 ? "+" : ""}${Number(inpEvSld.value).toFixed(1)} EV`;
        inpEvSld.oninput = () => {
          l.ev_offset = Number(inpEvSld.value);
          evLbl.textContent = `${l.ev_offset >= 0 ? "+" : ""}${l.ev_offset.toFixed(1)} EV`;
          drawEditorCanvas();
        };
        const rowEv = document.createElement("div"); rowEv.style.cssText = "display:flex;align-items:center;";
        inpEvSld.style.flex = "1"; rowEv.append(inpEvSld, evLbl);
        mkField(isReflItem(l) ? "Поправка отражения (база −0.5 EV)" : "Яркость источника (EV)", rowEv);
      } else {
        const selNom = document.createElement("select");
        const nomList = isFl ? new Array(200, 300, 400, 500, 600, 1000, 1200) : new Array(60, 100, 150, 200, 300, 500, 600);
        const defNom = isFl ? 500 : 300;
        nomList.forEach(nv => {
          const op = document.createElement("option"); op.value = nv; op.textContent = isFl ? `${nv} Дж (Ws)` : `${nv} Вт (LED)`;
          if ((Number(l.nominal_power) || defNom) === nv) op.selected = true;
          selNom.appendChild(op);
        });
        selNom.onchange = () => { l.nominal_power = Number(selNom.value); drawEditorCanvas(); renderInspector(); };
        mkField(isFl ? "Номинал моноблока (Дж)" : "Номинал прибора (Вт)", selNom);

        // Инициализируем значения перед созданием ползунка
        computeLightPhysics(l);
        const inpPwrSld = document.createElement("input");
        inpPwrSld.type = "range";
        const pwrBadge = document.createElement("span");
        pwrBadge.style.cssText = "color:#4ade80;font-weight:700;margin-left:8px;min-width:68px;text-align:right;";

        if (isFl) {
          inpPwrSld.min = "5.0"; inpPwrSld.max = "10.0"; inpPwrSld.step = "0.5";
          inpPwrSld.value = Number(l.flash_stop ?? 8.0);
          pwrBadge.textContent = `${Number(inpPwrSld.value).toFixed(1)} ст.`;
          inpPwrSld.oninput = () => {
            l.flash_stop = Number(inpPwrSld.value);
            const p = computeLightPhysics(l);
            l.ev_offset = Math.round(Math.log2(Math.max(1e-4, p.relGain)) * 10) / 10;
            pwrBadge.textContent = `${l.flash_stop.toFixed(1)} ст.`;
            phCard.innerHTML = `<b style="color:#38bdf8;">Абсолютная фотометрия (1/d²):</b><br>• Энергия импульса: <b style="color:#4ade80;">${p.ws} Дж (${p.frac})</b><br>• На модели (${p.d3d.toFixed(2)} м): <b>f/${p.fStop.toFixed(1)}</b> · ${p.lux} лк`;
            drawEditorCanvas();
          };
        } else {
          inpPwrSld.min = "0"; inpPwrSld.max = "100"; inpPwrSld.step = "10";
          inpPwrSld.value = Number(l.dimmer_pct ?? 80);
          pwrBadge.textContent = `${inpPwrSld.value}%`;
          inpPwrSld.oninput = () => {
            l.dimmer_pct = Number(inpPwrSld.value);
            const p = computeLightPhysics(l);
            l.ev_offset = p.relGain > 1e-4 ? Math.round(Math.log2(p.relGain) * 10) / 10 : -7.0;
            pwrBadge.textContent = `${l.dimmer_pct}%`;
            phCard.innerHTML = `<b style="color:#38bdf8;">Абсолютная фотометрия (1/d²):</b><br>• Мощность LED: <b style="color:#4ade80;">${p.watts} Вт (${p.pct}%)</b><br>• На модели (${p.d3d.toFixed(2)} м): <b>${p.lux} лк</b> (f/${p.fStop.toFixed(1)})`;
            drawEditorCanvas();
          };
        }

        const rowSld = document.createElement("div"); rowSld.style.cssText = "display:flex;align-items:center;";
        inpPwrSld.style.flex = "1"; rowSld.append(inpPwrSld, pwrBadge);
        mkField(isFl ? "Мощность вспышки (стопы 5.0–10.0)" : "Диммер постоянного света (0–100%)", rowSld);

        const pInit = computeLightPhysics(l);
        const phCard = document.createElement("div");
        phCard.style.cssText = "background:#09090b;border:1px solid #3f3f46;border-radius:5px;padding:7px 9px;color:#e4e4e7;line-height:1.45;";
        phCard.innerHTML = isFl
          ? `<b style="color:#38bdf8;">Абсолютная фотометрия (1/d²):</b><br>• Энергия импульса: <b style="color:#4ade80;">${pInit.ws} Дж (${pInit.frac})</b><br>• На модели (${pInit.d3d.toFixed(2)} м): <b>f/${pInit.fStop.toFixed(1)}</b> · ${pInit.lux} лк`
          : `<b style="color:#38bdf8;">Абсолютная фотометрия (1/d²):</b><br>• Мощность LED: <b style="color:#4ade80;">${pInit.watts} Вт (${pInit.pct}%)</b><br>• На модели (${pInit.d3d.toFixed(2)} м): <b>${pInit.lux} лк</b> (f/${pInit.fStop.toFixed(1)})`;
        inspector.appendChild(phCard);
      }
      const inpC = document.createElement("input"); inpC.type = "color"; inpC.value = (l.color_hex?.startsWith("#")) ? l.color_hex : "#fff8ee"; inpC.oninput = () => { l.color_hex = inpC.value; drawEditorCanvas(); }; mkField("Температура (K) / Оттенок на круге (°)", inpC);
    } else if (selectedTarget?.kind === "prop" && state.studio.props && state.studio.props.at(selectedTarget.idx)) {
      const pr = state.studio.props.at(selectedTarget.idx), sp = PROP_SPECS[pr.kind] || PROP_SPECS.cube;
      inspector.innerHTML = `<div style="font-weight:700;color:#2dd4bf;border-bottom:1px solid #27272a;padding-bottom:4px;">Предмет: ${sp.label}</div>`;
      const inpRot = document.createElement("input"); inpRot.type = "number"; inpRot.min = -180; inpRot.max = 180; inpRot.value = pr.rot_deg || 0;
      inpRot.oninput = () => { pr.rot_deg = Math.round(Number(inpRot.value) || 0); drawEditorCanvas(); }; mkField("Поворот (° или тяните жёлтую точку)", inpRot);
      const inpW = document.createElement("input"); inpW.type = "number"; inpW.step = "0.1"; inpW.min = "0.2"; inpW.value = pr.w || sp.w;
      inpW.oninput = () => { pr.w = Math.max(0.1, Number(inpW.value)); drawEditorCanvas(); }; mkField("Ширина (м)", inpW);
      const inpD = document.createElement("input"); inpD.type = "number"; inpD.step = "0.1"; inpD.min = "0.05"; inpD.value = pr.d || sp.d;
      inpD.oninput = () => { pr.d = Math.max(0.05, Number(inpD.value)); drawEditorCanvas(); }; mkField("Глубина (м)", inpD);
      const inpH = document.createElement("input"); inpH.type = "number"; inpH.step = "0.1"; inpH.min = "0.01"; inpH.value = pr.h || sp.h;
      inpH.oninput = () => { pr.h = Math.max(0.01, Number(inpH.value)); drawEditorCanvas(); }; mkField("Высота (м — влияет на тень)", inpH);
      const inpCol = document.createElement("input"); inpCol.type = "color"; inpCol.value = pr.color || sp.col;
      inpCol.oninput = () => { pr.color = inpCol.value; drawEditorCanvas(); }; mkField("Цвет объекта", inpCol);
    } else if (selectedTarget?.kind === "camera") {
      inspector.innerHTML = `<div style="font-weight:700;color:#60a5fa;border-bottom:1px solid #27272a;padding-bottom:4px;">Камера</div>`;
      const inpF = document.createElement("input"); inpF.type = "number"; inpF.value = state.camera.focal_mm || 50; inpF.oninput = () => {
        const fNew = Math.max(14, Math.min(300, Number(inpF.value) || 50));
        state.camera.focal_mm = fNew;
        state.camera._focal_per_m = fNew / Math.max(0.35, Number(state.camera.distance_m) || 2.0);
        drawEditorCanvas();
      }; mkField("Фокусное (мм)", inpF);
      const inpIso = document.createElement("input"); inpIso.type = "number"; inpIso.step = "50"; inpIso.min = "50"; inpIso.value = state.camera.iso || 100;
      inpIso.oninput = () => { state.camera.iso = Math.max(25, Number(inpIso.value)); drawEditorCanvas(); };
      mkField("ISO камеры", inpIso);

      const inpAp = document.createElement("input"); inpAp.type = "number"; inpAp.step = "0.2"; inpAp.min = "1.2"; inpAp.max = "32"; inpAp.value = state.camera.key_aperture || 5.6;
      inpAp.oninput = () => { state.camera.key_aperture = Math.max(1.0, Number(inpAp.value)); drawEditorCanvas(); };
      mkField("Рабочая диафрагма (f/)", inpAp);
      const inpCd = document.createElement("input"); inpCd.type = "number"; inpCd.step = "0.1"; inpCd.value = state.camera.distance_m || 2.0; inpCd.oninput = () => {
        const dNew = Math.max(0.5, Number(inpCd.value));
        const mx = Number(state.studio.model_x_m) || 0, my = Number(state.studio.model_y_m) || 0;
        const dx = (Number(state.camera.x_m) || 0) - mx, dy = (Number(state.camera.y_m) || 2.0) - my;
        const dOld = Math.hypot(dx, dy) || 1;
        state.camera.x_m = Number((mx + (dx / dOld) * dNew).toFixed(2));
        state.camera.y_m = Number((my + (dy / dOld) * dNew).toFixed(2));
        state.camera.distance_m = dNew;
        drawEditorCanvas();
      }; mkField("Дистанция (м)", inpCd);
    } else if (selectedTarget?.kind === "atmo" || selectedTarget?.kind === "haze" || selectedTarget?.kind === "wind") {
      inspector.innerHTML = `<div style="font-weight:700;color:#38bdf8;border-bottom:1px solid #27272a;padding-bottom:4px;">Дым-машина и вентилятор (360°)</div>`;
      state.studio.atmosphere = state.studio.atmosphere || {};
      const atm = state.studio.atmosphere;
      atm.haze_obj = atm.haze_obj || { angle_deg: -115, distance_m: 2.2, aim_deg: 65 };
      atm.wind_obj = atm.wind_obj || { angle_deg: 55, distance_m: 1.7, aim_deg: -125 };

      const selHaze = document.createElement("select");
      new Array({ v: "none", l: "Выключена" }, { v: "light", l: "Лёгкая дымка" }, { v: "medium", l: "Средний дым" }, { v: "heavy", l: "Густой дым" }).forEach(o => {
        const el = document.createElement("option"); el.value = o.v; el.textContent = o.l; if ((atm.haze || "none") === o.v) el.selected = true; selHaze.appendChild(el);
      });
      selHaze.onchange = () => { atm.haze = selHaze.value; selectedTarget = { kind: "haze" }; drawEditorCanvas(); renderInspector(); };
      mkField("Дым-машина (хейзер)", selHaze);

      const inpHazeAim = document.createElement("input"); inpHazeAim.type = "number"; inpHazeAim.min = -180; inpHazeAim.max = 180; inpHazeAim.value = atm.haze_obj.aim_deg;
      inpHazeAim.oninput = () => { atm.haze_obj.aim_deg = Math.round(Number(inpHazeAim.value) || 0); drawEditorCanvas(); };
      mkField("Направление дым-машины (° или тяните жёлтую точку)", inpHazeAim);

      const selWind = document.createElement("select");
      new Array({ v: "none", l: "Выключен" }, { v: "light", l: "Лёгкий бриз" }, { v: "medium", l: "Средний ветер" }, { v: "strong", l: "Сильный поток" }).forEach(o => {
        const el = document.createElement("option"); el.value = o.v; el.textContent = o.l; if ((atm.wind || "none") === o.v) el.selected = true; selWind.appendChild(el);
      });
      selWind.onchange = () => { atm.wind = selWind.value; selectedTarget = { kind: "wind" }; drawEditorCanvas(); renderInspector(); };
      mkField("Вентилятор (скорость потока)", selWind);

      const inpWindAim = document.createElement("input"); inpWindAim.type = "number"; inpWindAim.min = -180; inpWindAim.max = 180; inpWindAim.value = atm.wind_obj.aim_deg;
      inpWindAim.oninput = () => { atm.wind_obj.aim_deg = Math.round(Number(inpWindAim.value) || 0); drawEditorCanvas(); };
      mkField("Направление вентилятора (° или тяните жёлтую точку)", inpWindAim);
    } else {
      inspector.innerHTML = `<div style="font-weight:700;color:#60a5fa;border-bottom:1px solid #27272a;padding-bottom:4px;">Модель, локация и фон</div>`;

      const selHair = document.createElement("select");
      new Array(
        { v: "bob", l: "Каре / Средние волосы" },
        { v: "long", l: "Длинные волосы" },
        { v: "short", l: "Короткая стрижка" },
        { v: "none", l: "Без волос (классический манекен)" }
      ).forEach(opt => {
        const o = document.createElement("option");
        o.value = opt.v; o.textContent = opt.l;
        if ((state.studio.hair_style || "bob") === opt.v) o.selected = true;
        selHair.appendChild(o);
      });
      selHair.onchange = () => { state.studio.hair_style = selHair.value; drawEditorCanvas(); };
      mkField("Причёска 3D-манекена", selHair);
      const selPose = document.createElement("select");
      new Array("стоя", "сидя", "лёжа").forEach(ps => { const o = document.createElement("option"); o.value = ps; o.textContent = ps; if ((state.studio.model_pose || "стоя") === ps) o.selected = true; selPose.appendChild(o); });
      selPose.onchange = () => { state.studio.model_pose = selPose.value; drawEditorCanvas(); };
      mkField("Поза модели (для проверки наложения на мебель)", selPose);
      

      const inpYaw = document.createElement("input"); inpYaw.type = "range"; inpYaw.min = -180; inpYaw.max = 180; inpYaw.step = 5; inpYaw.value = state.studio.model_yaw_deg || 0;
      inpYaw.oninput = () => { state.studio.model_yaw_deg = Number(inpYaw.value); drawEditorCanvas(); };
      mkField("Поворот головы модели (влево / вправо)", inpYaw);
      const MODEL_LABELS = {
        "european-woman-head.glb": "Европейская женщина",
        "european-man-head.glb": "Европейский мужчина",
        "african-woman-head.glb": "Африканская женщина",
        "african-man-head.glb": "Африканский мужчина",
        "east-asian-woman-head.glb": "Восточноазиатская женщина",
        "east-asian-man-head.glb": "Восточноазиатский мужчина",
        "bearded-man-head.glb": "Мужчина с бородой",
        "bald-male-head.glb": "Лысый мужчина",
        "elderly-man-bust.glb": "Пожилой мужчина (бюст)",
        "angry-woman-head.glb": "Эмоция: сердитая женщина",
        "crying-woman-head.glb": "Эмоция: плачущая женщина",
        "baby-head-model.glb": "Младенец (голова)"
      };
      const selModelFile = document.createElement("select");
      const selSkin = document.createElement("select");
      fetch("/studiolight/models").then(r => r.json()).then(d => {
        selModelFile.innerHTML = "";
        const diskFiles = (d.models || new Array()).map(fn => {
          const base = fn.split("/").pop();
          return { id: fn, label: MODEL_LABELS[base] || base };
        });
        const allItems = diskFiles.concat(new Array({ id: "none_2d", label: "Условная 2D-фигура (овалы)" }));
        if (!state.studio.model_file) {
          const saved = localStorage.getItem("sz_studio_model_file");
          const defEu = allItems.find(x => x.id.includes("european-woman-head"));
          state.studio.model_file = (saved && allItems.some(x => x.id === saved)) ? saved : (defEu ? defEu.id : allItems[0].id);
        }
        allItems.forEach(item => {
          const o = document.createElement("option"); o.value = item.id; o.textContent = item.label;
          if (state.studio.model_file === item.id) o.selected = true;
          selModelFile.appendChild(o);
        });
        if (window.Studio3DMesh && window.Studio3DMesh.selectModelFile && state.studio.model_file !== "none_2d") {
          window.Studio3DMesh.selectModelFile(state.studio.model_file, () => { render3DPreview(); requestAnimationFrame(() => render3DPreview()); });
        }
      }).catch(() => {});
      selModelFile.onchange = () => {
        const val = selModelFile.value;
        state.studio.model_file = val;
        try { localStorage.setItem("sz_studio_model_file", val); } catch(e) {}
        if (val.includes("african")) { state.studio.skin_tone = "af"; selSkin.value = "af"; }
        else if (val.includes("asian")) { state.studio.skin_tone = "as"; selSkin.value = "as"; }
        else if (val.includes("european") || val.includes("baby")) { state.studio.skin_tone = "eu"; selSkin.value = "eu"; }
        if (!window.Studio3DMesh) return;
        if (val === "none_2d") { window.Studio3DMesh.clearMesh(); render3DPreview(); }
        else {
          if (prevCvs.dataset.ctx === "2d") {
            const freshCvs = prevCvs.cloneNode(false);
            prevCvs.replaceWith(freshCvs);
            prevCvs = freshCvs;
          }
          window.Studio3DMesh.selectModelFile(val, () => {
            render3DPreview();
            requestAnimationFrame(() => render3DPreview());
          });
        }
      };
      mkField("3D-модель", selModelFile);

      new Array({ v: "eu", l: "Европейский (светлый)" }, { v: "tan", l: "Смуглый / Средиземноморский" }, { v: "as", l: "Азиатский (тёплый)" }, { v: "af", l: "Африканский (тёмный)" }).forEach(o => {
        const el = document.createElement("option"); el.value = o.v; el.textContent = o.l;
        if ((state.studio.skin_tone || "eu") === o.v) el.selected = true;
        selSkin.appendChild(el);
      });
      selSkin.onchange = () => { state.studio.skin_tone = selSkin.value; render3DPreview(); };
      mkField("Тон кожи модели", selSkin);

      const inpBg = document.createElement("input"); inpBg.value = state.studio.bg_type || ""; inpBg.oninput = () => { state.studio.bg_type = inpBg.value; }; mkField("Тип фона", inpBg);
      const inpBd = document.createElement("input"); inpBd.type = "number"; inpBd.step = "0.1"; inpBd.value = state.studio.model_to_bg_m || 2.5; inpBd.oninput = () => { state.studio.model_to_bg_m = Math.max(0.3, Number(inpBd.value)); drawEditorCanvas(); }; mkField("До фона (м)", inpBd);
    }
  }
  canvas.onmousedown = (e) => {
    const rect = canvas.getBoundingClientRect(), mx = (e.clientX - rect.left) * (canvas.width / rect.width), myPos = (e.clientY - rect.top) * (canvas.height / rect.height), cx = canvas.width / 2, my = canvas.height * 0.44;
    if (selectedTarget?.kind === "light" && state.lights.at(selectedTarget.idx)) {
      const selL = state.lights.at(selectedTarget.idx), sRad = (selL.angle_deg * Math.PI) / 180, slx = cx + Math.sin(sRad) * selL.distance_m * scale, sly = my + Math.cos(sRad) * selL.distance_m * scale;
      const { hx, hy } = getRotateHandlePos(selL, slx, sly, cx, my);
      if (Math.hypot(mx - hx, myPos - hy) <= 15) { dragTarget = { kind: "rotate", idx: selectedTarget.idx }; return; }
    }
    for (let i = state.lights.length - 1; i >= 0; i--) {
      const l = state.lights.at(i), rad = (l.angle_deg * Math.PI) / 180, lx = cx + Math.sin(rad) * l.distance_m * scale, ly = my + Math.cos(rad) * l.distance_m * scale;
      if (Math.hypot(mx - lx, myPos - ly) <= 22) { selectedTarget = { kind: "light", idx: i }; dragTarget = selectedTarget; drawEditorCanvas(); renderInspector(); return; }
    }
    const atmClick = state.studio.atmosphere || {};
    for (const k of new Array("haze", "wind")) {
      const lv = k === "haze" ? atmClick.haze : atmClick.wind;
      if (!lv || lv === "none") continue;
      const pInfo = getAtmoPos(k, cx, my, scale);
      if (selectedTarget?.kind === k && Math.hypot(mx - pInfo.hx, myPos - pInfo.hy) <= 15) { dragTarget = { kind: "rot_atmo", sub: k }; return; }
      if (Math.hypot(mx - pInfo.ax, myPos - pInfo.ay) <= 22) { selectedTarget = { kind: k }; dragTarget = selectedTarget; drawEditorCanvas(); renderInspector(); return; }
    }
    const curModX = cx + (Number(state.studio.model_x_m) || 0) * scale;
    const curModY = my + (Number(state.studio.model_y_m) || 0) * scale;
    const curYawR = (90 - (Number(state.studio.model_yaw_deg) || 0)) * Math.PI / 180;
    const curMhx = curModX + Math.cos(curYawR) * 44, curMhy = curModY + Math.sin(curYawR) * 44;
    if (Math.hypot(mx - curMhx, myPos - curMhy) <= 14) {
      selectedTarget = { kind: "model" }; dragTarget = { kind: "rot_model" }; drawEditorCanvas(); renderInspector(); return;
    }
    if (Math.hypot(mx - curModX, myPos - curModY) <= 24) {
      selectedTarget = { kind: "model" }; dragTarget = { kind: "model" }; drawEditorCanvas(); renderInspector(); return;
    }
    const curCamX = cx + (Number(state.camera.x_m) || 0) * scale;
    const curCamY = my + (state.camera.y_m != null ? Number(state.camera.y_m) : Number(state.camera.distance_m || 2.0)) * scale;
    if (Math.hypot(mx - curCamX, myPos - curCamY) <= 22) {
      selectedTarget = { kind: "camera" }; dragTarget = { kind: "camera" }; drawEditorCanvas(); renderInspector(); return;
    }
    const propsArr = state.studio.props || new Array();
    if (selectedTarget?.kind === "prop" && propsArr.at(selectedTarget.idx)) {
      const selP = propsArr.at(selectedTarget.idx), px = cx + (selP.x || 0) * scale, py = my + (selP.y || 0) * scale;
      const th = ((selP.rot_deg || 0) - 90) * Math.PI / 180, hx = px + Math.cos(th) * 44, hy = py + Math.sin(th) * 44;
      if (Math.hypot(mx - hx, myPos - hy) <= 14) { dragTarget = { kind: "rot_prop", idx: selectedTarget.idx }; return; }
    }
    for (let i = propsArr.length - 1; i >= 0; i--) {
      const pr = propsArr.at(i), b = getPropBox(pr), px = cx + b.x * scale, py = my + b.y * scale;
      if (Math.hypot(mx - px, myPos - py) <= Math.max(18, Math.max(b.hw, b.hd) * scale)) {
        selectedTarget = { kind: "prop", idx: i }; dragTarget = selectedTarget; drawEditorCanvas(); renderInspector(); return;
      }
    }
    if (Math.abs(mx - cx) <= 145 && Math.abs(myPos - (my - (state.studio.model_to_bg_m || 2.5) * scale)) <= 14) { selectedTarget = { kind: "bg" }; dragTarget = selectedTarget; drawEditorCanvas(); renderInspector(); return; }
  };

  canvas.onmousemove = (e) => {
    if (!dragTarget) return;
    const rect = canvas.getBoundingClientRect(), mx = (e.clientX - rect.left) * (canvas.width / rect.width), myPos = (e.clientY - rect.top) * (canvas.height / rect.height), m = toMeters(mx, myPos);
    if (dragTarget.kind === "rotate") {
      const l = state.lights.at(dragTarget.idx), rad = (l.angle_deg * Math.PI) / 180, lx = (canvas.width / 2) + Math.sin(rad) * l.distance_m * scale, ly = (canvas.height * 0.44) + Math.cos(rad) * l.distance_m * scale;
      l.aim_deg = Math.round(Math.atan2(mx - lx, -(myPos - ly)) * 180 / Math.PI); drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "light") {
      const l = state.lights.at(dragTarget.idx); l.distance_m = Math.max(0.4, Math.min(6.0, Number(Math.hypot(m.x, m.y).toFixed(2)))); l.angle_deg = Math.round(Math.atan2(m.x, m.y) * 180 / Math.PI); drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "rot_model") {
      const curModX = (canvas.width / 2) + (Number(state.studio.model_x_m) || 0) * scale;
      const curModY = (canvas.height * 0.44) + (Number(state.studio.model_y_m) || 0) * scale;
      let deg = Math.round(Math.atan2(mx - curModX, myPos - curModY) * 180 / Math.PI);
      deg = ((deg + 540) % 360) - 180;
      state.studio.model_yaw_deg = deg;
      drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "model") {
      state.studio.model_x_m = Math.max(-2.6, Math.min(2.6, Number(m.x.toFixed(2))));
      state.studio.model_y_m = Math.max(-1.8, Math.min(2.2, Number(m.y.toFixed(2))));
      const bgLineY = -(state.studio.model_to_bg_m || 2.5);
      if (state.studio.model_y_m < bgLineY + 0.35) state.studio.model_y_m = Number((bgLineY + 0.35).toFixed(2));
      drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "camera") {
      state.camera.x_m = Math.max(-2.8, Math.min(2.8, Number(m.x.toFixed(2))));
      state.camera.y_m = Math.max(-2.0, Math.min(2.6, Number(m.y.toFixed(2)))); if (state.camera._focal_per_m == null) state.camera._focal_per_m = (Number(state.camera.focal_mm) || 50) / Math.max(0.5, Number(state.camera.distance_m) || 2.0);
      drawEditorCanvas(); renderInspector();
      state.camera.distance_m = Math.max(0.6, Math.min(6.0, Number(Math.max(0.6, m.y).toFixed(2)))); drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "rot_atmo") {
      const pInfo = getAtmoPos(dragTarget.sub, canvas.width / 2, canvas.height * 0.44, scale);
      pInfo.obj.aim_deg = Math.round(Math.atan2(mx - pInfo.ax, -(myPos - pInfo.ay)) * 180 / Math.PI);
      drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "haze" || dragTarget.kind === "wind") {
      const pInfo = getAtmoPos(dragTarget.kind, canvas.width / 2, canvas.height * 0.44, scale);
      pInfo.obj.distance_m = Math.max(0.4, Math.min(6.0, Number(Math.hypot(m.x, m.y).toFixed(2))));
      pInfo.obj.angle_deg = Math.round(Math.atan2(m.x, m.y) * 180 / Math.PI);
      drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "rot_prop") {
      const pr = state.studio.props.at(dragTarget.idx), px = (canvas.width / 2) + (pr.x || 0) * scale, py = (canvas.height * 0.44) + (pr.y || 0) * scale;
      pr.rot_deg = Math.round(Math.atan2(mx - px, -(myPos - py)) * 180 / Math.PI); drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "prop") {
      const pr = state.studio.props.at(dragTarget.idx); pr.x = Number(m.x.toFixed(2)); pr.y = Number(m.y.toFixed(2)); drawEditorCanvas(); renderInspector();
    } else if (dragTarget.kind === "bg") {
      state.studio.model_to_bg_m = Math.max(0.4, Math.min(6.0, Number(Math.max(0.4, -m.y).toFixed(2)))); drawEditorCanvas(); renderInspector();
    }
  };
  window.addEventListener("mouseup", () => { dragTarget = null; });

  const addObj = (role, type, mod, col) => { state.lights.push({ id: state.lights.length + 1, role, type, modifier: mod, gel: null, angle_deg: 45, distance_m: 1.8, height_m: 2.0, ev_offset: -1.0, color_hex: col }); selectedTarget = { kind: "light", idx: state.lights.length - 1 }; drawEditorCanvas(); renderInspector(); };
  bAddLight.onclick = () => addObj("Заполняющий", "Импульсный свет", "софтбокс 60×90", "#fff8ee");
  bAddRef.onclick = () => addObj("Отражатель", "Отражатель", "белый", "#ffffff"); bAddFlag.onclick = () => addObj("Отражатель", "Флаг (чёрный)", "чёрный", "#111827");
  bAddWin.onclick = () => addObj("Рисующий", "Окно (естественный свет)", "окно с тюлем", "#bae6fd");
  bAddSun.onclick = () => addObj("Акцент", "Солнце", "прямое солнце", "#fde047");
  bDel.onclick = () => { if (selectedTarget?.kind === "light") { state.lights.splice(selectedTarget.idx, 1); state.lights.forEach((l, i) => l.id = i + 1); selectedTarget = state.lights.length > 0 ? { kind: "light", idx: 0 } : { kind: "camera" }; drawEditorCanvas(); renderInspector(); } else if (selectedTarget?.kind === "prop" && state.studio.props) { state.studio.props.splice(selectedTarget.idx, 1); selectedTarget = { kind: "bg" }; drawEditorCanvas(); renderInspector(); } };
  bLoadPreset.onclick = () => { const pData = SCHEME_PRESETS[selPreset.value]; if (!pData) return; state.studio = cloneData(pData.studio); state.camera = cloneData(pData.camera); state.lights = cloneData(pData.lights); selectedTarget = { kind: "light", idx: 0 }; drawEditorCanvas(); renderInspector(); };
  btnPng.onclick = () => { const a = document.createElement("a"); a.download = `lighting_scheme_${Date.now()}.png`; a.href = canvas.toDataURL("image/png"); a.click(); };
  btnJson.onclick = () => { const b = new Blob(new Array(JSON.stringify(state, null, 2)), { type: "application/json" }), u = URL.createObjectURL(b), a = document.createElement("a"); a.download = `lighting_scheme_${Date.now()}.json`; a.href = u; a.click(); URL.revokeObjectURL(u); };
  btnSave.onclick = () => { state.analysis = state.analysis || {}; state.analysis.confidence_pct = 100; state._manual_edited = true; if (jsonWidget) jsonWidget.value = JSON.stringify(state, null, 2); app.graph.setDirtyCanvas(true, true); overlay.remove(); };
  btnCancel.onclick = () => overlay.remove();

  drawEditorCanvas(); renderInspector();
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
        jsonWidget.computeSize = () => new Array(0, -4);
      }
      this.addWidget("button", "Открыть редактор схемы", null, () => { try { openStudioEditorModal(this, jsonWidget); } catch (err) { alert("Ошибка редактора: " + err.message + "\n" + err.stack); console.error(err); } });
      this.addWidget("button", "Сбросить к входу (AI)", null, () => { if (jsonWidget) jsonWidget.value = this._lastUpstreamJson || ""; });
      this.setSize(new Array(280, 95));
    };
    const onExecuted = nodeType.prototype.onExecuted;
    nodeType.prototype.onExecuted = function (message) {
      if (onExecuted) onExecuted.apply(this, arguments);
      const upList = message && message.upstream_json;
      if (upList && upList.length > 0) this._lastUpstreamJson = upList.at(0);
    };
  }
});