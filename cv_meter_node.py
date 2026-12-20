import json
from .cv_analyzer import analyze_image_cv_cues

class StudioLightCvMeterNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "image": ("IMAGE",),
            }
        }

    RETURN_TYPES = ("STRING", "STRING")
    RETURN_NAMES = ("cv_report", "exif_json")
    FUNCTION = "measure_image"
    CATEGORY = "StudioLighting"

    @classmethod
    def IS_CHANGED(cls, image):
        # NaN в Python не равен сам себе (NaN != NaN), поэтому ComfyUI принудительно сбрасывает кэш ноды при каждом запуске
        return float("NaN")

    def measure_image(self, image):
        cv_report, exif_data = analyze_image_cv_cues(image)
        return (cv_report, json.dumps(exif_data, ensure_ascii=False))