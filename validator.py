import math
import json

COMPAT_RULES = [
    (("флаг",), ["чёрный", "без насадки"]),
    (("v-флет",), ["белый", "чёрный", "без насадки"]),
    (("отражатель", "рассеиватель", "зеркало"), ["белый", "серебро", "золото", "чёрный", "без насадки"]),
    (("солнц", "sun"), ["прямое солнце", "без насадки"]),
    (("небо", "sky"), ["открытое небо", "без насадки"]),
    (("окно", "window"), ["Окно с переплётом", "Жалюзи", "Широкие ставни", "Арочное окно", "Круглое окно-роза", "окно с тюлем", "без насадки"]),
    (("меч", "кольц", "лампа в кадре", "свеча", "гирлянд"), ["без насадки"]),
    (("гобо",), ["Жалюзи", "Широкие ставни", "Окно с переплётом", "Арочное окно", "Круглое окно-роза", "Решётка-ромбы", "Листва", "Блики воды", "Пятна света", "Точки", "без насадки"]),
    (("накамерн",), ["без насадки", "Софтбокс 40×60", "Софтбокс 60×90", "Зонт на просвет", "Зонт белый на отражение", "Зонт серебряный на отражение", "Тубус", "Рефлектор с сотами"]),
]

FORBIDDEN_FOR_ACTIVE = (
    "окно с тюлем", "прямое солнце", "открытое небо",
    "белый", "серебро", "серебряный", "золото", "золотой", "чёрный"
)

PASSIVE_SOURCE_TYPES = ("отражатель", "флаг", "v-флет", "рассеиватель", "зеркало")
NO_GEL_SOURCE_TYPES = ("отражатель", "флаг", "v-флет", "рассеиватель", "зеркало", "окно", "солнц", "небо")

def get_allowed_modifiers(l_type):
    lt = (l_type or "").lower()
    for keys, allowed in COMPAT_RULES:
        if any(k in lt for k in keys):
            return allowed
    return None
def _calc_occlusion_prob(ang, dist, h_m, mod, ltype, cam_dist, focal_mm):
    if dist >= cam_dist + 0.25 or abs(ang) > 45:
        return 0.0, 18
    md = (mod or "").lower()
    lt = (ltype or "").lower()
    half_w = 0.75 if any(k in md for k in ("150", "180", "210", "120")) else (0.45 if any(k in md or k in lt for k in ("софт", "окто", "стрип", "зонт", "отражатель", "флаг", "v-флет")) else 0.22)
    fov_half = math.atan(18.0 / max(14.0, float(focal_mm or 50)))
    corridor_half_w = max(0.32, dist * math.tan(fov_half) * 0.55) + half_w
    safe_ang = int(math.ceil(math.degrees(math.atan2(corridor_half_w, max(0.4, dist))))) + 4
    safe_ang = max(16, min(42, safe_ang))
    lat_offset = abs(dist * math.sin(math.radians(ang)))
    if lat_offset >= corridor_half_w:
        return 0.0, safe_ang
    h_prob = 1.0 if h_m < 2.15 else (0.45 if h_m < 2.35 else 0.0)
    lat_prob = 1.0 - (lat_offset / max(0.1, corridor_half_w))
    return round(lat_prob * h_prob, 2), safe_ang

def normalize_ev_to_key(lights):
    if not lights:
        return
    # Находим рисующий источник (или самый яркий активный прибор) и берём его за 0.0 EV
    key_l = next((l for l in lights if "рисующ" in str(l.get("role", "")).lower()), None)
    if key_l is None:
        active = [l for l in lights if not any(k in str(l.get("type", "")).lower() for k in PASSIVE_SOURCE_TYPES)]
        key_l = max(active, key=lambda x: float(x.get("ev_offset", 0.0))) if active else lights[0]
    base_ev = float(key_l.get("ev_offset", 0.0))
    for l in lights:
        rel = round(float(l.get("ev_offset", 0.0)) - base_ev, 1)
        l["ev_offset"] = max(-7.0, min(7.0, rel))

