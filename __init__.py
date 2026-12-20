from .cv_meter_node import StudioLightCvMeterNode
from .analyzer_node import StudioLightAnalyzerNode
from .optimizer_node import StudioLightOptimizerNode
from .visualizer_node import StudioLightVisualizerNode
from .exporter_node import StudioLightHtmlExporterNode
from .gear_node import StudioLightGearPreviewNode
from .editor_node import StudioLightEditorNode

NODE_CLASS_MAPPINGS = {
    "StudioLightCvMeterNode": StudioLightCvMeterNode,
    "StudioLightAnalyzerNode": StudioLightAnalyzerNode,
    "StudioLightOptimizerNode": StudioLightOptimizerNode,
    "StudioLightVisualizerNode": StudioLightVisualizerNode,
    "StudioLightHtmlExporterNode": StudioLightHtmlExporterNode,
    "StudioLightGearPreviewNode": StudioLightGearPreviewNode,
    "StudioLightEditorNode": StudioLightEditorNode,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "StudioLightCvMeterNode": "0. Studio Light CV & EXIF Meter",
    "StudioLightAnalyzerNode": "1. Studio Light Analyzer (Photo -> JSON)",
    "StudioLightOptimizerNode": "2. Studio Light Optimizer (Prompt -> JSON)",
    "StudioLightVisualizerNode": "3. Studio Light Visualizer (JSON -> Image)",
    "StudioLightHtmlExporterNode": "4. Studio Light HTML Exporter (JSON -> HTML)",
    "StudioLightGearPreviewNode": "5. Studio Light Gear List (JSON -> Text & Image)",
    "StudioLightEditorNode": "6. Studio Light Editor (Interactive)",
}

WEB_DIRECTORY = "./web"

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]