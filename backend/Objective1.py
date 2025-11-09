import gradio as gr
import speech_recognition as sr
import noisereduce as nr
import librosa
import soundfile as sf
import numpy as np
import tempfile

# Enhanced Noise Reduction Function
def advanced_noise_reduction(audio, sr_rate, n_std_thresh=1.5, prop_decrease=1.0):
    try:
        noise_sample = audio[:int(0.5 * sr_rate)]
        reduced_noise_audio = nr.reduce_noise(
            y=audio,
            sr=sr_rate,
            stationary=False,
            n_std_thresh_stationary=n_std_thresh,
            prop_decrease=prop_decrease,
            y_noise=noise_sample
        )
        return reduced_noise_audio
    except Exception as e:
        print(f"Error in noise reduction: {e}")
        return audio

# Audio Enhancement Function
def enhance_audio(audio, sr_rate, target_db=-20.0):
    try:
        rms = np.sqrt(np.mean(audio**2))
        current_db = 20 * np.log10(rms)
        gain = 10 ** ((target_db - current_db) / 20)
        enhanced_audio = audio * gain
        enhanced_audio = np.clip(enhanced_audio, -1.0, 1.0)
        return enhanced_audio
    except Exception as e:
        print(f"Error in audio enhancement: {e}")
        return audio

# Speech Recognition Function
def audio_to_text(audio_file, language='kn-IN'):
    recognizer = sr.Recognizer()
    try:
        with sr.AudioFile(audio_file) as source:
            audio_data = recognizer.record(source)
            text = recognizer.recognize_google(audio_data, language=language)
            cleaned_text = ''.join(char for char in text if '\u0C80' <= char <= '\u0CFF' or char.isspace()).strip()
            return cleaned_text
    except sr.UnknownValueError:
        return "Google Speech Recognition could not understand the audio."
    except sr.RequestError as e:
        return f"Google Speech Recognition API request failed: {e}"
    except Exception as e:
        return f"Error in speech recognition: {e}"

# Main Processing Function
def process_audio(audio, n_std_thresh=1.5, prop_decrease=1.0):
    try:
        sr_rate, audio_data = audio
        audio_data = np.array(audio_data, dtype=np.float32)

        # Save original audio to a temporary file
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as original_temp:
            sf.write(original_temp.name, audio_data, sr_rate)
            original_temp_file = original_temp.name

        # Enhance and reduce noise
        enhanced_audio = enhance_audio(audio_data, sr_rate)
        reduced_audio = advanced_noise_reduction(enhanced_audio, sr_rate, n_std_thresh, prop_decrease)

        # Save processed audio to a temporary file
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as reduced_temp:
            sf.write(reduced_temp.name, reduced_audio, sr_rate)
            reduced_temp_file = reduced_temp.name

        # Transcribe original and processed audio
        original_text = audio_to_text(original_temp_file, language='kn-IN')
        processed_text = audio_to_text(reduced_temp_file, language='kn-IN')

        return (
            f"Original Audio Transcription:\n{original_text}",
            f"Processed Audio Transcription (Enhanced + Noise Reduced):\n{processed_text}",
        )
    except Exception as e:
        return f"Error processing audio: {e}", None

# Gradio Interface
iface = gr.Interface(
    fn=lambda audio, n_std, prop_dec: process_audio(audio, n_std, prop_dec),
    inputs=[
        gr.Audio(type="numpy", label="Upload Audio"),
        gr.Slider(1.0, 3.0, step=0.1, value=2.2, label="Noise Reduction Level"),
        gr.Slider(0.5, 2.0, step=0.1, value=1.0, label="Noise Removal Intensity")
    ],
    outputs=[
        gr.Textbox(label="Original Audio Transcription"),
        gr.Textbox(label="Processed Audio Transcription")
    ],
    title="Kannada Speech Transcription with Enhanced Noise Reduction",
    description=(
        "Upload Kannada speech audio for transcription. Adjust noise reduction settings for better results."
    ),
)

iface.launch()