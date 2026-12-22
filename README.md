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

## Лицензия 3D-ассетов

3D-модели голов в этом репозитории (в папке `/web/models`) взяты из открытого каталога [Mint.gg Free 3D Head Models](https://mint.gg) и распространяются по лицензии **CC0 1.0 Universal** (общественное достояние). Вы можете свободно копировать, изменять и использовать их в любых проектах без ограничений.

Что нового в версии 1.07

• Абсолютная фотометрия и закон обратных квадратов (1/d²):
	• добавлен расчёт реальной освещённости на модели в Люксах (лк), эквивалентной рабочей диафрагмы (f/) на лице и требуемой энергии приборов в физических единицах (Джоули / Ws и дробь мощности 1/1 … 1/64 для импульсного света, Ватты и процент диммера для постоянного);
	• реализован динамический пересчёт яркости на модели по закону обратных квадратов (1/d²) при перемещении приборов или самой модели по 2D-холсту;
	• в инспектор камеры добавлены параметры ISO и Рабочая диафрагма (f/), калибрующие экспозицию сцены и живого 3D-превью.
• Физические шкалы и ползунки управления мощностью приборов:
	• для приборов постоянного света (LED) регулировка мощности переведена на ползунок диммера от 0% до 100% с шагом 10%;
	• для импульсных приборов (вспышек) регулировка переведена на ползунок стопов экспозиции от 5.0 до 10.0 с шагом 0.5 (где 10.0 — полная мощность 1/1), а также добавлен выбор номинальной мощности прибора (200–1200 Дж / 60–600 Вт).
• Оптическая связка камеры и фокусного расстояния (FOV):
	• установлена прямая пропорциональная зависимость фокусного расстояния объектива (мм) от дистанции между камерой и моделью при их перемещении;
	• на 2D-плане студии добавлена визуализация реального угла обзора полнокадрового объектива (FOV), а в окне 3D-просмотра — синхронное изменение крупности кадра при смене фокусного расстояния.


Что нового в версии 1.06

• Обновлённая библиотека моделей, кадрирование и вертикальный наклон:
	• рекурсивное сканирование вложенных папок внутри web/models/ с понятными русскими названиями моделей в едином селекторе, автоматическим подбором тона кожи и удалением лишнего выбора цвета волос;
	• автоматическое портретное кадрирование по плечи для полноростовых моделей без обрезки сетки и увеличенный масштаб модели в окне просмотра;
	• ручная регулировка вертикального наклона (tilt_deg) для приборов и отражателей в инспекторе.
• Физика пассивного отражателя как 3D-плоскости (-0.5 EV):
	• отражатель переведён в пассивные объекты (без конуса активного прибора по умолчанию): рассчитывается как 3D-плоскость (1.0 м) с учётом горизонтального (aim_deg) и вертикального (tilt_deg) наклона;
	• перехватывает падающий поток от активных источников и проецирует на 2D-схему и 3D-модель конус отражённого света по закону отражения с ослаблением -0.5 EV.
• Физика чёрного флага и 3D-теней от предметов интерьера:
	• чёрный флаг (1.0 × 2.0 м) физически отсекает световые лучи и отбрасывает теневой сектор на 2D-плане, 3D-модели и отражателях;
	• предметы интерьера учитывают свою реальную высоту и поворот при перекрытии лучей: перегородка «Фон» полностью блокирует поток, а остальная мебель и декор дают мягкое притенение до 0.25 EV.

Что нового в версии 1.05

• Переход на WebGL 3D-превью с полигональными .glb / .obj моделями:
	• поддержка загрузки реальных 3D-моделей головы/бюста из папки web/models/ с выбором тона кожи и рельефным шейдингом (SSS + микрорельеф).
• Свободная кинематика модели и фотоаппарата на 2D-плане:
	• независимое перемещение и вращение модели на 2D-холсте студии за ручку направления взгляда с постоянным автонаведением объектива фотоаппарата на модель;
	• синхронный пересчёт относительного ракурса головы и углов источников света в окне 3D-просмотра, а также свободное зуммирование колёсиком мыши и панорамирование кадра в 3D-окне.

Что нового в версии 1.04

• Нормировка и фотометрия в EV (±7.0 EV):
	• автоматическая привязка рисующего источника к 0.0 EV с расчётом реальных ступеней экспозиции (ΔEV) для заполняющего, контрового, фонового света и отражателей по зонам лица, контура и фона, а также по закону обратных квадратов и КПД насадок;
	• вывод уровней EV непосредственно на 2D-схемах (в редакторе, PNG-визуализаторе и HTML-отчёте) и свободная регулировка мощности любого прибора в пределах -7.0 … +7.0 EV.
• Улучшенная физика освещения и контрастная кривая в редакторе:
	• пересчёт падающей на модель освещённости строго по углу направления луча прибора относительно модели с учётом диаграммы направленности насадки;
	• учёт отражённого света от светлого фона / циклорамы (wrap-around), взаимного отражения от тела модели и добавление S-образной контрастной кривой в 3D-превью.
• Интеллектуальные приоритеты режимов съёмки и проверки по тени:
	• работа селектора режимов («Студия», «Интерьер / Окно», «Улица / Солнце», «Ночь / Неон»): понижение приоритета искусственных приборов на улице и у окна, приоритет источников постоянного света в неоновых сценах;
	• ограничение количества источников типа «Солнце» (не более одного в сцене с автоматической конвертацией дублей в отражатели или заполнение);
	• проверка направления рисующего света по отбрасываемой тени модели на исходном референсе и автокоррекция при расхождении.
• Быстрый экспорт без перезапуска AI:
	• добавлен переключатель use_edited_only («Только из редактора (без AI)») в StudioLightEditorNode для мгновенной пересборки отчётов и 3D-превью без повторного обращения к VLM.

Что нового в версии 1.03

• Фотометрический анализ и EXIF (0. Studio Light CV & EXIF Meter):
	• предварительный расчёт перепадов освещения (лево/право, верх/низ в EV) с приоритетом зоны лица, контраста светотени, баланса белого (K) и извлечение EXIF-параметров камеры (FocalLength, FNumber, ExposureTime, ISO) с принудительным сбросом кэша при каждом запуске.
• Двухэтапный VLM-конвейер и авторемонт JSON:
	• оптимизированная работа с локальными моделями Ollama (qwen3-vl:8b, qwen2.5vl:7b и др.) с автоматической выгрузкой VRAM ComfyUI, подавлением длинных внутренних рассуждений и восстановлением JSON.
• Усиленная валидация и защита от перекрытия камеры:
	• строгий приоритет источников света с автоматическим удалением несовместимых модификаторов и масок гобо;
	• отсечение источников постоянного света при съёмке с закрытой диафрагмой (f/5.6+) и короткой выдержкой (1/125 с и короче);
	• сверка вычисленной 3D-модели освещения с исходным референсом, защита от перекрытия конуса обзора камеры и подбор ближайших цветов для гелевых фильтров (без технических HEX-кодов).
• Увеличенное 3D-превью и двойной экспорт HTML-отчётов:
	• окно живого 3D-превью увеличено до 240×240 (340×340 во весь экран), добавлены режимы «Вкл/Выкл» и «Соло» для изолированной проверки приборов;
	• независимое сохранение двух HTML-отчётов: аналитического (с исходным референсом) и отчёта из виртуальной студии без перезаписи файлов.

Что нового в версии 1.02

• Полноэкранный режим редактора:
	• добавлена возможность развернуть окно Studio Light Editor на весь экран для точной работы со сложными многоприборными схемами.
• Свободное вращение на 360°:
	• источники света, модификаторы и объекты сцены поддерживают плавный поворот на полный круг вокруг своей оси.
• Физика модификаторов и световых пучков:
	• реализован расчёт рассеивания, жёсткости и угла раскрытия светового потока в зависимости от типа насадки (софтбоксы, рефлекторы, тубусы, шторки).
• Причёски 3D-манекена:
	• добавлен выбор причёсок для модели в 3D-превью для оценки контрового света, бликов на волосах и падающих от них теней.
• Атмосферные эффекты (дым-машина и ветер):
	• симуляция объёмного света в дымке (лучи, падение контраста) и настройка направления/силы ветра для динамики волос и ткани.
• Библиотека мебели с расчётом теней и коллизий:
	• добавлены предметы интерьера (Фон, Стул, Стол, Куб/подиум, Диван, Кресло, Кровать, Ковёр, Растение в кадке), отбрасывающие тени на пол и проверяемые на пересечение с приборами и моделью (SAT).
• Базовая валидация и расширенный вывод цвета:
	• автоматическая проверка связности схемы перед рендером и экспортом отчёта;
	• отображение цветовых характеристик источников в Кельвинах (K) и градусах цветового круга (0°–360°).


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
