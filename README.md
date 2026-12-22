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

## 3D Assets License

The 3D head models included in this repository (located in the `/web/models` directory) are sourced from [Mint.gg Free 3D Head Models](https://mint.gg) and are dedicated to the public domain under the **CC0 1.0 Universal** license. You are free to copy, modify, and distribute them without restriction.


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

## Лицензия 3D-ассетов

3D-модели голов в этом репозитории (в папке `/web/models`) взяты из открытого каталога [Mint.gg Free 3D Head Models](https://mint.gg) и распространяются по лицензии **CC0 1.0 Universal** (общественное достояние). Вы можете свободно копировать, изменять и использовать их в любых проектах без ограничений.


## Что нового в версии 1.03

* **Фотометрический анализ и EXIF (`0. Studio Light CV & EXIF Meter`)**: предварительный расчёт перепадов освещения (лево/право, верх/низ в EV) с приоритетом зоны лица, контраста светотени, баланса белого (K) и извлечение EXIF-параметров камеры (`FocalLength`, `FNumber`, `ExposureTime`, `ISO`) с принудительным сбросом кэша при каждом запуске.
* **Двухэтапный VLM-конвейер и авторемонт JSON**: оптимизированная работа с локальными моделями Ollama (`qwen3-vl:8b`, `qwen2.5vl:7b` и др.) с автоматической выгрузкой VRAM ComfyUI, подавлением длинных внутренних рассуждений и восстановлением JSON.
* **Усиленная валидация и фотометрическая оптимизация**:
  * строгий приоритет источников света с автоматическим удалением несовместимых модификаторов и масок гобо;
  * отсечение источников постоянного света при съёмке с закрытой диафрагмой (`f/5.6+`) и короткой выдержкой (`1/125 с` и короче);
  * сверка вычисленной 3D-модели освещения с исходным референсом и автоматическая защита от перекрытия конуса обзора камеры;
  * нормировка экспозиции относительно рисующего света (`0.0 EV`) с вычислением реальных ступеней для остальных источников по закону обратных квадратов и КПД насадок;
  * вывод цветовой температуры в Кельвинах (`K`), цветного света в градусах цветового круга (`0°–360°`) и ближайших цветов для гелевых фильтров (без технических HEX-кодов).
* **Расширенный интерактивный `Studio Light Editor` (виртуальная студия)**:
  * полноэкранный режим работы и увеличенное окно живого 3D-превью (`240×240` / `340×340`) с честным экспозиционным расчётом в диапазоне `±7.0 EV`, отражённым светом от светлого фона и тела модели;
  * свободное вращение приборов, дым-машины и вентилятора на `360°` по горизонтали;
  * библиотека предметов интерьера и фона (*Фон, Стул, Стол, Куб/подиум, Диван, Кресло, Кровать, Ковёр, Растение в кадке*) с расчётом отбрасываемых теней и коллизий (SAT);
  * режимы «Вкл/Выкл» и «Соло» для изолированной проверки каждого прибора.
* **Двойной экспорт HTML-отчётов**: независимое сохранение аналитического отчёта (с исходным референсом) и отчёта из виртуальной студии без перезаписи файлов.


Что нового в версии 1.04

• Нормировка и фотометрия в EV (±7.0 EV):
	• автоматическая привязка рисующего источника к 0.0 EV с расчётом реальных ступеней экспозиции (ΔEV) для заполняющего, контрового, фонового света и отражателей по зонам лица, контура и фона, а также по закону обратных квадратов и КПД насадок;
	• вывод уровней EV непосредственно на 2D-схемах (в редакторе, PNG-визуализаторе и HTML-отчёте);
	• свободная регулировка мощности любого прибора в пределах -7.0 … +7.0 EV в Studio Light Editor.
• Улучшенная физика и визуализация в Studio Light Editor:
	• пересчёт падающей на модель освещённости строго по углу направления луча прибора относительно модели с учётом диаграммы направленности насадки;
	• учёт отражённого света от светлого фона / циклорамы (wrap-around) и взаимного отражения от тела модели;
	• добавление S-образной контрастной кривой и линейного экспозиционного расчёта в живом 3D-превью редактора, а также увеличение окна 3D-превью (240×240 в обычном режиме и 340×340 во весь экран).
• Интеллектуальные приоритеты режимов съёмки и строгие проверки:
	• полноценная работа селектора режимов («Студия», «Интерьер / Окно», «Улица / Солнце», «Ночь / Неон»): понижение приоритета искусственных приборов на улице и у окна, приоритет источников постоянного света в неоновых сценах;
	• ограничение количества источников типа «Солнце» (не более одного в сцене с автоматической конвертацией дублей в отражатели или заполнение);
	• проверка направления рисующего света по отбрасываемой тени модели на исходном референсе и автокоррекция при расхождении;
	• приоритет зоны лица (Face-Priority) при фотометрическом анализе кадра.
• Быстрый экспорт из редактора без перезапуска AI:
	• добавлен переключатель use_edited_only («Только из редактора (без AI)») в StudioLightEditorNode для мгновенной пересборки отчётов и 3D-превью без повторного обращения к VLM.

Что нового в версии 1.04

• WebGL 3D-превью с реальными .glb / .obj моделями и синхронной геометрией:
	• поддержка полигональных 3D-моделей из папки web/models/ (включая вложенные директории) с понятными названиями в едином селекторе и выбором тона кожи;
	• независимое перемещение и вращение модели на 2D-холсте студии за ручку направления взгляда с автоматическим наведением объектива фотоаппарата на модель и синхронным отображением ракурса в окне 3D-превью;
	• масштабирование (зум колёсиком) и панорамирование кадра в увеличенном окне 3D-просмотра (240×240 / 340×340 во весь экран), а также S-образная контрастная кривая.
• Усиленная физика, режимы съёмки и проверки:
	• расчёт падающего на модель света строго по углу направления луча относительно модели и диаграмме направленности насадки;
	• учёт отражённого света от светлого фона / циклорамы и взаимного отражения от тела модели;
	• интеллектуальные приоритеты режимов съёмки (Студия, Интерьер / Окно, Улица / Солнце, Ночь / Неон): приоритет естественного света на улице/у окна, не более одного «Солнца» в сцене, постоянный свет для неона, отсечение постоянного света при коротких выдержках и проверка направления света по отбрасываемой тени модели на референсе.
• Быстрый экспорт из редактора без перезапуска AI:
	• добавлен переключатель use_edited_only («Только из редактора (без AI)») в StudioLightEditorNode для мгновенной пересборки отчётов без повторного обращения к VLM.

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
