import math
import numpy as np
from PIL import Image, ExifTags

def extract_image_exif(image_path=None, pil_img=None):
    exif_out = {}
    raw_exif = None
    try:
        if pil_img is not None and hasattr(pil_img, "getexif"):
            raw_exif = pil_img.getexif()
        if (not raw_exif or len(raw_exif) == 0) and image_path:
            with Image.open(image_path) as im:
                raw_exif = im.getexif()
    except Exception:
        raw_exif = None

    if not raw_exif:
        return exif_out

    tag_map = {ExifTags.TAGS.get(k, k): v for k, v in raw_exif.items()}
    if "FocalLength" in tag_map:
        fl = tag_map["FocalLength"]
        exif_out["focal_mm"] = round(float(fl), 1) if not isinstance(fl, tuple) else round(fl[0] / max(1, fl[1]), 1)
    if "FNumber" in tag_map:
        fn = tag_map["FNumber"]
        exif_out["aperture"] = round(float(fn), 1) if not isinstance(fn, tuple) else round(fn[0] / max(1, fn[1]), 1)
    if "ExposureTime" in tag_map:
        et = tag_map["ExposureTime"]
        val = float(et) if not isinstance(et, tuple) else et[0] / max(1, et[1])
        exif_out["shutter"] = f"1/{int(round(1.0 / val))} с" if 0 < val < 0.5 else f"{round(val, 2)} с"
    if "ISOSpeedRatings" in tag_map:
        iso = tag_map["ISOSpeedRatings"]
        exif_out["iso"] = int(iso[0]) if isinstance(iso, (tuple, list)) else int(iso)
    return exif_out
def _get_face_priority_roi(arr, lin_lum):
    h, w, _ = arr.shape
    # Приоритетная зона лица: верхне-центральный прямоугольник + маска телесных оттенков
    fy1, fy2 = int(h * 0.14), int(h * 0.56)
    fx1, fx2 = int(w * 0.28), int(w * 0.72)
    face_box = lin_lum[fy1:fy2, fx1:fx2]
    rgb_box = arr[fy1:fy2, fx1:fx2]

    # Детекция телесного тона (R > G > B и умеренная насыщенность)
    r, g, b = rgb_box[:, :, 0], rgb_box[:, :, 1], rgb_box[:, :, 2]
    skin_mask = (r > 0.18) & (r > g) & (g > b * 0.85) & ((r - b) > 0.04)
    if np.sum(skin_mask) > (face_box.size * 0.08):
        # Взвешиваем: 78% приоритет пикселей лица, 22% общая зона головы
        w_map = np.where(skin_mask, 1.0, 0.28).astype(np.float32)
        return face_box, w_map
    return face_box, np.ones_like(face_box, dtype=np.float32)

