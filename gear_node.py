import json
import textwrap
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import torch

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
        data = json.loads(lighting_json)
        studio = data.get("studio", {})
        camera = data.get("camera", {})
        lights = data.get("lights", [])
        scene_type = studio.get("scene_type", "Студия")
        studio_eq = data.get("studio_equivalent", "")

        gear_counts = {}
        stands_count = 0
        has_flash = False
        has_sun = False

        for l in lights:
            l_type = l.get("type", "Источник света")
            lt_low = l_type.lower()
            if "импульс" in lt_low:
                has_flash = True
            if "солнц" in lt_low or "sun" in lt_low:
                has_sun = True

            if self._is_natural(l_type):
                mod = l.get("modifier", "")
                label = f"Естественный источник: {l_type}" + (f" ({mod})" if mod else "")
                gear_counts[label] = gear_counts.get(label, 0) + 1
            else:
                gear_counts[l_type] = gear_counts.get(l_type, 0) + 1
                mod = l.get("modifier")
                if mod and mod != "без насадки":
                    mod_name = mod[0].upper() + mod[1:]
                    gear_counts[mod_name] = gear_counts.get(mod_name, 0) + 1
                stands_count += 1

            gel = l.get("gel")
            if gel and not self._is_natural(l_type):
                gel_key = f"Цветной фильтр: {gel}"
                gear_counts[gel_key] = gear_counts.get(gel_key, 0) + 1

        items = []
        for item, count in gear_counts.items():
            items.append(f"• {item}" + (f" — {count} шт." if count > 1 else ""))

        is_studio = "студ" in scene_type.lower()
        bg_type = studio.get("bg_type", "Бумажный фон")
        if is_studio:
            items.append(f"• {bg_type}")
            items.append("• Стойки для фона (комплект)")
        else:
            items.append(f"• Локация / фон: {bg_type}")

        if stands_count > 0:
            items.append(f"• Стойки / держатели — {stands_count} шт.")
        if has_flash:
            items.append("• Радиосинхронизатор на камеру" + (" (с поддержкой HSS)" if has_sun else ""))
        if has_sun and float(camera.get("key_aperture", 8.0)) <= 4.0:
            items.append("• ND-фильтр на объектив (ND8 / ND16 для открытой диафрагмы)")

        focal = camera.get("focal_mm", 50)
        ap_range = camera.get("aperture_range", "f/8")
        shutter = camera.get("shutter", "1/160 с")
        wb = "5500 K (Вспышка / Солнце)" if (has_flash or has_sun) else "5200–5800 K (Дневной свет)"

        lines = [
            f"=== УСЛОВИЯ И ОБОРУДОВАНИЕ ({scene_type.upper()}) ===",
            *items,
            "",
            "=== ПАРАМЕТРЫ КАМЕРЫ ===",
            f"Объектив: {focal} мм (полный кадр) | Экспозиция: {ap_range}, {shutter}",
            f"Баланс белого: {wb}"
        ]
        if studio_eq:
            lines.extend(["", "=== КАК ПОВТОРИТЬ В СТУДИИ (СТУДИЙНЫЙ АНАЛОГ) ===", studio_eq])

        gear_text = "\n".join(lines)

        # Отрисовка карточки для PreviewImage
        eq_lines = textwrap.wrap(studio_eq, width=62) if studio_eq else []
        W = 660
        H = max(440, 230 + len(items) * 30 + (len(eq_lines) * 22 + 45 if eq_lines else 0))
        img = Image.new("RGB", (W, H), "#ffffff")
        draw = ImageDraw.Draw(img)

        font_title = self._get_font(20, bold=True)
        font_sub = self._get_font(14, bold=True)
        font_body = self._get_font(15, bold=False)
        font_small = self._get_font(14, bold=False)

        draw.rectangle([0, 0, W - 1, H - 1], outline="#d1d5db", width=2)
        draw.rectangle([0, 0, W, 54], fill="#111827")
        draw.text((22, 16), f"ОБОРУДОВАНИЕ И УСЛОВИЯ · {scene_type.upper()}", fill="#ffffff", font=font_title)

        y = 72
        for line in items:
            draw.text((24, y), line, fill="#1f2937", font=font_body)
            y += 30

        y += 8
        draw.line([(22, y), (W - 22, y)], fill="#e5e7eb", width=2)
        y += 14
        draw.text((24, y), "ПАРАМЕТРЫ КАМЕРЫ", fill="#6b7280", font=font_sub)
        y += 24
        draw.text((24, y), f"• {focal} мм · {ap_range} · {shutter} · ББ {wb}", fill="#111827", font=font_small)
        y += 28

        if eq_lines:
            draw.line([(22, y), (W - 22, y)], fill="#e5e7eb", width=2)
            y += 14
            draw.text((24, y), "КАК ПОВТОРИТЬ В СТУДИИ (СТУДИЙНЫЙ АНАЛОГ)", fill="#2563eb", font=font_sub)
            y += 24
            for eline in eq_lines:
                draw.text((24, y), eline, fill="#1f2937", font=font_small)
                y += 22

        arr = np.array(img).astype(np.float32) / 255.0
        tensor = torch.from_numpy(arr)[None,]
        return (gear_text, tensor)