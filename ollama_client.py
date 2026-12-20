import ast
import json
import re
import urllib.request
import urllib.error

AVAILABLE_MODELS = [
    "qwen3-vl:8b",
    "qwen2.5vl:7b",
    "qwen2.5vl:32b",
    "llama3.2-vision:11b",
    "minicpm-v:8b",
    "llava:13b",
    "gemma3:12b"
]

def _free_comfy_vram():
    try:
        import comfy.model_management as mm
        mm.unload_all_models()
        mm.soft_empty_cache()
    except Exception:
        pass

def _extract_json_obj(raw_text):
    text = re.sub(r"<think>.*?</think>", "", (raw_text or ""), flags=re.DOTALL).strip()
    start, end = text.find("{"), text.rfind("}")
    if start < 0 or end <= start:
        raise ValueError(f"Ollama вернула ответ без JSON: {text[:200]}")
    sub = text[start:end + 1]
    try:
        return json.loads(sub)
    except Exception:
        fixed = re.sub(r",\s*([}\]])", r"\1", sub)
        fixed = re.sub(r'([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*:)', r'\1"\2"\3', fixed)
        try:
            return json.loads(fixed)
        except Exception:
            py_lit = re.sub(r"\btrue\b", "True", re.sub(r"\bfalse\b", "False", re.sub(r"\bnull\b", "None", fixed)))
            obj = ast.literal_eval(py_lit)
            if isinstance(obj, dict):
                return obj
            raise

def call_ollama_json(ollama_url, model_name, prompt, b64_image=None, use_schema=False):
    _free_comfy_vram()
    url = ollama_url.rstrip("/") + "/api/chat"
    user_msg = {"role": "user", "content": prompt.strip()}
    if b64_image:
        user_msg["images"] = [b64_image]

    # Prefill assistant: "{" заставляет Qwen3 пропустить <think> и сразу печатать JSON
    messages = [
        {"role": "system", "content": "Возвращай ТОЛЬКО строгий JSON с двойными кавычками."},
        user_msg,
        {"role": "assistant", "content": "{"}
    ]
    payload = {
        "model": model_name,
        "messages": messages,
        "stream": True,
        "format": "json",
        "think": False,
        "keep_alive": "10m",
        "options": {"temperature": 0.1, "num_ctx": 6144 if b64_image else 4096, "num_predict": 3072}
    }

    req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers={"Content-Type": "application/json"})
    resp_chunks = []
    try:
        with urllib.request.urlopen(req, timeout=300) as resp:
            for raw_line in resp:
                line = raw_line.decode("utf-8", errors="ignore").strip()
                if not line:
                    continue
                obj = json.loads(line)
                msg = obj.get("message") or {}
                if msg.get("content"):
                    resp_chunks.append(msg["content"])
                if obj.get("done"):
                    break
        full_resp = "{" + "".join(resp_chunks).strip().lstrip("{")
        return _extract_json_obj(full_resp)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"Ollama HTTP {e.code}: {e.read().decode('utf-8', errors='ignore')}")
    except Exception as e:
        raise RuntimeError(f"Ошибка запроса к Ollama ({url}): {e}")