def enforce_scene_mode_consistency(data):
    studio = data.get("studio") or {}
    st_low = str(studio.get("scene_type", "")).lower()
    lights = list(data.get("lights") or [])
    if not lights:
        return

    key_l = next((l for l in lights if "рисующ" in str(l.get("role", "")).lower()), lights[0])
    bg_low = str(studio.get("bg_type", "")).lower()

    if "улиц" in st_low or "солнц" in st_low or "интерьер" in st_low or "окн" in st_low:
        is_sun = "улиц" in st_low or "солнц" in st_low
        if "бумаж" in bg_low or "циклорам" in bg_low:
            studio["bg_type"] = "Улица / открытое пространство" if is_sun else "Интерьер помещения"
        key_l["type"] = "Солнце" if is_sun else "Окно (естественный свет)"
        key_l["modifier"] = "без насадки" if is_sun else "Окно с переплётом"
        key_l["gel"] = None

        kept = []
        for l in lights:
            lt_low = str(l.get("type", "")).lower()
            is_nat_or_pas = any(k in lt_low for k in ("солнц", "окн", "небо", "отражатель", "флаг", "v-флет", "рассеиватель"))
            if l is key_l or is_nat_or_pas:
                kept.append(l)
            elif "заполн" in str(l.get("role", "")).lower():
                l["type"] = "Отражатель"
                l["modifier"] = "белый"
                l["gel"] = None
                kept.append(l)
            elif float(l.get("ev_offset", 0.0)) > 0.3:
                kept.append(l)
        data["lights"] = kept

    elif "ноч" in st_low or "неон" in st_low:
        if "бел" in bg_low or "светл" in bg_low:
            studio["bg_type"] = "Тёмный ночной фон"
        neon_cols = ["#ff2d95", "#2ad4c8", "#2f6bff", "#a259ff"]
        for i, l in enumerate(lights):
            lt_low = str(l.get("type", "")).lower()
            if any(k in lt_low for k in PASSIVE_SOURCE_TYPES):
                continue
            if "импульс" in lt_low or "вспышк" in lt_low:
                mod_low = str(l.get("modifier", "")).lower()
                if "стрип" in mod_low or "без насадки" in mod_low:
                    l["type"] = "Световой меч"
                    l["modifier"] = "без насадки"
                elif "софт" in mod_low or "окто" in mod_low:
                    l["type"] = "LED-панель"
                else:
                    l["type"] = "Постоянный свет"
            if str(l.get("color_hex", "")).lower() in ("#fff8ee", "#ffffff", "#f0f9ff", ""):
                l["color_hex"] = neon_cols[i % len(neon_cols)]

def enforce_single_sun_rule(data):
    lights = data.get("lights") or []
    if not lights:
        return
    st_low = str((data.get("studio") or {}).get("scene_type", "")).lower()
    warnings = data.setdefault("validation", {}).setdefault("warnings", [])
    suns = [l for l in lights if "солнц" in str(l.get("type", "")).lower() or "sun" in str(l.get("type", "")).lower()]
    if len(suns) <= 1:
        return

    # Оставляем одно главное Солнце (рисующее или с максимальным EV), остальные переводим в отражатель / заполнение
    primary_sun = next((s for s in suns if "рисующ" in str(s.get("role", "")).lower()), max(suns, key=lambda x: float(x.get("ev_offset", 0.0))))
    converted = []
    for s in suns:
        if s is primary_sun:
            continue
        if "улиц" in st_low or "интерьер" in st_low or "окн" in st_low or "заполн" in str(s.get("role", "")).lower():
            s["type"] = "Отражатель"
            s["role"] = "Отражатель"
            s["modifier"] = "белый"
        else:
            s["type"] = "Постоянный свет"
            s["modifier"] = "без насадки"
        s["gel"] = None
        converted.append(f"№{s.get('id')} -> {s['type']}")

    if converted:
        warnings.append(f"Проверка природы света: в сцене не может быть более одного «Солнца» ({', '.join(converted)}).")

