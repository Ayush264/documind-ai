from faster_whisper import WhisperModel

model = WhisperModel("base")


def transcribe_audio(file_path: str):
    segments, _ = model.transcribe(file_path)

    results = []

    for segment in segments:
        results.append({
            "start": segment.start,
            "end": segment.end,
            "text": segment.text
        })

    return results