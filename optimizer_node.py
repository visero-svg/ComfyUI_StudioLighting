from .validator import normalize_and_validate_scheme, optimize_light_count
import json
from .ollama_client import AVAILABLE_MODELS, call_ollama_json

OPTIMIZE_PROMPT_TEMPLATE = """Ты — опытный гафер и студийный фотограф. Перед тобой исходная схема света в формате JSON и пожелание фотографа по оптимизации количества или типа источников.
Адаптируй схему света так, чтобы максимально сохранить светотеневой рисунок и настроение исходного кадра, но строго уложиться в заданные ограничения пользователя.
Перенумеруй оставшиеся источники по порядку (id: 1, 2, 3...), скорректируй их углы, расстояния и ступени экспозиции (ev_offset), а в поле camera.notes добавь краткое пояснение, как адаптирована схема.

Ограничение / пожелание пользователя:
{user_prompt}

Исходный JSON схемы:
{source_json}

Верни ТОЛЬКО валидный обновлённый JSON той же структуры без пояснений."""

class StudioLightOptimizerNode:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "lighting_json": ("STRING", {"forceInput": True}),
                "optimization_prompt": ("STRING", {
                    "multiline": True,
                    "default": "",
                    "placeholder": "Например: Оставь максимум 2 источника (один софтбокс и отражатель). Если пусто — схема не меняется."
                }),
                "ollama_url": ("STRING", {"default": "http://127.0.0.1:11434"}),
                "model_name": (AVAILABLE_MODELS, {"default": "qwen3-vl:8b"}),
            }
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("lighting_json",)
    FUNCTION = "optimize_lighting"
    CATEGORY = "StudioLighting"

    def optimize_lighting(self, lighting_json, optimization_prompt, ollama_url, model_name):
        clean_prompt = (optimization_prompt or "").strip()
        if not clean_prompt:
            return (lighting_json,)

        prompt_text = OPTIMIZE_PROMPT_TEMPLATE.format(
            user_prompt=clean_prompt,
            source_json=lighting_json
        )
        optimized_data = call_ollama_json(ollama_url, model_name, prompt_text, b64_image=None)
        return (json.dumps(optimized_data, ensure_ascii=False, indent=2),)