def normalize_and_validate_scheme(data, auto_sync_passive=False, resolve_occlusion=False):
    if not isinstance(data, dict):
        data = {}
    studio = data.setdefault("studio", {})
    studio.setdefault("scene_type", "Студия")
    studio.setdefault("width_m", 8); studio.setdefault("length_m", 6)
    studio.setdefault("bg_type", "Бумажный фон")
    studio["model_to_bg_m"] = max(0.3, float(studio.get("model_to_bg_m", 2.5)))
    studio.setdefault("model_pose", "стоя"); studio.setdefault("face_height_m", 1.6)

    camera = data.setdefault("camera", {})
    focal = float(camera.setdefault("focal_mm", 50))
    cam_dist = max(0.4, float(camera.get("distance_m", 2.0)))
    camera["distance_m"] = cam_dist
    camera.setdefault("height_m", 1.5); camera.setdefault("key_aperture", 8.0)
    camera.setdefault("aperture_range", "f/8"); camera.setdefault("shutter", "1/160 с")

    clean_lights, warnings = [], []
    for idx, item in enumerate(data.get("lights") or [], start=1):
        if not isinstance(item, dict):
            continue
        l = dict(item); l["id"] = idx
        ltype = str(l.get("type") or "Импульсный свет").strip()
        lt_low = ltype.lower()
        is_passive = any(k in lt_low for k in PASSIVE_SOURCE_TYPES)
        role = "Отражатель" if is_passive else str(l.get("role") or "Рисующий").strip()
        if not is_passive and ("отражатель" in role.lower() or "флаг" in role.lower()):
            role = "Заполняющий" if idx > 1 else "Рисующий"
        mod = str(l.get("modifier") or "без насадки").strip()
        allowed_list = get_allowed_modifiers(ltype)
        if allowed_list is not None and not any(a.lower() == mod.lower() for a in allowed_list):
            mod = "без насадки"
        elif allowed_list is None and mod.lower() in FORBIDDEN_FOR_ACTIVE:
            mod = "без насадки"
        if any(k in lt_low for k in NO_GEL_SOURCE_TYPES) and l.get("gel"):
            l["gel"] = None

        ang = int(round(float(l.get("angle_deg", 0))))
        dist = max(0.3, float(l.get("distance_m", 1.8)))
        h_m = max(0.1, float(l.get("height_m", 2.0)))

        prob, safe_ang = _calc_occlusion_prob(ang, dist, h_m, mod, ltype, cam_dist, focal)
        if prob >= 0.55:
            if resolve_occlusion:
                if abs(ang) <= 4 and not is_passive:
                    new_h = max(2.35, round(h_m + 0.65, 2))
                    warnings.append(f"Поз. №{idx} ({ltype}): перекрытие камеры ({int(prob*100)}%) -> пересчёт высоты на {new_h} м (журавль).")
                    h_m = new_h
                else:
                    sign = -1 if ang < 0 else 1
                    new_ang = sign * safe_ang
                    warnings.append(f"Поз. №{idx} ({ltype}): перекрытие камеры ({int(prob*100)}%) -> азимут пересчитан с {ang:+d}° на {new_ang:+d}°.")
                    ang = new_ang
            else:
                warnings.append(f"Поз. №{idx} ({ltype}, {ang:+d}°, {dist:.1f} м) перекрывает обзор камеры ({int(prob*100)}%)!")

        l.update({"role": role, "type": ltype, "modifier": mod, "angle_deg": ang, "distance_m": dist, "height_m": h_m, "ev_offset": float(l.get("ev_offset", 0.0))})
        if not str(l.get("color_hex") or "").startswith("#"):
            l["color_hex"] = "#111827" if "флаг" in lt_low else ("#ffffff" if is_passive else "#fff8ee")
        clean_lights.append(l)

    if not data.get("_manual_edited"): normalize_ev_to_key(clean_lights)
    for l in clean_lights: l["ev_offset"] = round(max(-7.0, min(7.0, float(l.get("ev_offset", 0.0)))), 1)
    # Отражатель: не прямой источник, отражает падающий поток с ослаблением -0.5 EV
    active_srcs = [x for x in clean_lights if not any(k in str(x.get("type", "")).lower() for k in PASSIVE_SOURCE_TYPES)]
    for l in clean_lights:
        if "отражатель" in str(l.get("type", "")).lower() and not data.get("_manual_edited"):
            if not active_srcs:
                l["ev_offset"] = -7.0
            else:
                r_ang = math.radians(float(l.get("angle_deg", 0)))
                r_dist = max(0.3, float(l.get("distance_m", 1.2)))
                rx, ry = math.sin(r_ang) * r_dist, math.cos(r_ang) * r_dist
                inc_i = 0.0
                for s in active_srcs:
                    s_ang = math.radians(float(s.get("angle_deg", 0)))
                    s_dist = max(0.3, float(s.get("distance_m", 1.8)))
                    sx, sy = math.sin(s_ang) * s_dist, math.cos(s_ang) * s_dist
                    d_sr = max(0.35, math.hypot(rx - sx, ry - sy))
                    inc_i += (2.0 ** float(s.get("ev_offset", 0.0))) * min(2.0, ((s_dist / d_sr) ** 2) * ((1.2 / r_dist) ** 2)) * 0.65
                l["ev_offset"] = round(max(-7.0, min(7.0, (math.log2(inc_i) - 0.5) if inc_i > 1e-4 else -7.0)), 1)
    data["lights"] = clean_lights
    data["validation"] = {"scheme_lights_count": len(clean_lights), "all_present_in_checklist": True, "warnings": warnings}
    return data
import colorsys

