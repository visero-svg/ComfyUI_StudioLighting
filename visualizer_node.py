import json
import math
from PIL import Image, ImageDraw
import numpy as np
import torch

class StudioLightVisualizerNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "lighting_json": ("STRING", {"forceInput": True}),
                "zoom": ("FLOAT", {
                    "default": 1.0,
                    "min": 0.4,
                    "max": 3.0,
                    "step": 0.1
                }),
            }
        }

    RETURN_TYPES = ("IMAGE", "IMAGE")
    RETURN_NAMES = ("diagram_image", "3d_preview")
    FUNCTION = "render_diagram"
    CATEGORY = "StudioLighting"

    def _render_3d_mannequin(self, studio, lights):
        W, H = 512, 512
        y_grid, x_grid = np.mgrid[0:H, 0:W].astype(np.float32)

        cx, cy = W / 2.0, H * 0.42
        rx, ry = W * 0.27, H * 0.30

        nx = (x_grid - cx) / rx
        ny = -(y_grid - cy) / ry
        d2 = nx * nx + ny * ny

        # Плечи манекена
        snx = (x_grid - cx) / (W * 0.46)
        sny = -(y_grid - (H * 0.92)) / (H * 0.24)
        sd2 = snx * snx + sny * sny

        head_mask = d2 <= 1.0
        body_mask = (~head_mask) & (sd2 <= 1.0)
        fg_mask = head_mask | body_mask

        cur_nx = np.where(head_mask, nx, snx)
        cur_ny = np.where(head_mask, ny, sny)
        cur_d2 = np.where(head_mask, d2, sd2)
        nz = np.sqrt(np.maximum(0.0, 1.0 - cur_d2))

        r = np.full((H, W), 0.08, dtype=np.float32)
        g = np.full((H, W), 0.08, dtype=np.float32)
        b = np.full((H, W), 0.09, dtype=np.float32)

        face_h = float(studio.get("face_height_m", 1.6))

        for l in lights:
            ang = float(l.get("angle_deg", 0))
            dist = max(0.1, float(l.get("distance_m", 2.0)))
            h_m = float(l.get("height_m", 2.0))
            ev = float(l.get("ev_offset", 0.0))

            az = math.radians(ang)
            el = math.atan2(h_m - face_h, dist)
            lx = math.sin(az) * math.cos(el)
            ly = math.sin(el)
            lz = math.cos(az) * math.cos(el)

            intensity = math.pow(2.0, ev)
            hex_col = (l.get("color_hex") or "#ffffff").lstrip("#")
            if len(hex_col) == 6:
                lr = int(hex_col[0:2], 16) / 255.0
                lg = int(hex_col[2:4], 16) / 255.0
                lb = int(hex_col[4:6], 16) / 255.0
            else:
                lr, lg, lb = 1.0, 1.0, 1.0

            dot = np.maximum(0.0, cur_nx * lx + cur_ny * ly + nz * lz)
            r += dot * intensity * lr * 0.85
            g += dot * intensity * lg * 0.85
            b += dot * intensity * lb * 0.85

        fg_r = np.clip(r * 225.0, 0, 255)
        fg_g = np.clip(g * 205.0, 0, 255)
        fg_b = np.clip(b * 195.0, 0, 255)

        # Цвет фона по фоновому источнику
        bg_lights = [l for l in lights if "фон" in l.get("role", "").lower()]
        if bg_lights:
            bg_ev = float(bg_lights[0].get("ev_offset", -1.5))
            bg_int = max(0.15, math.pow(2.0, bg_ev) * 0.45)
        else:
            bg_int = 0.25

        bg_r = min(255.0, 65.0 * bg_int)
        bg_g = min(255.0, 70.0 * bg_int)
        bg_b = min(255.0, 80.0 * bg_int)

        out = np.zeros((H, W, 3), dtype=np.float32)
        out[:, :, 0] = np.where(fg_mask, fg_r, bg_r) / 255.0
        out[:, :, 1] = np.where(fg_mask, fg_g, bg_g) / 255.0
        out[:, :, 2] = np.where(fg_mask, fg_b, bg_b) / 255.0

        return torch.from_numpy(out)[None,]

    def render_diagram(self, lighting_json, zoom=1.0):
        data = json.loads(lighting_json)
        studio = data.get("studio", {})
        camera = data.get("camera", {})
        lights = data.get("lights", [])

        W, H = 900, 650
        img = Image.new("RGB", (W, H), "#fafafa")
        draw = ImageDraw.Draw(img)

        bg_dist = float(studio.get("model_to_bg_m", 3.0))
        cam_dist = float(camera.get("distance_m", 1.85))

        points_m = [(0.0, 0.0), (0.0, -bg_dist), (0.0, cam_dist)]
        for l in lights:
            ang = float(l.get("angle_deg", 0))
            dist = float(l.get("distance_m", 2.0))
            rad = math.radians(ang)
            points_m.append((math.sin(rad) * dist, math.cos(rad) * dist))

        min_x = min(p[0] for p in points_m)
        max_x = max(p[0] for p in points_m)
        min_y = min(p[1] for p in points_m)
        max_y = max(p[1] for p in points_m)

        span_x = max(max_x - min_x + 1.8, 2.2)
        span_y = max(max_y - min_y + 1.5, 2.2)

        base_scale = min((W - 140) / span_x, (H - 130) / span_y)
        scale = max(35.0, min(260.0, base_scale * float(zoom)))

        mid_x_m = (min_x + max_x) / 2.0
        mid_y_m = (min_y + max_y) / 2.0

        cx = int(W / 2.0 - mid_x_m * scale)
        model_y = int(H / 2.0 - mid_y_m * scale)

        step = max(12, int(scale / 2))
        start_gx = cx % step
        start_gy = model_y % step
        for x in range(start_gx, W, step):
            draw.line([(x, 0), (x, H)], fill="#e5e7eb", width=1)
        for y in range(start_gy, H, step):
            draw.line([(0, y), (W, y)], fill="#e5e7eb", width=1)

        draw.rectangle([0, 0, W - 1, H - 1], outline="#d1d5db", width=2)

        bg_y = int(model_y - bg_dist * scale)
        bg_half_w = min(240, max(120, int(1.4 * scale)))
        draw.rectangle([cx - bg_half_w, bg_y - 8, cx + bg_half_w, bg_y + 4], fill="#9ca3af")
        draw.line([(cx - bg_half_w - 20, bg_y - 2), (cx + bg_half_w + 20, bg_y - 2)], fill="#4b5563", width=3)
        draw.line([(cx, bg_y + 6), (cx, model_y - 18)], fill="#9ca3af", width=2)
        draw.text((cx + 10, (bg_y + model_y) // 2 - 6), f"do fona {bg_dist:.2f} m", fill="#6b7280")

        draw.ellipse([cx - 24, model_y - 14, cx + 24, model_y + 14], fill="#d1d5db", outline="#6b7280", width=2)
        draw.ellipse([cx - 10, model_y - 10, cx + 10, model_y + 10], fill="#374151")
        draw.polygon([(cx - 6, model_y + 8), (cx, model_y + 18), (cx + 6, model_y + 8)], fill="#374151")

        cam_id = len(lights) + 1
        focal = camera.get("focal_mm", 50)
        cam_y = int(model_y + cam_dist * scale)
        draw.line([(cx, model_y + 18), (cx, cam_y - 16)], fill="#9ca3af", width=2)
        draw.ellipse([cx - 16, cam_y - 16, cx + 16, cam_y + 16], fill="#111827")
        draw.text((cx - 4, cam_y - 6), str(cam_id), fill="#ffffff")
        draw.text((cx + 22, cam_y - 12), f"Camera {focal}mm", fill="#374151")
        draw.text((cx + 22, cam_y + 2), f"~ {cam_dist:.2f} m", fill="#111827")

        role_en = {
            "Рисующий": "Key",
            "Заполняющий": "Fill",
            "На фон": "Background",
            "Акцент": "Accent/Rim",
            "Отражатель": "Reflector"
        }

        for l in lights:
            lid = l.get("id", 1)
            role = l.get("role", "Light")
            label_role = role_en.get(role, role)
            ang = float(l.get("angle_deg", 0))
            dist = float(l.get("distance_m", 2.0))
            col = l.get("color_hex") or "#111827"
            if not col.startswith("#") or len(col) not in (4, 7):
                col = "#111827"

            rad = math.radians(ang)
            dist_px = dist * scale
            lx = int(cx + math.sin(rad) * dist_px)
            ly = int(model_y + math.cos(rad) * dist_px)

            draw.line([(cx, model_y), (lx, ly)], fill=col, width=2)
            is_ref = "отражатель" in role.lower()
            if is_ref:
                draw.ellipse([lx - 16, ly - 16, lx + 16, ly + 16], fill="#f3f4f6", outline="#111827", width=3)
                draw.text((lx - 4, ly - 6), str(lid), fill="#111827")
            else:
                draw.ellipse([lx - 16, ly - 16, lx + 16, ly + 16], fill="#111827", outline=col, width=4)
                draw.text((lx - 4, ly - 6), str(lid), fill="#ffffff")

            if abs(ang) < 8 and dist > 0:
                tx = lx - 105
                ty = ly - 12
            else:
                tx = lx - 28
                ty = ly + 20

            draw.text((tx, ty), f"{label_role} ({ang:+.0f} deg)", fill="#374151")
            draw.text((tx, ty + 14), f"{dist:.2f} m", fill="#111827")

        draw.rectangle([12, H - 50, W - 12, H - 10], fill="#fafafa")
        bar_px = int(scale)
        draw.line([(25, H - 24), (25 + bar_px, H - 24)], fill="#4b5563", width=3)
        draw.text((25 + bar_px // 2 - 10, H - 42), "1 m", fill="#4b5563")
        w_m = studio.get("width_m", 10)
        l_m = studio.get("length_m", 7)
        draw.text((W - 270, H - 34), f"Grid 50cm | Zoom {zoom:.1f}x | {w_m}x{l_m}m", fill="#6b7280")

        arr = np.array(img).astype(np.float32) / 255.0
        diagram_tensor = torch.from_numpy(arr)[None,]
        preview_3d_tensor = self._render_3d_mannequin(studio, lights)

        return (diagram_tensor, preview_3d_tensor)