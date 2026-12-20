ComfyUI_StudioLighting

English | Русский

English

A ComfyUI extension that reconstructs lighting setups from photographs using local Ollama Vision models. The package analyzes studio, outdoor, and interior lighting, lets you edit fixture placement in an interactive window, and generates a printable A4 Landscape lighting plot card.

What's New in Version 1.02

• Fullscreen Editor Mode — added the ability to expand the Studio Light Editor window to fullscreen for precise adjustments in complex multi-light setups.
• 360° Free Rotation — light sources, modifiers, and scene objects now support smooth full-circle rotation around their axis.
• Modifier & Light Beam Physics — implemented realistic falloff, hardness, and beam spread calculations depending on the modifier type (softboxes, reflectors, snoots, barn doors).
• 3D Mannequin Hairstyles — added hairstyle selection for the 3D preview model to better evaluate rim light, hair highlights, and cast shadows.
• Atmospheric Effects (Fog Machine & Wind) — introduced volumetric lighting simulation in haze/fog (light rays, contrast drop) along with wind direction and strength controls for hair and fabric dynamics.
• Furniture Library with Shadow & Collision Calculation — added basic prop items (chairs, tables, posing cubes, backdrops) that cast realistic shadows and check for collisions with light stands.
• Setup Connectivity Validation — automatic verification of pipeline connections and lighting layout parameters before rendering and report export.
• Extended Color Output — color characteristics for each light source are now displayed simultaneously in Kelvin (K) and Color Wheel Degrees (Hue, 0–360°).

Included Nodes

1. Studio Light Analyzer — detects location type, key light direction, catchlights, shadows, and exposure, and suggests a studio equivalent for outdoor or window-lit shots.
2. Studio Light Optimizer — recalculates the lighting setup to match a custom user-defined gear list from a text prompt.
3. Studio Light Visualizer — generates a 2D floor plan with fixture icons (sun, window, softboxes, reflectors) and a 3D lighting mannequin supporting hairstyles, furniture, atmosphere, and beam physics.
4. Studio Light HTML Exporter — compiles a standalone report (A4 Landscape for PDF) featuring a scalable diagram, camera POV, tilt angles, color temperature (K / °), and gear list. Image input is optional.
5. Studio Light Gear List — outputs a text and graphical checklist of equipment and camera settings.
6. Studio Light Editor — opens a modal and fullscreen editor with drag-and-drop light placement, 360° rotation, modifier catalog, furniture library, atmospheric effects, setup validation, and 8 built-in portrait presets.

Installation


Via ComfyUI Manager

Open Install via Git URL, enter visero-svg/ComfyUI_StudioLighting, and restart the UI.

Manual Installation

Clone the repository into ComfyUI/custom_nodes and install dependencies from requirements.txt (Pillow, numpy).

Ollama Setup

Install Ollama and pull the qwen3-vl:8b model (or qwen2.5vl:3b for GPUs with 4 GB VRAM).

Running the Ready-Made Workflow

Drag and drop workflows/studio_light_workflow.json into the ComfyUI workspace — ComfyUI Manager will automatically prompt you to install the missing extension. When building a lighting diagram from scratch in the editor, connecting a source image is not required.

Русский

Расширение для ComfyUI, восстанавливающее схемы освещения по фотографии через локальные Vision-модели Ollama. Пакет анализирует студийный, уличный и интерьерный свет, позволяет редактировать расстановку приборов в интерактивном окне и формирует печатную карточку A4 Landscape.

Что нового в версии 1.02

• Полноэкранный режим редактора — добавлена возможность развернуть окно Studio Light Editor на весь экран для точной работы со сложными многоприборными схемами.
• Свободное вращение на 360° — источники света, модификаторы и объекты сцены теперь поддерживают плавный поворот на полный круг вокруг своей оси.
• Физика модификаторов и световых пучков — реализован корректный расчёт рассеивания, жёсткости и угла раскрытия светового потока в зависимости от типа насадки (софтбоксы, рефлекторы, тубусы, шторки).
• Причёски 3D-манекена — добавлен выбор причёсок для модели в 3D-превью, что позволяет точнее оценивать контровой свет, блики на волосах и падающие от них тени.
• Атмосферные эффекты (дым-машина и ветер) — появилась симуляция объёмного света в дымке (лучи, падение контраста) и настройка направления/силы ветра для динамики волос и ткани.
• Библиотека мебели с расчётом теней и коллизий — добавлены базовые предметы интерьера (стулья, столы, кубы, фоны), которые отбрасывают реалистичные тени и проверяются на пересечение с приборами.
• Валидация связности схемы — автоматическая проверка пайплайна и расстановки на корректность параметров перед рендером и экспортом отчёта.
• Расширенный вывод цвета — цветовые характеристики каждого источника теперь отображаются одновременно в Кельвинах (K) и в градусах цветового круга (Hue, 0–360°).

Состав нод

1. Studio Light Analyzer — определяет тип локации, направление ключевого света, блики, тени, экспозицию и предлагает студийный аналог для уличных или оконных кадров.
2. Studio Light Optimizer — пересчитывает схему под заданный пользователем набор приборов по текстовому описанию.
3. Studio Light Visualizer — строит 2D-план расстановки с иконками приборов (солнце, окно, софтбоксы, отражатели) и 3D-манекен светотени с поддержкой причёсок, мебели, атмосферы и физики пучков.
4. Studio Light HTML Exporter — собирает автономный отчёт (альбомный A4 для PDF) с масштабируемой схемой, видом из камеры, углами наклона, цветовой температурой (K / °) и списком оборудования. Вход изображения опционален.
5. Studio Light Gear List — выводит текстовый и графический чек-лист снаряжения и настроек камеры.
6. Studio Light Editor — открывает модальный и полноэкранный редактор с перетаскиванием приборов мышкой, вращением на 360°, каталогом насадок, библиотекой мебели, атмосферными эффектами, валидацией схемы и 8 готовыми портретными пресетами.

Установка


Через ComfyUI Manager

Откройте раздел установки по ссылке (Install via Git URL), укажите адрес репозитория visero-svg/ComfyUI_StudioLighting и перезапустите интерфейс.

Вручную

Клонируйте проект в директорию ComfyUI/custom_nodes и установите зависимости из requirements.txt (Pillow, numpy).

Настройка Ollama

Установите Ollama и загрузите модель qwen3-vl:8b (или qwen2.5vl:3b для видеокарт с 4 ГБ памяти).

Запуск готового пайплайна

Перетащите файл workflows/studio_light_workflow.json в рабочее окно ComfyUI — менеджер расширений автоматически предложит установить недостающий пакет. При создании схемы с нуля в редакторе подключение исходной фотографии не требуется.