def format_light_color_ru(color_hex, gel=None):
    if gel and str(gel).strip().lower() not in ("none", "null", "без фильтра", ""):
        g = str(gel).strip().lower()
        gel_names = {
            "cto": "тёплый оранжево-янтарный (CTO)",
            "1/2 cto": "полутёплый персиково-янтарный (1/2 CTO)",
            "1/4 cto": "лёгкий тёплый кремовый (1/4 CTO)",
            "ctb": "холодный голубой (CTB)",
            "1/2 ctb": "полухолодный светло-голубой (1/2 CTB)",
            "plus green": "зелёный (Plus Green)",
            "minus green": "пурпурно-розовый (Minus Green)",
        }
        for k, v in gel_names.items():
            if k in g:
                return f"гель: {v}"
        return f"гель: ближайший цвет — {gel}"

    hx = str(color_hex or "#fff8ee").lstrip("#")
    if len(hx) != 6:
        return "дневной свет ~5500 K"
    try:
        r, g, b = int(hx[0:2], 16) / 255.0, int(hx[2:4], 16) / 255.0, int(hx[4:6], 16) / 255.0
    except Exception:
        return "дневной свет ~5500 K"

    h, l, s = colorsys.rgb_to_hls(r, g, b)
    deg = int(round(h * 360)) % 360

    # Если насыщенность низкая — это белый свет с цветовой температурой в Кельвинах
    if s < 0.28 or l > 0.90:
        warmth = r - b
        kelvin = int(round(5500 - warmth * 2600))
        kelvin = max(2700, min(7500, (kelvin // 100) * 100))
        tone = "тёплый свет" if kelvin <= 3800 else ("холодный дневной свет" if kelvin >= 6000 else "нейтральный дневной свет")
        return f"{tone} ~{kelvin} K"

    sectors = [(15, "красный"), (45, "оранжевый"), (70, "жёлтый"), (155, "зелёный"), (195, "бирюзовый"), (255, "синий"), (295, "фиолетовый"), (340, "пурпурный"), (361, "красный")]
    sec_name = next((name for lim, name in sectors if deg < lim), "красный")
    return f"цветной свет: {deg}° цветового круга ({sec_name})"
def _parse_shutter_sec(sh_str):
    s = str(sh_str or "").lower().replace("с", "").replace("s", "").strip()
    if "/" in s:
        try:
            a, b = s.split("/", 1)
            return float(a) / max(1.0, float(b))
        except Exception:
            return 1.0 / 160.0
    try:
        return float(s)
    except Exception:
        return 1.0 / 160.0

def enforce_aperture_light_type(data):
    cam = data.get("camera") or {}
    ap = float(cam.get("key_aperture", 8.0) or 8.0)
    sh_sec = _parse_shutter_sec(cam.get("shutter", "1/160 с"))
    notes = str(cam.get("notes", "")).lower()
    warnings = data.setdefault("validation", {}).setdefault("warnings", [])

    is_open_aperture = ap <= 4.0
    # Закрытая диафрагма (>= f/5.6) + короткая выдержка (<= 1/125 с): слабый постоянный свет отсекается экспозицией
    is_flash_exposure = (ap >= 5.6 and sh_sec <= (1.0 / 120.0) and "постоян" not in notes)

    lights = list(data.get("lights") or [])
    filtered = []
    removed_const = []

    for l in lights:
        lt = str(l.get("type", ""))
        lt_low = lt.lower()
        is_passive = any(k in lt_low for k in ("отражатель", "флаг", "v-флет", "рассеиватель", "окно", "солнц", "небо"))
        if is_passive:
            filtered.append(l)
            continue

        is_const_type = any(k in lt_low for k in ("постоян", "led", "лампа", "свеча", "гирлянд", "кольцевой свет"))
        if is_flash_exposure and is_const_type:
            # Если это единственный источник (рисующий), переводим его в импульсный; второстепенные постоянные убираем
            if len(lights) == 1 or "рисующ" in str(l.get("role", "")).lower():
                l["type"] = "Импульсный свет"
                warnings.append(f"Поз. №{l.get('id')}: при f/{ap} и выдержке {cam.get('shutter')} тип переведён в «Импульсный свет».")
                filtered.append(l)
            else:
                removed_const.append(f"№{l.get('id')} ({lt})")
            continue

        if is_open_aperture and "импульс" in lt_low:
            l["type"] = "Постоянный свет"
            warnings.append(f"Поз. №{l.get('id')}: открытая диафрагма f/{ap} -> тип изменён на «Постоянный свет».")

        filtered.append(l)

    if removed_const:
        warnings.append(f"Отсечён постоянный свет при f/{ap} и короткой выдержке ({cam.get('shutter')}): {', '.join(removed_const)}.")

    for idx, item in enumerate(filtered, start=1):
        item["id"] = idx
    data["lights"] = filtered
    return data
MOD_EFF_MAP = {
    "стандартный рефлектор": 1.0, "рефлектор с сотами": 0.8, "тубус": 0.6,
    "линза френеля": 1.2, "портретная тарелка": 0.6, "портретная тарелка с чулком": 0.45,
    "софтбокс 40×60": 0.4, "софтбокс 60×90": 0.35, "софтбокс 80×80": 0.35, "софтбокс 100×150": 0.3,
    "стрипбокс 30×90": 0.37, "стрипбокс 30×120": 0.35, "стрипбокс 40×180": 0.33,
    "октобокс 90": 0.33, "октобокс 120": 0.3, "октобокс 150": 0.28, "октобокс 180": 0.26,
    "глубокий параболический 90": 0.55, "глубокий параболический 120": 0.5, "параболический 150": 0.45,
    "зонт белый на отражение": 0.35, "зонт серебряный на отражение": 0.5, "зонт на просвет": 0.3,
    "фонарь (шар)": 0.2, "оптическая насадка (гобо)": 0.3, "голая лампа": 0.45, "без насадки": 0.9
}

def _calc_effective_illuminance(l):
    ev = float(l.get("ev_offset", 0.0))
    dist = max(0.4, float(l.get("distance_m", 1.8)))
    mod = str(l.get("modifier", "без насадки")).lower()
    eff = MOD_EFF_MAP.get(mod, 0.45)
    # Закон обратных квадратов с учётом КПД насадки (как irr() в lights.js)
    return (2.0 ** ev) * eff / (dist * dist)
def optimize_light_count(data):
    lights = list(data.get("lights") or [])
    if len(lights) <= 1:
        return enforce_aperture_light_type(data)

    # 1. Вычисляем реальный вклад каждого источника у модели (как expo() в lights.js)
    active_lights = [l for l in lights if not any(k in str(l.get("type", "")).lower() for k in PASSIVE_SOURCE_TYPES)]
    ek = max([_calc_effective_illuminance(l) for l in active_lights] or [1e-6])

    lights.sort(key=lambda x: (0 if "рисующ" in str(x.get("role", "")).lower() else 1, -_calc_effective_illuminance(x)))
    kept, notes = [], []
    key_light = lights[0]

    for l in lights:
        lt_low = str(l.get("type", "")).lower()
        role_low = str(l.get("role", "")).lower()
        is_passive = any(k in lt_low for k in PASSIVE_SOURCE_TYPES)
        ang = float(l.get("angle_deg", 0))
        dist = float(l.get("distance_m", 1.8))
        lx, ly = math.sin(math.radians(ang)) * dist, math.cos(math.radians(ang)) * dist

        # Проверка физического столкновения стоек на полу (< 0.45 м, из STAND в lights-physics.js)
        stand_hit = next((k for k in kept if math.hypot(lx - math.sin(math.radians(float(k.get("angle_deg", 0)))) * float(k.get("distance_m", 1.8)), ly - math.cos(math.radians(float(k.get("angle_deg", 0)))) * float(k.get("distance_m", 1.8))) < 0.45), None)
        if stand_hit is not None:
            notes.append(f"объединён прибор №{l.get('id')} (стойки ближе 45 см с №{stand_hit.get('id')})")
            continue

        # Проверка освещённости: если прибор даёт < 1.5% от ключевого и не светит на фон/контровой — убираем
        if not is_passive and l is not key_light and "фон" not in role_low and "контро" not in role_low:
            rel_e = _calc_effective_illuminance(l) / max(1e-9, ek)
            if rel_e < 0.015:
                notes.append(f"убран неэффективный прибор №{l.get('id')} ({l.get('role')}: вклад < 1.5% от ключевого)")
                continue

        # Проверка полезности отражателя: если нет активного прибора, светящего в его сторону (reflOf в lights.js)
        if is_passive and "отражатель" in lt_low and not active_lights:
            notes.append(f"убран бесполезный отражатель №{l.get('id')} (нет активного света)")
            continue

        kept.append(l)

    data["lights"] = kept
    data = normalize_and_validate_scheme(data, resolve_occlusion=True)
    data = enforce_aperture_light_type(data)
    if notes:
        data.setdefault("validation", {}).setdefault("warnings", []).append("Фотометрическая оптимизация: " + "; ".join(notes))
    return data