def analyze_image_cv_cues(image_tensor, image_path=None):
    arr = image_tensor[0].detach().cpu().numpy() if hasattr(image_tensor, "detach") else np.asarray(image_tensor[0])
    arr = np.clip(arr, 0.0, 1.0).astype(np.float32)
    h, w, _ = arr.shape

    # Линейная светимость (Rec.709)
    lin = np.power(arr, 2.2)
    lum = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]

    # Приоритет лица (Face-Priority) для вычисления схемы света
    y1, y2 = int(h * 0.14), int(h * 0.56)
    x1, x2 = int(w * 0.28), int(w * 0.72)
    center, f_weights = _get_face_priority_roi(arr, lum)
    mid_x = center.shape[1] // 2
    mid_y = center.shape[0] // 2

    l_left = float(np.average(center[:, :mid_x], weights=f_weights[:, :mid_x])) + 1e-4
    l_right = float(np.average(center[:, mid_x:], weights=f_weights[:, mid_x:])) + 1e-4
    lr_ev = round(math.log2(l_left / l_right), 2)

    l_top = float(np.average(center[:mid_y, :], weights=f_weights[:mid_y, :])) + 1e-4
    l_bot = float(np.average(center[mid_y:, :], weights=f_weights[mid_y:, :])) + 1e-4
    tb_ev = round(math.log2(l_top / l_bot), 2)

    # Контраст и резкость теней (градиент)
    p95 = float(np.percentile(center, 95)) + 1e-4
    p15 = float(np.percentile(center, 15)) + 1e-4
    contrast_ev = round(math.log2(p95 / p15), 2)

    gy, gx = np.gradient(center)
    grad_mag = np.hypot(gx, gy)
    edge_sharpness = float(np.percentile(grad_mag, 92)) / (float(np.mean(center)) + 0.05)

    # Анализ фона (верхние углы)
    bg_mask = np.ones_like(lum, dtype=bool)
    bg_mask[int(h * 0.15):int(h * 0.90), int(w * 0.20):int(w * 0.80)] = False
    l_bg = float(np.mean(lum[bg_mask])) + 1e-4
    l_subj = float(np.mean(center)) + 1e-4
    bg_ev = round(math.log2(l_bg / l_subj), 2)

    # Оценка баланса белого и насыщенных цветных источников
    mean_rgb = np.mean(arr[y1:y2, x1:x2], axis=(0, 1))
    warmth = float(mean_rgb[0] - mean_rgb[2])
    est_k = int(max(2800, min(7500, round((5500 - warmth * 2600) / 100) * 100)))
    max_c = np.max(arr, axis=2)
    min_c = np.min(arr, axis=2)
    sat = np.where(max_c > 0.15, (max_c - min_c) / (max_c + 1e-5), 0.0)
    has_colored_gel = float(np.percentile(sat, 95)) > 0.52

    side_hint = "Слева (отрицательный angle_deg)" if lr_ev > 0.25 else ("Справа (положительный angle_deg)" if lr_ev < -0.25 else "По центру / симметрично (около 0°)")
    hard_hint = "Жёсткий направленный свет (узкая насадка / рефлектор / солнце)" if edge_sharpness > 0.42 else ("Мягкий рассеянный свет (крупный софтбокс / октобокс / окно)" if edge_sharpness < 0.24 else "Средне-мягкий студийный свет")
    bg_hint = "Яркий пересвеченный фон / циклорама (нужен отдельный свет на фон)" if bg_ev > 0.5 else ("Тёмный фон с глубоким спадом" if bg_ev < -1.1 else "Фон освещён умеренно")

    exif = extract_image_exif(image_path=image_path)
    lines = [
        "=== ФАКТИЧЕСКИЕ ЗАМЕРЫ КАДРА (CV-АНАЛИЗ) ===",
        f"- Направление рисующего света (приоритет лица): {side_hint} (перепад Лево/Право: {lr_ev:+.2f} EV).",
        f"- Вертикальный градиент (Верх/Низ): {tb_ev:+.2f} EV ({'свет сверху' if tb_ev > 0.2 else 'нижний/уровневый свет'}).",
        f"- Контраст светотени (P95/P15): {contrast_ev:.2f} EV | Характер границ теней: {hard_hint}.",
        f"- Яркость фона относительно модели: {bg_ev:+.2f} EV ({bg_hint}).",
        f"- Баланс оттенка: ~{est_k} K | Наличие цветных/RGB источников: {'ДА (есть насыщенные цветные блики)' if has_colored_gel else 'НЕТ (нейтральный/температурный свет)'}."
    ]
    if exif:
        ap = float(exif.get("aperture", 0) or 0)
        iso = int(exif.get("iso", 0) or 0)
        sh_str = str(exif.get("shutter", ""))
        sh_val = 0.0
        if "/" in sh_str:
            try:
                num, den = sh_str.replace("с", "").strip().split("/")
                sh_val = float(num) / max(1.0, float(den))
            except Exception:
                pass
        if ap >= 5.6 and (iso == 0 or iso <= 250) and (sh_val == 0.0 or (1/320 <= sh_val <= 1/100)):
            src_verdict = "ИМПУЛЬСНЫЙ СВЕТ (закрытая диафрагма f/5.6+, выдержка синхронизации, низкое ISO)"
        elif (0 < ap <= 4.0) or iso >= 400 or (sh_val > 1/80):
            src_verdict = "ПОСТОЯННЫЙ СВЕТ / LED (открытая диафрагма <= f/4.0 или высокое ISO/длинная выдержка)"
        else:
            src_verdict = "Смешанный или студийный свет (уточнить по бликам)"
        lines.append(f"- Метаданные EXIF снимка: фокусное {exif.get('focal_mm', '?')} мм, диафрагма f/{exif.get('aperture', '?')}, выдержка {exif.get('shutter', '?')}, ISO {exif.get('iso', '?')}.")
        lines.append(f"- Фотометрический тип приборов по EXIF: {src_verdict}.")
    else:
        lines.append(f"- Фотометрический тип приборов по контрасту: {'ИМПУЛЬСНЫЙ СВЕТ (высокий контраст и резкий спад)' if contrast_ev >= 2.8 and not has_colored_gel else 'ПОСТОЯННЫЙ СВЕТ / LED (мягкий градиент или цветные акценты)'}.")
    return "\n".join(lines), exif
