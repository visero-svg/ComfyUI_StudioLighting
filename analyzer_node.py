import io
import json
import base64
from PIL import Image
import numpy as np
from .ollama_client import AVAILABLE_MODELS, call_ollama_json

ANALYZE_PROMPT = """Ты — профессиональный гафер и студийный фотограф. Проанализируй фотографию и восстанови схему студийного света.
Определи по теням, бликам в глазах (catchlights), светотеневому рисунку на лице, освещенности фона и перспективе:
1. Оценку достоверности анализа (confidence_pct от 50 до 98) и краткое обоснование в 2-3 предложениях (reasoning: что видно по бликам в глазах, характеру теней и фону).
2. Параметры камеры (фокусное расстояние на полный кадр, расстояние до модели, высота камеры, примерная диафрагма и выдержка).
3. Размеры и тип фона, расстояние от модели до фона.
4. Все источники света и отражатели (Рисующий, Заполняющий, На фон, Акцент/Контровой, Отражатель).
Для каждого источника укажи:
- role: "Рисующий" | "Заполняющий" | "На фон" | "Акцент" | "Отражатель"
- type: "Импульсный свет" | "Постоянный свет" | "LED-панель" | "Отражатель"
- modifier: например "софтбокс 60x90", "линза Френеля, пучок 30°", "голая лампа", "октобокс 120", "портретная тарелка", "белый"
- gel: цвет фильтра ("синий", "оранжевый", "красный", "желтый" или null)
- angle_deg: угол по горизонтали относительно оси камера-модель (0° — за камерой, -45° — слева от камеры, +45° — справа от камеры, -135° / +135° — контровой сзади)
- distance_m: расстояние по полу от модели до прибора в метрах (от 0.8 до 4.5)
- height_m: высота центра прибора от пола в метрах (от 0.5 до 3.2)
- ev_offset: разница в ступенях экспозиции относительно рисующего света (для Рисующего = 0.0, для остальных отрицательное число, например -2.33, -1.33, -3.33, -4.33)
- color_hex: примерный HEX-цвет света (например "#ffffff", "#3b82f6" для синего, "#f97316" для оранжевого)

Верни ТОЛЬКО валидный JSON по следующей схеме:
{
  "analysis": {
    "confidence_pct": 87,
    "reasoning": "Прямоугольный блик в верхней части зрачка указывает на софтбокс сверху-слева под углом ~45°. Мягкий переход теней на скуле говорит о наличии заполняющего источника или отражателя справа."
  },
  "studio": {
    "width_m": 10,
    "length_m": 7,
    "bg_type": "Бумажный фон, серый",
    "model_to_bg_m": 3.1,
    "model_pose": "стоя",
    "face_height_m": 1.6
  },
  "camera": {
    "focal_mm": 50,
    "distance_m": 1.85,
    "height_m": 1.5,
    "key_aperture": 8.0,
    "aperture_range": "f/8–f/11",
    "shutter": "1/160–1/200 с",
    "notes": "Краткая заметка по особенностям схемы и постановке источников."
  },
  "lights": [
    {
      "id": 1,
      "role": "Рисующий",
      "type": "Импульсный свет",
      "modifier": "софтбокс 60×90",
      "gel": null,
      "angle_deg": -45,
      "distance_m": 2.2,
      "height_m": 3.0,
      "ev_offset": 0.0,
      "color_hex": "#fff8ee"
    }
  ]
}"""

class StudioLightAnalyzerNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "image": ("IMAGE",),
                "ollama_url": ("STRING", {"default": "http://127.0.0.1:11434"}),
                "model_name": (AVAILABLE_MODELS, {"default": "qwen3-vl:8b"}),
            }
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("lighting_json",)
    FUNCTION = "analyze_lighting"
    CATEGORY = "StudioLighting"

    def analyze_lighting(self, image, ollama_url, model_name):
        i = 255.0 * image[0].cpu().numpy()
        pil_img = Image.fromarray(np.clip(i, 0, 255).astype(np.uint8))

        vlm_img = pil_img.copy()
        vlm_img.thumbnail((512, 512), Image.Resampling.LANCZOS)
        buf_vlm = io.BytesIO()
        vlm_img.save(buf_vlm, format="JPEG", quality=82)
        b64_vlm = base64.b64encode(buf_vlm.getvalue()).decode("utf-8")

        parsed_json = call_ollama_json(ollama_url, model_name, ANALYZE_PROMPT, b64_image=b64_vlm)
        return (json.dumps(parsed_json, ensure_ascii=False, indent=2),)