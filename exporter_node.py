from .validator import normalize_and_validate_scheme
import os
import io
import time
import json
import base64
from datetime import datetime
from PIL import Image, ImageDraw
import numpy as np
import folder_paths

class StudioLightHtmlExporterNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "lighting_json": ("STRING", {"forceInput": True}),
                "filename_prefix": ("STRING", {"default": "lighting_scheme"}),
            },
            "optional": {
                "image": ("IMAGE",),
            }
        }

    @classmethod
    def IS_CHANGED(cls, **kwargs):
        return float(time.time())

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("html_filepath",)
    FUNCTION = "export_html"
    OUTPUT_NODE = True
    CATEGORY = "StudioLighting"

    def _make_placeholder_b64(self):
        img = Image.new("RGB", (400, 400), "#1f2937")
        draw = ImageDraw.Draw(img)
        draw.rectangle([12, 12, 388, 388], outline="#374151", width=2)
        draw.text((115, 185), "Нет исходного фото", fill="#9ca3af")
        draw.text((105, 205), "(схема из редактора)", fill="#6b7280")
        buf = io.BytesIO()
        img.save(buf, format="JPEG", quality=85)
        return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("utf-8")

    def export_html(self, lighting_json, filename_prefix, image=None):
        parsed_json = normalize_and_validate_scheme(json.loads(lighting_json))

        is_from_editor = bool(parsed_json.get("_manual_edited"))
        if image is not None and not is_from_editor:
            i = 255.0 * image[0].cpu().numpy()
            pil_img = Image.fromarray(np.clip(i, 0, 255).astype(np.uint8)).convert("RGB")
            prev_img = pil_img.copy()
            prev_img.thumbnail((512, 512), Image.Resampling.LANCZOS)
            buf_prev = io.BytesIO()
            prev_img.save(buf_prev, format="JPEG", quality=88)
            b64_prev = "data:image/jpeg;base64," + base64.b64encode(buf_prev.getvalue()).decode("utf-8")
        else:
            b64_prev = self._make_placeholder_b64()

        base_dir = os.path.dirname(os.path.abspath(__file__))
        with open(os.path.join(base_dir, "template.html"), "r", encoding="utf-8") as tf:
            html_template = tf.read()
        with open(os.path.join(base_dir, "style.css"), "r", encoding="utf-8") as cf:
            css_content = cf.read()
        with open(os.path.join(base_dir, "script.js"), "r", encoding="utf-8") as jf:
            js_content = jf.read()

        now = datetime.now()
        months = [
            "января", "февраля", "марта", "апреля", "мая", "июня",
            "июля", "августа", "сентября", "октября", "ноября", "декабря"
        ]
        date_str = now.strftime("%d.%m.%Y, %H:%M")
        date_human = f"{now.day} {months[now.month - 1]} {now.year} г."

        json_clean = json.dumps(parsed_json, ensure_ascii=False)
        json_b64 = base64.b64encode(json_clean.encode("utf-8")).decode("utf-8")

        js_final = (
            js_content
            .replace("__JSON_B64__", json_b64)
            .replace("__DATE_STR__", date_str)
            .replace("__DATE_HUMAN__", date_human)
        )

        html_out = (
            html_template
            .replace("__CSS_CONTENT__", css_content)
            .replace("__IMAGE_DATA_URL__", b64_prev)
            .replace("__JS_CONTENT__", js_final)
        )

        output_dir = folder_paths.get_output_directory()
        ts = now.strftime("%Y%m%d_%H%M%S_") + f"{now.microsecond // 1000:03d}"
        prefix = filename_prefix.strip() or "lighting_scheme"
        if is_from_editor and "edit" not in prefix.lower() and "studio" not in prefix.lower():
            prefix = f"{prefix}_studio"
        out_filename = f"{prefix}_{ts}.html"
        out_path = os.path.join(output_dir, out_filename)

        with open(out_path, "w", encoding="utf-8") as f:
            f.write(html_out)

        print(f"[StudioLight] HTML успешно сохранён: {out_path}")
        return (out_path,)