def verify_scheme_against_reference(data, image_tensor):
    arr = image_tensor[0].detach().cpu().numpy() if hasattr(image_tensor, "detach") else np.asarray(image_tensor[0])
    arr = np.clip(arr, 0.0, 1.0).astype(np.float32)
    h, w, _ = arr.shape
    lin = np.power(arr, 2.2)
    lum = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]

    center = lum[int(h * 0.18):int(h * 0.82), int(w * 0.22):int(w * 0.78)]
    mid_x = center.shape[1] // 2
    ref_lr_ev = math.log2((float(np.mean(center[:, :mid_x])) + 1e-4) / (float(np.mean(center[:, mid_x:])) + 1e-4))

    bg_mask = np.ones_like(lum, dtype=bool)
    bg_mask[int(h * 0.15):int(h * 0.90), int(w * 0.20):int(w * 0.80)] = False
    ref_bg_ev = math.log2((float(np.mean(lum[bg_mask])) + 1e-4) / (float(np.mean(center)) + 1e-4))

    lights = data.get("lights") or []
    warnings = data.setdefault("validation", {}).setdefault("warnings", [])
    score = 100

    key_l = next((l for l in lights if "рисующ" in str(l.get("role", "")).lower()), lights[0] if lights else None)
    if key_l:
        ang = float(key_l.get("angle_deg", 0))
        # Проверка знака стороны рисующего света против референса (ref_lr_ev > 0 => свет слева => angle_deg < 0)
        if ref_lr_ev > 0.35 and ang > 12:
            key_l["angle_deg"] = -int(abs(ang))
            warnings.append(f"Сверка с референсом: ключевой свет перенесён налево ({key_l['angle_deg']:+d}°) по градиенту лица ({ref_lr_ev:+.2f} EV).")
            score -= 12
        elif ref_lr_ev < -0.35 and ang < -12:
            key_l["angle_deg"] = int(abs(ang))
            warnings.append(f"Сверка с референсом: ключевой свет перенесён направо ({key_l['angle_deg']:+d}°) по градиенту лица ({ref_lr_ev:+.2f} EV).")
            score -= 12

    # Если фон на референсе глубоко тёмный, убираем лишнюю подсветку фона
    if ref_bg_ev < -1.15:
        before_cnt = len(lights)
        lights = [l for l in lights if "фон" not in str(l.get("role", "")).lower()]
        if len(lights) < before_cnt:
            data["lights"] = lights
            warnings.append(f"Сверка с референсом: убран фоновый свет (фон на фото тёмный: {ref_bg_ev:+.2f} EV).")
            score -= 10

    # Проверка по отбрасываемой тени модели на фоне/полу (тень всегда противоположна рисующему свету)
    sh_band = lum[int(h * 0.25):int(h * 0.85), :]
    bg_ref_l = float(np.percentile(lum[bg_mask], 70)) + 1e-4
    left_strip = sh_band[:, int(w * 0.08):int(w * 0.28)]
    right_strip = sh_band[:, int(w * 0.72):int(w * 0.92)]
    l_dark_ratio = float(np.mean(left_strip < bg_ref_l * 0.58))
    r_dark_ratio = float(np.mean(right_strip < bg_ref_l * 0.58))
    has_cast_shadow = max(l_dark_ratio, r_dark_ratio) > 0.22 and abs(l_dark_ratio - r_dark_ratio) > 0.12

    if key_l and has_cast_shadow:
        ang = float(key_l.get("angle_deg", 0))
        # Тень слева от модели (l_dark_ratio > r_dark_ratio) => рисующий свет справа (angle_deg > 0)
        if l_dark_ratio > r_dark_ratio and ang < -10:
            key_l["angle_deg"] = int(abs(ang))
            warnings.append(f"Проверка по тени модели: тень падает влево -> рисующий свет перенесён направо ({key_l['angle_deg']:+d}°).")
            score -= 10
        elif r_dark_ratio > l_dark_ratio and ang > 10:
            key_l["angle_deg"] = -int(abs(ang))
            warnings.append(f"Проверка по тени модели: тень падает вправо -> рисующий свет перенесён налево ({key_l['angle_deg']:+d}°).")
            score -= 10
        else:
            warnings.append(f"Проверка по тени модели: направление тени ({'влево' if l_dark_ratio > r_dark_ratio else 'вправо'}) подтверждает позицию рисующего света.")

    data.setdefault("analysis", {})["reference_match_pct"] = max(60, score)
    return data
