ALLOWED_ROLES = [
    "Рисующий", "Заполняющий", "Контровой", "На волосы", "На фон", "Акцент", "Отражатель"
]

ALLOWED_LIGHT_TYPES = [
    "Импульсный свет", "Постоянный свет", "Френель (линза)", "Прожектор с гобо",
    "HMI — «солнце»", "LED-панель", "Большая LED-матрица", "Световой меч",
    "Кольцевой свет", "Кольцевая вспышка", "Накамерная вспышка",
    "Окно (естественный свет)", "Солнце", "Отражатель", "Флаг (чёрный)",
    "V-флет", "Рассеиватель (скрим)", "Лампа в кадре", "Свеча / гирлянда"
]

ALLOWED_MODIFIERS = [
    "без насадки", "Стандартный рефлектор", "Голая лампа",
    "Софтбокс 40×60", "Софтбокс 60×90", "Софтбокс 80×80", "Софтбокс 100×150",
    "Стрипбокс 30×90", "Стрипбокс 30×120", "Стрипбокс 40×180",
    "Октобокс 90", "Октобокс 120", "Октобокс 150", "Октобокс 180",
    "Глубокий параболический 90", "Глубокий параболический 120", "Параболический 150", "Параболический 210",
    "Портретная тарелка", "Портретная тарелка с чулком",
    "Зонт белый на отражение", "Зонт серебряный на отражение", "Зонт на просвет",
    "Фонарь (шар)", "Рефлектор с сотами", "Тубус", "Линза Френеля", "Оптическая насадка (гобо)",
    "белый", "серебро", "золото", "чёрный",
    "Окно с переплётом", "Жалюзи", "Широкие ставни", "Арочное окно", "Круглое окно-роза",
    "Решётка-ромбы", "Листва", "Блики воды", "Пятна света", "Точки"
]
LIGHTING_JSON_SCHEMA = {
    "type": "object",
    "required": ["analysis", "studio", "camera", "lights", "studio_equivalent"],
    "properties": {
        "analysis": {
            "type": "object",
            "required": ["reasoning", "confidence_pct"],
            "properties": {
                "reasoning": {"type": "string"},
                "confidence_pct": {"type": "integer", "minimum": 0, "maximum": 100}
            }
        },
        "studio": {
            "type": "object",
            "required": ["scene_type", "width_m", "length_m", "bg_type", "model_to_bg_m", "model_pose", "face_height_m"],
            "properties": {
                "scene_type": {"type": "string"},
                "width_m": {"type": "number"},
                "length_m": {"type": "number"},
                "bg_type": {"type": "string"},
                "model_to_bg_m": {"type": "number"},
                "model_pose": {"type": "string", "enum": ["стоя", "сидя", "лёжа"]},
                "face_height_m": {"type": "number"}
            }
        },
        "camera": {
            "type": "object",
            "required": ["focal_mm", "distance_m", "height_m", "key_aperture", "aperture_range", "shutter", "notes"],
            "properties": {
                "focal_mm": {"type": "integer"},
                "distance_m": {"type": "number"},
                "height_m": {"type": "number"},
                "key_aperture": {"type": "number"},
                "aperture_range": {"type": "string"},
                "shutter": {"type": "string"},
                "notes": {"type": "string"}
            }
        },
        "lights": {
            "type": "array",
            "minItems": 1,
            "maxItems": 8,
            "items": {
                "type": "object",
                "required": ["id", "role", "type", "modifier", "gel", "angle_deg", "distance_m", "height_m", "ev_offset", "color_hex"],
                "properties": {
                    "id": {"type": "integer"},
                    "role": {"type": "string", "enum": ALLOWED_ROLES},
                    "type": {"type": "string", "enum": ALLOWED_LIGHT_TYPES},
                    "modifier": {"type": "string", "enum": ALLOWED_MODIFIERS},
                    "gel": {"type": ["string", "null"]},
                    "angle_deg": {"type": "integer", "minimum": -180, "maximum": 180},
                    "distance_m": {"type": "number", "minimum": 0.3, "maximum": 8.0},
                    "height_m": {"type": "number", "minimum": 0.1, "maximum": 4.5},
                    "ev_offset": {"type": "number", "minimum": -5.0, "maximum": 4.0},
                    "color_hex": {"type": "string"}
                }
            }
        },
        "studio_equivalent": {"type": "string"}
    }
}