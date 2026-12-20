from .cv_analyzer import analyze_image_cv_cues, verify_scheme_against_reference, compute_photometric_evs
from .validator import normalize_and_validate_scheme, enforce_aperture_light_type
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
                "scene_mode": (["Auto (Автоопределение)", "Студия", "Интерьер / Окно", "Улица / Солнце", "Ночь / Неон"], {"default": "Auto (Автоопределение)"}),
                "ollama_url": ("STRING", {"default": "http://127.0.0.1:11434"}),
                "model_name": (AVAILABLE_MODELS, {"default": "qwen3-vl:8b"}),
            },
            "optional": {
                "cv_report": ("STRING", {"forceInput": True}),
            }
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("lighting_json",)
    FUNCTION = "analyze_lighting"
    CATEGORY = "StudioLighting"

    @classmethod
    def IS_CHANGED(cls, **kwargs):
        return float("NaN")

    def analyze_lighting(self, image, scene_mode, ollama_url, model_name, cv_report=None):
        i = 255.0 * image[0].cpu().numpy()
        pil_img = Image.fromarray(np.clip(i, 0, 255).astype(np.uint8))

        vlm_img = pil_img.copy()
        vlm_img.thumbnail((768, 768), Image.Resampling.LANCZOS)
        buf_vlm = io.BytesIO()
        vlm_img.save(buf_vlm, format="JPEG", quality=82)
        b64_vlm = base64.b64encode(buf_vlm.getvalue()).decode("utf-8")

        prompt = ANALYZE_PROMPT_TEMPLATE.replace("{scene_mode}", scene_mode)
        auto_cv, exif_data = analyze_image_cv_cues(image)
        cv_report = cv_report if (cv_report and cv_report.strip()) else auto_cv
        prompt = prompt + "\n\n" + cv_report + "\nОбязательно опирайся на эти замеры при выборе углов, контраста EV, размера насадок и параметров камеры."
        # ИТЕРАЦИЯ 1: Быстрый визуальный проход (только геометрия сцены и приборы, минимум токенов)
        is_manual_scene = scene_mode and "auto" not in scene_mode.lower()
        mode_extra = ""
        if is_manual_scene:
            sm_low = scene_mode.lower()
            if "улиц" in sm_low or "окн" in sm_low or "солнц" in sm_low:
                mode_extra = " ПРИОРИТЕТ ЕСТЕСТВЕННОГО СВЕТА: использование любых искусственных осветительных приборов имеет НИЗКИЙ приоритет! Опирайся на Солнце / Окно и пассивные отражатели/флаги, не добавляй лишние вспышки или LED без крайней необходимости."
            elif "неон" in sm_low or "ноч" in sm_low:
                mode_extra = " ПРИОРИТЕТ ПОСТОЯННОГО СВЕТА: отдавай предпочтение приборам постоянного света (LED-панель, Световой меч, Постоянный свет, Френель) с цветными акцентами вместо импульсных вспышек."
        mode_rule = f"ОБЯЗАТЕЛЬНЫЙ РЕЖИМ СЪЁМКИ (выбран пользователем): «{scene_mode}». Тип сцены scene_type ДОЛЖЕН быть «{scene_mode}».{mode_extra}\n" if is_manual_scene else ""
        iter1_prompt = (
            mode_rule +
            "ПРИОРИТЕТ ЛИЦА: вычисляй углы, высоту, жёсткость насадок и контраст в первую очередь по светотени и бликам на ЛИЦЕ модели (игнорируя тёмную или светлую одежду). Изучи блики в глазах, тень под носом, контур от светлого фона и опиши РЕАЛЬНУЮ схему света на этом кадре.\n"
            "ЗАПРЕЩЕНО копировать стандартные значения — вычисли реальные углы (-180..+180), дистанции (м), высоты (м) и насадки именно для этого фото.\n"
            "Верни JSON строго по структуре (подставь реальные значения вместо <...>):\n"
            '{"scene_type":"<Студия|Интерьер / Окно|Улица / Солнце|Ночь / Неон>","bg_type":"<описание фона>","model_to_bg_m":<число>,"model_pose":"<стоя|сидя|лёжа>","focal_mm":<число>,'
            '"lights":[{"role":"<Рисующий|Заполняющий|Контровой|На волосы|На фон|Акцент|Отражатель>","type":"<тип из словаря>","modifier":"<насадка из словаря>","gel":<строка или null>,"angle_deg":<целое -180..180>,"distance_m":<число>,"height_m":<число>,"ev_offset":<число>,"color_hex":"<#hex>"}]}\n'
            "Словарь type: Импульсный свет, Постоянный свет, Френель (линза), Прожектор с гобо, LED-панель, Световой меч, Кольцевой свет, Окно (естественный свет), Солнце, Отражатель, Флаг (чёрный), V-флет.\n"
            "Словарь modifier: без насадки, Стандартный рефлектор, Голая лампа, Софтбокс 40×60, Софтбокс 60×90, Софтбокс 80×80, Софтбокс 100×150, Стрипбокс 30×90, Стрипбокс 30×120, Октобокс 90, Октобокс 120, Октобокс 150, Октобокс 180, Портретная тарелка, Зонт белый на отражение, Зонт на просвет, Рефлектор с сотами, Тубус, белый, серебро, золото, чёрный, Окно с переплётом, Жалюзи, Листва.\n"
            + cv_report
        )
        raw_step1 = call_ollama_json(ollama_url, model_name, iter1_prompt, b64_image=b64_vlm)

        # ИТЕРАЦИЯ 2: Быстрый текстовый проход без картинки (обоснование, студийный аналог и детализация)
        iter2_prompt = (mode_rule + 
            "На основе первичной детекции и CV-замеров оформи полный JSON схемы освещения (reasoning в 2-3 предложениях, studio_equivalent в 2 предложениях, без HEX-кодов в тексте).\n"
            f"Первичная детекция: {json.dumps(raw_step1, ensure_ascii=False)}\n{cv_report}\n"
            'Формат: {"analysis":{"reasoning":"...","confidence_pct":90},"studio":{"scene_type":"...","width_m":8,"length_m":6,"bg_type":"...","model_to_bg_m":2.5,"model_pose":"стоя","face_height_m":1.6},"camera":{"focal_mm":50,"distance_m":2.0,"height_m":1.5,"key_aperture":8.0,"aperture_range":"f/8","shutter":"1/160 с","notes":"..."},"lights":[...],"studio_equivalent":"..."}'
        )
        raw_step2 = call_ollama_json(ollama_url, model_name, iter2_prompt, b64_image=None)
        if not raw_step2.get("lights") and raw_step1.get("lights"):
            raw_step2["lights"] = raw_step1["lights"]
        parsed_json = normalize_and_validate_scheme(raw_step2, resolve_occlusion=True)
        
        if False:
            parsed_json = normalize_and_validate_scheme(call_ollama_json(ollama_url, model_name, prompt, b64_image=b64_vlm), resolve_occlusion=True)
        
        if exif_data.get("focal_mm"):
            parsed_json.setdefault("camera", {})["focal_mm"] = int(round(exif_data["focal_mm"]))
        if exif_data.get("aperture"):
            parsed_json.setdefault("camera", {})["key_aperture"] = float(exif_data["aperture"])
            parsed_json["camera"]["aperture_range"] = f"f/{exif_data['aperture']}"
        if exif_data.get("shutter"):
            parsed_json.setdefault("camera", {})["shutter"] = exif_data["shutter"]
        parsed_json = enforce_aperture_light_type(parsed_json)
        parsed_json = verify_scheme_against_reference(parsed_json, image)
        parsed_json = compute_photometric_evs(parsed_json, image)
        if is_manual_scene:
            parsed_json.setdefault("studio", {})["scene_type"] = scene_mode
        parsed_json = normalize_and_validate_scheme(parsed_json, resolve_occlusion=True)
        return (json.dumps(parsed_json, ensure_ascii=False, indent=2),)