def compute_photometric_evs(data, image_tensor):
    if data.get("_manual_edited"):
        return data
    lights = data.get("lights") or []
    if not lights:
        return data

    arr = image_tensor[0].detach().cpu().numpy() if hasattr(image_tensor, "detach") else np.asarray(image_tensor[0])
    arr = np.clip(arr, 0.0, 1.0).astype(np.float32)
    h, w, _ = arr.shape
    lin = np.power(arr, 2.2)
    lum = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]

    face_box, f_weights = _get_face_priority_roi(arr, lum)
    mid_x = face_box.shape[1] // 2
    left_lum = float(np.percentile(face_box[:, :mid_x], 85)) + 1e-4
    right_lum = float(np.percentile(face_box[:, mid_x:], 85)) + 1e-4

    # Освещённая сторона лица (рисующий = 0.0 EV) и теневая сторона (заполняющий)
    if left_lum >= right_lum:
        l_key = left_lum
        l_shadow = float(np.percentile(face_box[:, mid_x:], 30)) + 1e-4
    else:
        l_key = right_lum
        l_shadow = float(np.percentile(face_box[:, :mid_x], 30)) + 1e-4

    fill_ev = max(-6.5, min(-0.3, round(math.log2(l_shadow / l_key), 1)))

    # Контурная зона (края головы и плеч) для контрового / на волосы
    rim_band = lum[int(h * 0.12):int(h * 0.65), int(w * 0.18):int(w * 0.82)]
    l_rim = float(np.percentile(rim_band, 96)) + 1e-4
    rim_ev = max(-5.0, min(4.5, round(math.log2(l_rim / l_key), 1)))

    # Фоновая зона
    bg_mask = np.ones_like(lum, dtype=bool)
    bg_mask[int(h * 0.14):int(h * 0.90), int(w * 0.20):int(w * 0.80)] = False
    l_bg = float(np.percentile(lum[bg_mask], 65)) + 1e-4
    bg_ev = max(-7.0, min(4.0, round(math.log2(l_bg / l_key), 1)))

    key_l = next((l for l in lights if "рисующ" in str(l.get("role", "")).lower()), lights[0])
    key_d = max(0.4, float(key_l.get("distance_m", 1.8)))

    for l in lights:
        if l is key_l:
            l["ev_offset"] = 0.0
            continue
        role = str(l.get("role", "")).lower()
        lt = str(l.get("type", "")).lower()
        dist = max(0.4, float(l.get("distance_m", 1.8)))
        # Поправка на расстояние по закону обратных квадратов относительно ключевого
        dist_corr = round(2.0 * math.log2(key_d / dist), 1)
        cur_ev = float(l.get("ev_offset", 0.0))

        # Если VLM оставила 0.0 (не вычислила разницу), рассчитываем из фотометрии зон + геометрии
        if abs(cur_ev) < 0.05:
            if "отражатель" in lt or "флаг" in lt or "v-флет" in lt:
                calc = -4.5 if "флаг" in lt else max(-3.5, min(-0.8, fill_ev - 0.4))
            elif "заполн" in role:
                calc = fill_ev
            elif "контро" in role or "волос" in role:
                calc = rim_ev if abs(rim_ev) >= 0.2 else round(0.5 + dist_corr * 0.5, 1)
            elif "фон" in role:
                calc = bg_ev
            else:
                calc = round(max(-6.0, min(6.0, fill_ev * 0.6 + dist_corr)), 1)
            l["ev_offset"] = round(max(-7.0, min(7.0, calc)), 1)
        else:
            l["ev_offset"] = round(max(-7.0, min(7.0, cur_ev)), 1)

    return data