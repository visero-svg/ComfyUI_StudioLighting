import json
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

    def build_gear_list(self, lighting_json):
        data = json.loads(lighting_json)
        studio = data.get("studio", {})
        camera = data.get("camera", {})
        lights = data.get("lights", [])

        gear_counts = {}
        stands_count = 0
        has_flash = False

        for l in lights:
            l_type = l.get("type", "Источник света")
            if "импульс" in l_type.lower():
                has_flash = True
            gear_counts[l_type] = gear_counts.get(l_type, 0) + 1

            mod = l.get("modifier")
            if mod and mod != "без насадки":
                mod_name = mod[0].upper() + mod[1:]
                gear_counts[mod_name] = gear_counts.get(mod_name, 0) + 1

            gel = l.get("gel")
            if gel:
                gel_key = f"Цветной фильтр: {gel}"
                gear_counts[gel_key] = gear_counts.get(gel_key, 0) + 1

            stands_count += 1

        items = []
        for item, count in gear_counts.items():
            items.append(f"• {item}" + (f" — {count} шт." if count > 1 else ""))

        bg_type = studio.get("bg_type", "Бумажный фон")
        items.append(f"• {bg_type}")
        items.append("• Стойки для фона (комплект)")
        items.append(f"• Стойки студийные — {stands_count} шт.")
        if has_flash:
            items.append("• Радиосинхронизатор на камеру")

        # Текстовая сводка
        focal = camera.get("focal_mm", 50)
        ap_range = camera.get("aperture_range", "f/8")
        shutter = camera.get("shutter", "1/160 с")
        wb = "5500 K (Вспышка)" if has_flash else "5000–5600 K"

        lines = [
            "=== СПИСОК ОБОРУДОВАНИЯ ===",
            *items,
            "",
            "=== ПАРАМЕТРЫ КАМЕРЫ ===",
            f"Объектив: {focal} мм (полный кадр)",
            f"Экспозиция: ISO 100 | {ap_range} | {shutter}",
            f"Баланс белого: {wb}",
            f"Студия: {studio.get('width_m', 10)} × {studio.get('length_m', 7)} м (до фона {studio.get('model_to_bg_m', 3.0)} м)"
        ]
        gear_text = "\n".join(lines)

        # Отрисовка карточки предпросмотра для PreviewImage
        W = 640
        H = max(420, 220 + len(items) * 32)
        img = Image.new("RGB", (W, H), "#ffffff")
        draw = ImageDraw.Draw(img)

        font_title = self._get_font(22, bold=True)
        font_sub = self._get_font(14, bold=True)
        font_body = self._get_font(16, bold=False)
        font_small = self._get_font(14, bold=False)

        draw.rectangle([0, 0, W - 1, H - 1], outline="#d1d5db", width=2)
        draw.rectangle([0, 0, W, 56], fill="#111827")
        draw.text((24, 16), "СПИСОК НЕОБХОДИМОГО ОБОРУДОВАНИЯ", fill="#ffffff", font=font_title)

        y = 76
        for line in items:
            draw.text((28, y), line, fill="#1f2937", font=font_body)
            y += 32

        y += 12
        draw.line([(24, y), (W - 24, y)], fill="#e5e7eb", width=2)
        y += 16
        draw.text((28, y), "НАСТРОЙКИ КАМЕРЫ И СТУДИИ", fill="#6b7280", font=font_sub)
        y += 26
        draw.text((28, y), f"• {focal} мм · ISO 100 · {ap_range} · {shutter} · ББ {wb}", fill="#111827", font=font_small)
        y += 24
        draw.text((28, y), f"• Студия {studio.get('width_m', 10)}×{studio.get('length_m', 7)} м · до фона {studio.get('model_to_bg_m', 3.0)} м · приборов: {len(lights)}", fill="#374151", font=font_small)

        arr = np.array(img).astype(np.float32) / 255.0
        tensor = torch.from_numpy(arr)[None,]
        return (gear_text, tensor)