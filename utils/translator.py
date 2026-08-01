from deep_translator import GoogleTranslator

def translate_text(text: str, source: str, target: str) -> str:
    try:
        translator = GoogleTranslator(source=source, target=target)
        translated = translator.translate(text)
        return translated
    except Exception as e:
        print(f"Translation Error: {e}")
        return None
