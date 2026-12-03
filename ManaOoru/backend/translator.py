import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

MODEL_NAME = "facebook/nllb-200-distilled-600M"

tokenizer = None
model = None

LANGUAGE_CODES = {
    "te": "tel_Telu",
    "hi": "hin_Deva"
}


def load_model():
    global tokenizer, model

    if model is None:
        print("Loading NLLB translation model...")

        tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

        model = AutoModelForSeq2SeqLM.from_pretrained(
            MODEL_NAME
        )

        model.eval()

        print("NLLB model loaded successfully!")

    return tokenizer, model


def translate_to_english(text, language):
    text = text.strip()
    language = language.lower()

    if not text:
        raise ValueError("Complaint text is empty.")

    if language.startswith("en"):
        return text

    source_language = LANGUAGE_CODES.get(language)

    if not source_language:
        raise ValueError("Only Telugu, Hindi and English are supported.")

    tokenizer, model = load_model()

    tokenizer.src_lang = source_language

    inputs = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        max_length=256
    )

    with torch.no_grad():
        output = model.generate(
            **inputs,
            forced_bos_token_id=tokenizer.convert_tokens_to_ids("eng_Latn"),
            max_length=256,
            num_beams=4
        )

    translated = tokenizer.batch_decode(
        output,
        skip_special_tokens=True
    )[0].strip()

    if not translated:
        raise RuntimeError("Translation failed.")

    return translated