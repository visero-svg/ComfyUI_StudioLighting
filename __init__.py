from .analyzer_node import StudioLightAnalyzerNode
from .optimizer_node import StudioLightOptimizerNode
from .visualizer_node import StudioLightVisualizerNode
from .exporter_node import StudioLightHtmlExporterNode
from .gear_node import StudioLightGearPreviewNode

NODE_CLASS_MAPPINGS = {
    "StudioLightAnalyzerNode": StudioLightAnalyzerNode,
    "StudioLightOptimizerNode": StudioLightOptimizerNode,
    "StudioLightVisualizerNode": StudioLightVisualizerNode,
    "StudioLightHtmlExporterNode": StudioLightHtmlExporterNode,
    "StudioLightGearPreviewNode": StudioLightGearPreviewNode,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "StudioLightAnalyzerNode": "1. Studio Light Analyzer (Photo -> JSON)",
    "StudioLightOptimizerNode": "2. Studio Light Optimizer (Prompt -> JSON)",
    "StudioLightVisualizerNode": "3. Studio Light Visualizer (JSON -> Image)",
    "StudioLightHtmlExporterNode": "4. Studio Light HTML Exporter (JSON -> HTML)",
    "StudioLightGearPreviewNode": "5. Studio Light Gear List (JSON -> Text & Image)",
}

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS"]