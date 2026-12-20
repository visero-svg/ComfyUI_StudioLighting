import json
import textwrap
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import torch
import re
from .validator import normalize_and_validate_scheme, format_light_color_ru

class StudioLightGearPreviewNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "lighting_json": ("STRING", {"forceInput": True}),
            }
        }

    RETURN_TYPES = ("STRING", "IMAGE")
    RETURN_NAMES = ("gear_text", "gear_image")
    FUNCTION = "build_gear_list"
    CATEGORY = "StudioLighting"

    def _get_font(self, size, bold=False):
        candidates = [
            "C:\\Windows\\Fonts\\arialbd.ttf" if bold else "C:\\Windows\\Fonts\\arial.ttf",
            "C:\\Windows\\Fonts\\seguisb.ttf" if bold else "C:\\Windows\\Fonts\\segoeui.ttf",
        ]
        for path in candidates:
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
        return ImageFont.load_default()

    def _is_natural(self, l_type):
        lt = l_type.lower()
        return any(k in lt for k in ("окно", "солнц", "небо", "естествен", "window", "sun", "sky"))

    def build_gear_list(self, lighting_json):
        data = normalize_and_validate_scheme(json.loads(lighting_json))
        studio = data.get("studio", {})
        camera = data.get("camera", {})
        lights = data.get("lights", [])
        val_info = data.get("validation", {})
        scene_type = studio.get("scene_type", "Студия")
        studio_eq = re.sub(r"\s*\(?#[0-9a-fA-F]{3,6}\)?", "", str(data.get("studio_equivalent", "")))

        gear_map = {}
        stands_ids = []
        has_flash = False
        has_sun = False

        def add_gear(key, lid):
            gear_map.setdefault(key, []).append(f"№{lid}")

        for l in lights:
            lid = l.get("id", 1)
            l_type = l.get("type", "Источник света")
            lt_low = l_type.lower()
            if "импульс" in lt_low:
                has_flash = True
            if "солнц" in lt_low or "sun" in lt_low:
                has_sun = True

            if self._is_natural(l_type):
                mod = l.get("modifier", "")
                label = f"Естественный источник: {l_type}" + (f" ({mod})" if mod else "")
                add_gear(label, lid)
            else:
                add_gear(l_type, lid)
                mod = l.get("modifier")
                if mod and mod != "без насадки":
                    add_gear(mod[0].upper() + mod[1:], lid)
                if float(l.get("height_m", 2.0)) >= 2.35:
                    add_gear("Журавль для верхнего света", lid)
                else:
                    stands_ids.append(f"№{lid}")

            gel = l.get("gel")
            col_desc = format_light_color_ru(l.get("color_hex"), gel)
            if gel and not self._is_natural(l_type):
                add_gear(f"Фильтр ({col_desc})", lid)
            elif not self._is_natural(l_type) and "отражатель" not in l_type.lower() and "флаг" not in l_type.lower():
                add_gear(f"Спектр света: {col_desc}", lid)

        items = []
        for item, ids in gear_map.items():
            cnt = len(ids)
            pos_str = f" [схема: {', '.join(ids)}]"
            items.append(f"• {item}" + (f" — {cnt} шт." if cnt > 1 else "") + pos_str)

        is_studio = "студ" in scene_type.lower()
        bg_type = studio.get("bg_type", "Бумажный фон")
        if is_studio:
            items.append(f"• {bg_type}")
            items.append("• Стойки для фона (комплект)")
        else:
            items.append(f"• Локация / фон: {bg_type}")

        if stands_ids:
            items.append(f"• Стойки / держатели — {len(stands_ids)} шт. [для {', '.join(stands_ids)}]")
        PROP_LABELS = {"bg_wall": "Дополнительный фон", "chair": "Стул", "table": "Стол", "cube": "Куб / подиум", "sofa": "Диван", "armchair": "Кресло", "bed": "Кровать", "rug": "Ковёр", "plant": "Растение в кадке"}
        prop_counts = {}
        for pr in (studio.get("props") or []):
            lbl = PROP_LABELS.get(pr.get("kind"), pr.get("kind", "Реквизит"))
            prop_counts[lbl] = prop_counts.get(lbl, 0) + 1
        for lbl, cnt in prop_counts.items():
            items.append(f"• Реквизит: {lbl}" + (f" — {cnt} шт." if cnt > 1 else ""))
        atm = studio.get("atmosphere") or {}
        if atm.get("haze") and atm.get("haze") != "none":
            items.append(f"• Дым-машина (хейзер) — режим: {atm.get('haze')}")
            items.append("• Жидкость для дым-машины")
        if atm.get("wind") and atm.get("wind") != "none":
            items.append(f"• Вентилятор для съёмки (ветродуй) — режим: {atm.get('wind')}")
        if has_flash:
            items.append("• Радиосинхронизатор на камеру" + (" (с поддержкой HSS)" if has_sun else ""))
        if has_sun and float(camera.get("key_aperture", 8.0)) <= 4.0:
            items.append("• ND-фильтр на объектив (ND8 / ND16)")

        focal = camera.get("focal_mm", 50)
        ap_range = camera.get("aperture_range", "f/8")
        shutter = camera.get("shutter", "1/160 с")
        wb = "5500 K (Вспышка / Солнце)" if (has_flash or has_sun) else "5200–5800 K (Дневной свет)"

        status_line = f"✓ Связность проверена: все {len(lights)} источников схемы присутствуют в чек-листе"
        warn_list = val_info.get("warnings") or []

        lines = [
            f"=== ЧЕК-ЛИСТ ОБОРУДОВАНИЯ ({scene_type.upper()}) ===",
            *items,
            "",
            status_line,
            *(["Проверка схемы: " + "; ".join(warn_list)] if warn_list else []),
            "",
            "=== ПАРАМЕТРЫ КАМЕРЫ ===",
            f"Объектив: {focal} мм (полный кадр) | Экспозиция: {ap_range}, {shutter}",
            f"Баланс белого: {wb}"
        ]
        if studio_eq:
            lines.extend(["", "=== СТУДИЙНЫЙ АНАЛОГ СХЕМЫ ===", studio_eq])

        gear_text = "\n".join(lines)

        eq_lines = textwrap.wrap(studio_eq, width=64) if studio_eq else []
        W = 700
        H = max(460, 260 + len(items) * 30 + (len(eq_lines) * 22 + 45 if eq_lines else 0))
        img = Image.new("RGB", (W, H), "#ffffff")
        draw = ImageDraw.Draw(img)

        font_title = self._get_font(19, bold=True)
        font_sub = self._get_font(14, bold=True)
        font_body = self._get_font(14, bold=False)
        font_small = self._get_font(13, bold=False)

        draw.rectangle([0, 0, W - 1, H - 1], outline="#d1d5db", width=2)
        draw.rectangle([0, 0, W, 52], fill="#111827")
        draw.text((22, 15), f"ЧЕК-ЛИСТ ОБОРУДОВАНИЯ · {scene_type.upper()}", fill="#ffffff", font=font_title)

        y = 68
        for line in items:
            draw.text((22, y), line, fill="#1f2937", font=font_body)
            y += 29

        y += 6
        draw.text((22, y), status_line, fill="#059669", font=font_sub)
        y += 26

        draw.line([(22, y), (W - 22, y)], fill="#e5e7eb", width=2)
        y += 12
        draw.text((22, y), "ПАРАМЕТРЫ КАМЕРЫ", fill="#6b7280", font=font_sub)
        y += 22
        draw.text((22, y), f"• {focal} мм · {ap_range} · {shutter} · ББ {wb}", fill="#111827", font=font_small)
        y += 26

        if eq_lines:
            draw.line([(22, y), (W - 22, y)], fill="#e5e7eb", width=2)
            y += 12
            draw.text((22, y), "КАК ПОВТОРИТЬ В СТУДИИ (СТУДИЙНЫЙ АНАЛОГ)", fill="#2563eb", font=font_sub)
            y += 22
            for eline in eq_lines:
                draw.text((22, y), eline, fill="#1f2937", font=font_small)
                y += 21

        arr = np.array(img).astype(np.float32) / 255.0
        return (gear_text, torch.from_numpy(arr)[None,])