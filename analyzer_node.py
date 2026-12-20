from .validator import normalize_and_validate_scheme
import io
import json
import base64
from PIL import Image
import numpy as np
from .ollama_client import AVAILABLE_MODELS, call_ollama_json

SCENE_MODES = [
    "Auto (Автоопределение)",
    "Studio (Студийный свет)",
    "Natural / Window (Окно и интерьер)",
    "Outdoor (Улица и пленэр)"
]

ANALYZE_PROMPT_TEMPLATE = """Ты — профессиональный гафер, оператор-постановщик и студийный фотограф. Проанализируй фотографию и восстанови схему освещения (это может быть студия, естественный свет от окна/интерьера, уличный пленэр или смешанный свет).

Режим анализа от пользователя: {scene_mode}

ПРАВИЛО ОПРЕДЕЛЕНИЯ СТОРОНЫ И УГЛА (angle_deg):
Определяй сторону строго с точки зрения ЗРИТЕЛЯ (камеры), глядя на фотографию:
- Посмотри, какая половина лица/объекта на снимке освещена ярче и куда отбрасывается тень.
- Если свет падает со стороны ЛЕВОГО края фотографии (тень уходит вправо, блик в левой части зрачка) -> angle_deg ОТРИЦАТЕЛЬНЫЙ (от -15 до -165).
- Если свет падает со стороны ПРАВОГО края фотографии (тень уходит влево, блик в правой части зрачка) -> angle_deg ПОЛОЖИТЕЛЬНЫЙ (от +15 до +165).
- 0° — строго фронтально от камеры; ±45° — классический портретный (Рембрандт/петля); ±90° — строго сбоку; ±135°..±165° — контровой сзади.

Определи по бликам в глазах (catchlights), характеру теней, цветовой температуре и фону:
1. В поле analysis.reasoning опиши: тип локации (студия / окно / улица / интерьер), с какой стороны кадра падает ключевой свет, куда направлена тень и форму блика в глазах. Укажи confidence_pct (от 50 до 98).
2. В поле studio: укажи scene_type ("Студия" | "Интерьер / Окно" | "Улица / Пленэр" | "Смешанный свет"), размеры локации, bg_type (например "Бумажный фон, серый", "Интерьер комнаты", "Городская улица / размытый фон") и model_to_bg_m.
3. В поле lights перечисли реальные источники света и модификаторы:
   - role: "Рисующий" | "Заполняющий" | "На фон" | "Акцент" | "Отражатель"
   - type: "Импульсный свет" | "Постоянный свет" | "LED-панель" | "Окно (естественный свет)" | "Солнце" | "Небо (рассеянный)" | "Интерьерный свет" | "Отражатель" | "Флаг (чёрный)"
   - modifier: например "софтбокс 60x90", "панорамное окно с тюлем", "прямое солнце", "открытое небо", "белый отражатель", "серебряный отражатель", "неон / лампа"
   - gel: цвет фильтра/оттенка ("синий", "оранжевый", "тёплый закатный", "холодный дневной" или null)
   - angle_deg: целое число от -180 до 180 (минус = левый край фото, плюс = правый край фото)
   - distance_m: расстояние в метрах (для Солнца/Неба укажи условное 4.5)
   - height_m: высота центра источника от пола/земли в метрах (для Солнца укажи 3.5..5.0)
   - ev_offset: разница в ступенях экспозиции относительно рисующего света (для Рисующего = 0.0, для остальных отрицательное число)
   - color_hex: примерный HEX-цвет света (например "#fff8ee", "#bae6fd" для неба, "#fde047" для солнца)
4. В поле studio_equivalent обязательно опиши, КАК ПОВТОРИТЬ ЭТОТ СВЕТ В СТУДИИ (2-4 предложения: какие модификаторы, на какой угол/высоту поставить и какие гели использовать, чтобы получить идентичный светотеневой рисунок в студийных условиях).

Верни ТОЛЬКО валидный JSON по следующей схеме:
{
  "analysis": {
    "reasoning": "Краткое обоснование: тип локации, направление ключевого света, характер теней и бликов.",
    "confidence_pct": 88
  },
  "studio": {
    "scene_type": "Интерьер / Окно",
    "width_m": 6,
    "length_m": 5,
    "bg_type": "Интерьер, стена в тени",
    "model_to_bg_m": 2.5,
    "model_pose": "стоя",
    "face_height_m": 1.6
  },
  "camera": {
    "focal_mm": 50,
    "distance_m": 2.0,
    "height_m": 1.5,
    "key_aperture": 2.8,
    "aperture_range": "f/2.0–f/4.0",
    "shutter": "1/250–1/1000 с (или HSS)",
    "notes": "Заметка по настройкам экспозиции, ND-фильтру или синхронизации."
  },
  "lights": [
    {
      "id": 1,
      "role": "Рисующий",
      "type": "Окно (естественный свет)",
      "modifier": "окно с рассеивающим тюлем",
      "gel": null,
      "angle_deg": 0,
      "distance_m": 1.5,
      "height_m": 1.8,
      "ev_offset": 0.0,
      "color_hex": "#f0f9ff"
    }
  ],
  "studio_equivalent": "Чтобы повторить этот свет в студии, установите большой октобокс 150 см или ростовой софтбокс 90×120 с двойным рассеивателем на том же азимуте на высоте уровня глаз и используйте большой белый отражатель с противоположной стороны."
}"""

class StudioLightAnalyzerNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "image": ("IMAGE",),
                "scene_mode": (SCENE_MODES, {"default": "Auto (Автоопределение)"}),
                "ollama_url": ("STRING", {"default": "http://127.0.0.1:11434"}),
                "model_name": (AVAILABLE_MODELS, {"default": "qwen3-vl:8b"}),
            }
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("lighting_json",)
    FUNCTION = "analyze_lighting"
    CATEGORY = "StudioLighting"

    def analyze_lighting(self, image, scene_mode, ollama_url, model_name):
        i = 255.0 * image[0].cpu().numpy()
        pil_img = Image.fromarray(np.clip(i, 0, 255).astype(np.uint8))

        vlm_img = pil_img.copy()
        vlm_img.thumbnail((512, 512), Image.Resampling.LANCZOS)
        buf_vlm = io.BytesIO()
        vlm_img.save(buf_vlm, format="JPEG", quality=82)
        b64_vlm = base64.b64encode(buf_vlm.getvalue()).decode("utf-8")

        prompt = ANALYZE_PROMPT_TEMPLATE.replace("{scene_mode}", scene_mode)
        parsed_json = normalize_and_validate_scheme(call_ollama_json(ollama_url, model_name, prompt, b64_image=b64_vlm), resolve_occlusion=True)
        return (json.dumps(parsed_json, ensure_ascii=False, indent=2),)