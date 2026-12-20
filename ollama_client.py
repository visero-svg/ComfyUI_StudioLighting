import json
import urllib.request
import urllib.error

AVAILABLE_MODELS = [
    "qwen3-vl:8b",
    "qwen2.5vl:7b",
    "qwen2.5vl:3b",
    "qwen4_8k:latest",
    "qwen4:latest"
]

def call_ollama_json(ollama_url, model_name, prompt_text, b64_image=None):
    user_msg = {"role": "user", "content": prompt_text}
    if b64_image:
        user_msg["images"] = [b64_image]

    payload = {
        "model": model_name,
        "messages": [
            user_msg,
            {"role": "assistant", "content": "<think>\n</think>\n{"}
        ],
        "stream": True,
        "keep_alive": "2m",
        "options": {
            "temperature": 0.15,
            "num_ctx": 8192,
            "num_predict": 4096
        }
    }

    req = urllib.request.Request(
        f"{ollama_url.rstrip('/')}/api/chat",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )

    resp_chunks = ["{"]
    try:
        with urllib.request.urlopen(req, timeout=600) as resp:
            for raw_line in resp:
                line = raw_line.decode("utf-8", errors="ignore").strip()
                if not line:
                    continue
                part = json.loads(line)
                if part.get("error"):
                    raise RuntimeError(f"Ollama error: {part['error']}")
                msg = part.get("message", {})
                if msg.get("content"):
                    resp_chunks.append(msg["content"])
                if part.get("done"):
                    break
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"Ollama HTTP {e.code} для '{model_name}': {err_body}")

    raw_text = "".join(resp_chunks).strip()
    if "</think>" in raw_text:
        raw_text = raw_text.split("</think>")[-1].strip()

    start_idx = raw_text.find("{")
    end_idx = raw_text.rfind("}")
    if start_idx == -1 or end_idx == -1 or end_idx <= start_idx:
        raise RuntimeError(f"Модель '{model_name}' не вернула JSON. Сырой ответ: {raw_text[:500]!r}")

    json_str = raw_text[start_idx:end_idx + 1]
    return json.loads(json_str)