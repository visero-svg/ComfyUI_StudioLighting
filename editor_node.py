from .validator import normalize_and_validate_scheme
import json

DEFAULT_SCHEME = {
    "analysis": {
        "reasoning": "Схема создана вручную в интерактивном редакторе.",
        "confidence_pct": 100
    },
    "studio": {
        "scene_type": "Студия",
        "width_m": 8,
        "length_m": 6,
        "bg_type": "Бумажный фон, серый",
        "model_to_bg_m": 2.5,
        "model_pose": "стоя",
        "face_height_m": 1.6
    },
    "camera": {
        "focal_mm": 50,
        "distance_m": 2.0,
        "height_m": 1.5,
        "key_aperture": 8.0,
        "aperture_range": "f/8",
        "shutter": "1/160 с",
        "notes": "Ручная расстановка приборов."
    },
    "lights": [
        {
            "id": 1,
            "role": "Рисующий",
            "type": "Импульсный свет",
            "modifier": "софтбокс 60×90",
            "gel": None,
            "angle_deg": -45,
            "distance_m": 1.8,
            "height_m": 2.2,
            "ev_offset": 0.0,
            "color_hex": "#fff8ee"
        }
    ],
    "studio_equivalent": ""
}

class StudioLightEditorNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "edited_json": ("STRING", {"multiline": True, "default": ""}),
                "use_edited_only": ("BOOLEAN", {"default": False, "label_on": "Только из редактора (без AI)", "label_off": "Полный цикл (с AI)"}),
            },
            "optional": {
                "lighting_json": ("STRING", {"forceInput": True, "lazy": True}),
            }
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("lighting_json",)
    FUNCTION = "apply_edits"
    OUTPUT_NODE = True
    CATEGORY = "StudioLighting"

    def check_lazy_status(self, edited_json, use_edited_only=False, lighting_json=None):
        if use_edited_only and (edited_json or "").strip():
            return []
        if lighting_json is None:
            return ["lighting_json"]
        return []

    def apply_edits(self, edited_json, use_edited_only=False, lighting_json=None):
        raw = (edited_json or "").strip()
        if raw:
            try:
                parsed = normalize_and_validate_scheme(json.loads(raw))
                res_str = json.dumps(parsed, ensure_ascii=False, indent=2)
                return {"ui": {"upstream_json": [lighting_json or res_str]}, "result": (res_str,)}
            except Exception:
                pass

        if lighting_json and lighting_json.strip():
            try:
                parsed = normalize_and_validate_scheme(json.loads(lighting_json))
                res_str = json.dumps(parsed, ensure_ascii=False, indent=2)
                return {"ui": {"upstream_json": [res_str]}, "result": (res_str,)}
            except Exception:
                pass

        fallback = json.dumps(DEFAULT_SCHEME, ensure_ascii=False, indent=2)
        return {"ui": {"upstream_json": [fallback]}, "result": (fallback,)}