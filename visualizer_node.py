import json
import math
from PIL import Image, ImageDraw
import numpy as np
import torch
from .validator import normalize_and_validate_scheme

class StudioLightVisualizerNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "lighting_json": ("STRING", {"forceInput": True}),
                "zoom": ("FLOAT", {"default": 1.0, "min": 0.4, "max": 3.0, "step": 0.1}),
            }
        }

    RETURN_TYPES = ("IMAGE", "IMAGE")
    RETURN_NAMES = ("diagram_image", "3d_preview")
    FUNCTION = "render_diagram"
    CATEGORY = "StudioLighting"

    def _rot_pt(self, cx, cy, x, y, ang_rad):
        ca, sa = math.cos(ang_rad), math.sin(ang_rad)
        return (cx + x * ca - y * sa, cy + x * sa + y * ca)

    def _draw_light_symbol(self, draw, lx, ly, tx, ty, l_data):
        lid = str(l_data.get("id", 1))
        role = (l_data.get("role") or "").lower()
        ltype = (l_data.get("type") or "").lower()
        mod = (l_data.get("modifier") or "").lower()
        col = l_data.get("color_hex") or "#111827"
        if not col.startswith("#") or len(col) not in (4, 7):
            col = "#111827"

        aim = l_data.get("aim_deg")
        theta = math.radians(float(aim) - 90.0) if isinstance(aim, (int, float)) else math.atan2(ty - ly, tx - lx)

        if "солнц" in ltype or "sun" in ltype:
            for k in range(12):
                a = k * (math.pi / 6.0)
                draw.line([self._rot_pt(lx, ly, 21, 0, a), self._rot_pt(lx, ly, 31, 0, a)], fill="#f59e0b", width=3)
            draw.ellipse([lx - 18, ly - 18, lx + 18, ly + 18], fill="#fde047", outline="#d97706", width=3)
            draw.text((lx - 4, ly - 6), lid, fill="#78350f")
            return

        if "окно" in ltype or "небо" in ltype or "window" in ltype or "sky" in ltype:
            beam = [self._rot_pt(lx, ly, 6, -46, theta), self._rot_pt(lx, ly, 6, 46, theta), self._rot_pt(lx, ly, 110, 26, theta), self._rot_pt(lx, ly, 110, -26, theta)]
            draw.polygon(beam, fill="#e0f2fe")
            win = [self._rot_pt(lx, ly, -6, -52, theta), self._rot_pt(lx, ly, 6, -52, theta), self._rot_pt(lx, ly, 6, 52, theta), self._rot_pt(lx, ly, -6, 52, theta)]
            draw.polygon(win, fill="#bae6fd", outline="#0284c7", width=2)
            draw.ellipse([lx - 13, ly - 13, lx + 13, ly + 13], fill="#0369a1", outline="#ffffff", width=2)
            draw.text((lx - 4, ly - 6), lid, fill="#ffffff")
            return

        if "v-флет" in ltype:
            p1, p2, p3 = self._rot_pt(lx, ly, 14, -34, theta), self._rot_pt(lx, ly, -10, 0, theta), self._rot_pt(lx, ly, 14, 34, theta)
            draw.line([p1, p2, p3], fill="#111827" if "чёрн" in mod else "#64748b", width=5)
            draw.ellipse([lx - 13, ly - 13, lx + 13, ly + 13], fill="#f3f4f6", outline="#111827", width=2)
            draw.text((lx - 4, ly - 6), lid, fill="#111827")
            return

        if "отражатель" in role or "отражатель" in ltype or "флаг" in ltype or "рассеиватель" in ltype:
            is_flag = "флаг" in ltype or "чёрн" in mod or "черн" in mod
            fill_c = "#18181b" if is_flag else ("#cbd5e1" if "серебр" in mod else ("#fde047" if "золот" in mod else "#ffffff"))
            panel = [self._rot_pt(lx, ly, -5, -36, theta), self._rot_pt(lx, ly, 5, -36, theta), self._rot_pt(lx, ly, 5, 36, theta), self._rot_pt(lx, ly, -5, 36, theta)]
            draw.polygon(panel, fill=fill_c, outline="#c8372d" if is_flag else "#111827", width=3)
            draw.ellipse([lx - 13, ly - 13, lx + 13, ly + 13], fill="#111827" if is_flag else "#f3f4f6", outline="#c8372d" if is_flag else "#111827", width=2)
            draw.text((lx - 4, ly - 6), lid, fill="#ffffff" if is_flag else "#111827")
            return

        is_narrow = any(k in mod for k in ("тубус", "10°", "20°"))
        is_wide = any(k in mod for k in ("софт", "окто", "стрип", "зонт", "панел", "парабол"))
        fh = 30 if is_wide else (12 if is_narrow else 20)
        end_w = 12 if is_narrow else (44 if is_wide else 24)
        cone = [self._rot_pt(lx, ly, 12, -fh, theta), self._rot_pt(lx, ly, 12, fh, theta), self._rot_pt(lx, ly, 105, end_w, theta), self._rot_pt(lx, ly, 105, -end_w, theta)]
        draw.polygon(cone, fill="#fef3c7")
        housing = [self._rot_pt(lx, ly, -12, -10, theta), self._rot_pt(lx, ly, 12, -fh, theta), self._rot_pt(lx, ly, 12, fh, theta), self._rot_pt(lx, ly, -12, 10, theta)]
        draw.polygon(housing, fill="#1f2937", outline=col, width=3)
        draw.line([self._rot_pt(lx, ly, 12, -fh, theta), self._rot_pt(lx, ly, 12, fh, theta)], fill="#ffffff", width=3)
        if "тарелка" in mod:
            draw.line([self._rot_pt(lx, ly, 16, -9, theta), self._rot_pt(lx, ly, 16, 9, theta)], fill="#cbd5e1", width=4)
        draw.ellipse([lx - 13, ly - 13, lx + 13, ly + 13], fill="#111827", outline=col, width=3)
        draw.text((lx - 4, ly - 6), lid, fill="#ffffff")
    def _render_3d_mannequin(self, studio, lights):
        W, H = 512, 512
        y_grid, x_grid = np.mgrid[0:H, 0:W].astype(np.float32)
        cx, cy = W / 2.0, H * 0.43
        nx, ny = (x_grid - cx) / (W * 0.27), -(y_grid - cy) / (H * 0.30)
        d2 = nx * nx + ny * ny
        snx, sny = (x_grid - cx) / (W * 0.46), -(y_grid - (H * 0.92)) / (H * 0.24)
        sd2 = snx * snx + sny * sny

        head_mask = d2 <= 1.0
        fg_mask = head_mask | ((~head_mask) & (sd2 <= 1.0))
        cur_nx, cur_ny = np.where(head_mask, nx, snx), np.where(head_mask, ny, sny)
        nz = np.sqrt(np.maximum(0.0, 1.0 - np.where(head_mask, d2, sd2)))

        bg_str = str(studio.get("bg_type", "")).lower()
        bg_alb = 0.85 if ("бел" in bg_str or "циклорам" in bg_str) else (0.38 if "сер" in bg_str else 0.14)
        bg_dist_f = 1.0 / (1.0 + (float(studio.get("model_to_bg_m", 2.5)) * 0.55) ** 2)
        rim_mask = np.power(np.maximum(0.0, 1.0 - nz), 1.65) * bg_alb * bg_dist_f * 0.45
        r = np.full((H, W), 0.06, dtype=np.float32) + rim_mask
        g = np.full((H, W), 0.06, dtype=np.float32) + rim_mask
        b = np.full((H, W), 0.07, dtype=np.float32) + rim_mask
        face_h = float(studio.get("face_height_m", 1.6))

        for l in lights:
            if l.get("is_off"):
                continue
            az_deg = float(l.get("angle_deg", 0)); az = math.radians(az_deg)
            dist = max(0.1, float(l.get("distance_m", 2.0)))
            el = math.radians(float(l["tilt_deg"])) if isinstance(l.get("tilt_deg"), (int, float)) else math.atan2(float(l.get("height_m", 2.0)) - face_h, dist)
            lx, ly, lz = math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)
            to_model_deg = ((-az_deg + 540.0) % 360.0) - 180.0
            aim_deg = float(l["aim_deg"]) if isinstance(l.get("aim_deg"), (int, float)) else to_model_deg
            diff_deg = abs(((aim_deg - to_model_deg + 540.0) % 360.0) - 180.0)
            mod_s = str(l.get("modifier", "")).lower()
            half_b = 12.0 if ("тубус" in mod_s or "10°" in mod_s) else (48.0 if any(k in mod_s for k in ("окто", "зонт", "шар")) else 32.0)
            beam_k = max(0.15, 1.0 - 0.35 * ((diff_deg / half_b) ** 2)) if diff_deg <= half_b else 0.65 * math.exp(-(((diff_deg - half_b) / 18.0) ** 2))
            intensity = math.pow(2.0, float(l.get("ev_offset", 0.0))) * beam_k
            hx = (l.get("color_hex") or "#ffffff").lstrip("#")
            lr, lg, lb = (int(hx[0:2], 16) / 255.0, int(hx[2:4], 16) / 255.0, int(hx[4:6], 16) / 255.0) if len(hx) == 6 else (1.0, 1.0, 1.0)
            dot = np.maximum(0.0, cur_nx * lx + cur_ny * ly + nz * lz)
            if "флаг" in str(l.get("type", "")).lower():
                r -= dot * 0.14; g -= dot * 0.14; b -= dot * 0.14
            else:
                r += dot * intensity * lr * 0.85; g += dot * intensity * lg * 0.85; b += dot * intensity * lb * 0.85

        bg_lights = [l for l in lights if "фон" in l.get("role", "").lower() and not l.get("is_off")]
        bg_int = max(0.15, math.pow(2.0, float(bg_lights[0].get("ev_offset", -1.5))) * 0.45) if bg_lights else 0.25

        out = np.zeros((H, W, 3), dtype=np.float32)
        out[:, :, 0] = np.where(fg_mask, np.clip(r * 225.0, 0, 255), min(255.0, 65.0 * bg_int)) / 255.0
        out[:, :, 1] = np.where(fg_mask, np.clip(g * 205.0, 0, 255), min(255.0, 70.0 * bg_int)) / 255.0
        out[:, :, 2] = np.where(fg_mask, np.clip(b * 195.0, 0, 255), min(255.0, 80.0 * bg_int)) / 255.0
        return torch.from_numpy(out)[None,]

    def render_diagram(self, lighting_json, zoom=1.0):
        data = normalize_and_validate_scheme(json.loads(lighting_json))
        studio, camera, lights = data.get("studio", {}), data.get("camera", {}), data.get("lights", [])
        W, H = 900, 650
        img = Image.new("RGB", (W, H), "#fafafa")
        draw = ImageDraw.Draw(img)

        bg_dist, cam_dist = float(studio.get("model_to_bg_m", 3.0)), float(camera.get("distance_m", 1.85))
        pts = [(0.0, 0.0), (0.0, -bg_dist), (0.0, cam_dist)] + [(math.sin(math.radians(float(l.get("angle_deg", 0)))) * float(l.get("distance_m", 2.0)), math.cos(math.radians(float(l.get("angle_deg", 0)))) * float(l.get("distance_m", 2.0))) for l in lights]
        min_x, max_x, min_y, max_y = min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts)

        scale = max(35.0, min(260.0, min((W - 140) / max(max_x - min_x + 1.8, 2.2), (H - 130) / max(max_y - min_y + 1.5, 2.2)) * float(zoom)))
        cx, model_y = int(W / 2.0 - ((min_x + max_x) / 2.0) * scale), int(H / 2.0 - ((min_y + max_y) / 2.0) * scale)

        step = max(12, int(scale / 2))
        for x in range(cx % step, W, step): draw.line([(x, 0), (x, H)], fill="#e5e7eb", width=1)
        for y in range(model_y % step, H, step): draw.line([(0, y), (W, y)], fill="#e5e7eb", width=1)
        draw.rectangle([0, 0, W - 1, H - 1], outline="#d1d5db", width=2)

        is_studio = "студ" in studio.get("scene_type", "Студия").lower()
        bg_y, bg_w = int(model_y - bg_dist * scale), min(240, max(120, int(1.4 * scale)))
        if is_studio:
            draw.rectangle([cx - bg_w, bg_y - 8, cx + bg_w, bg_y + 4], fill="#9ca3af")
            draw.line([(cx - bg_w - 20, bg_y - 2), (cx + bg_w + 20, bg_y - 2)], fill="#4b5563", width=3)
        else:
            draw.line([(cx - bg_w, bg_y), (cx + bg_w, bg_y)], fill="#9ca3af", width=2)
        draw.line([(cx, bg_y + 6), (cx, model_y - 18)], fill="#9ca3af", width=2)
        draw.text((cx + 10, (bg_y + model_y) // 2 - 6), f"bg {bg_dist:.2f} m", fill="#6b7280")

        draw.ellipse([cx - 24, model_y - 14, cx + 24, model_y + 14], fill="#d1d5db", outline="#6b7280", width=2)
        draw.ellipse([cx - 10, model_y - 10, cx + 10, model_y + 10], fill="#374151")
        draw.polygon([(cx - 6, model_y + 8), (cx, model_y + 18), (cx + 6, model_y + 8)], fill="#374151")

        cam_id, cam_y = len(lights) + 1, int(model_y + cam_dist * scale)
        draw.line([(cx, model_y + 18), (cx, cam_y - 16)], fill="#9ca3af", width=2)
        draw.rectangle([cx - 16, cam_y - 12, cx + 16, cam_y + 12], fill="#111827", outline="#374151", width=2)
        draw.rectangle([cx - 8, cam_y - 18, cx + 8, cam_y - 12], fill="#374151")
        draw.text((cx - 4, cam_y - 6), str(cam_id), fill="#ffffff")
        draw.text((cx + 24, cam_y - 12), f"Camera {camera.get('focal_mm', 50)}mm", fill="#374151")
        draw.text((cx + 24, cam_y + 2), f"~ {cam_dist:.2f} m", fill="#111827")

        role_en = {"Рисующий": "Key", "Заполняющий": "Fill", "Контровой": "Rim", "На волосы": "Hair", "На фон": "Background", "Акцент": "Accent", "Отражатель": "Reflector"}
        for l in lights:
            ang, dist = float(l.get("angle_deg", 0)), float(l.get("distance_m", 2.0))
            col = l.get("color_hex") if str(l.get("color_hex")).startswith("#") and len(str(l.get("color_hex"))) in (4, 7) else "#9ca3af"
            lx, ly = int(cx + math.sin(math.radians(ang)) * dist * scale), int(model_y + math.cos(math.radians(ang)) * dist * scale)
            draw.line([(cx, model_y), (lx, ly)], fill=col, width=2)
            self._draw_light_symbol(draw, lx, ly, cx, model_y, l)
            tx, ty = (lx - 115, ly - 12) if (abs(ang) < 8 and dist > 0) else (lx - 32, ly + 36)
            draw.text((tx, ty), f"{role_en.get(l.get('role', 'Light'), l.get('role', 'Light'))} ({ang:+.0f} deg)", fill="#374151")
            ev_v = float(l.get("ev_offset", 0.0)); ev_s = "0.0 EV" if ev_v == 0 else f"{ev_v:+.1f} EV"; draw.text((tx, ty + 14), f"{dist:.2f} m | {ev_s}", fill="#111827")

        draw.rectangle([12, H - 50, W - 12, H - 10], fill="#fafafa")
        bar_px = int(scale)
        draw.line([(25, H - 24), (25 + bar_px, H - 24)], fill="#4b5563", width=3)
        draw.text((25 + bar_px // 2 - 10, H - 42), "1 m", fill="#4b5563")
        draw.text((W - 280, H - 34), f"Grid 50cm | Zoom {zoom:.1f}x | {studio.get('width_m', 10)}x{studio.get('length_m', 7)}m", fill="#6b7280")

        arr = np.array(img).astype(np.float32) / 255.0
        return (torch.from_numpy(arr)[None,], self._render_3d_mannequin(studio, lights))