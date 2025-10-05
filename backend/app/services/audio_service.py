import librosa
import numpy as np
from typing import List, Tuple
import io
import soundfile as sf
from scipy.signal import find_peaks
from scipy.fft import fft, fftfreq

class AudioProcessor:
    """音频处理服务"""
    
    def __init__(self):
        self.sample_rate = 22050  # 默认采样率
    
    def load_audio(self, audio_data: bytes) -> Tuple[np.ndarray, int]:
        """加载音频数据"""
        audio_buffer = io.BytesIO(audio_data)
        audio, sr = librosa.load(audio_buffer, sr=self.sample_rate)
        return audio, sr
    
    def extract_f1_f2(self, audio: np.ndarray, sr: int) -> List[dict]:
        """提取F1和F2频率"""
        # 使用短时傅里叶变换
        stft = librosa.stft(audio, hop_length=512)
        magnitude = np.abs(stft)
        
        # 计算频谱质心
        freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
        
        f1_f2_data = []
        hop_length = 512
        frame_time = hop_length / sr
        
        for i in range(magnitude.shape[1]):
            frame_magnitude = magnitude[:, i]
            
            # 寻找峰值
            peaks, _ = find_peaks(frame_magnitude, height=np.max(frame_magnitude) * 0.1)
            
            if len(peaks) >= 2:
                # 按幅度排序，取前两个峰值
                peak_magnitudes = frame_magnitude[peaks]
                sorted_indices = np.argsort(peak_magnitudes)[::-1]
                
                f1_idx = peaks[sorted_indices[0]]
                f2_idx = peaks[sorted_indices[1]]
                
                f1 = freqs[f1_idx]
                f2 = freqs[f2_idx]
                
                # 确保F1 < F2
                if f1 > f2:
                    f1, f2 = f2, f1
                
                f1_f2_data.append({
                    "f1": float(f1),
                    "f2": float(f2),
                    "timestamp": float(i * frame_time)
                })
        
        return f1_f2_data
    
    def extract_waveform(self, audio: np.ndarray, sr: int, max_points: int = 1000) -> List[dict]:
        """提取波形数据"""
        duration = len(audio) / sr
        
        # 如果数据点太多，进行降采样
        if len(audio) > max_points:
            step = len(audio) // max_points
            audio_downsampled = audio[::step]
            time_points = np.arange(0, duration, step / sr)
        else:
            audio_downsampled = audio
            time_points = np.linspace(0, duration, len(audio))
        
        waveform_data = []
        for i, (amplitude, timestamp) in enumerate(zip(audio_downsampled, time_points)):
            waveform_data.append({
                "amplitude": float(amplitude),
                "timestamp": float(timestamp)
            })
        
        return waveform_data
    
    def process_audio_for_f1_f2(self, audio_data: bytes) -> dict:
        """处理音频获取F1F2数据"""
        try:
            audio, sr = self.load_audio(audio_data)
            f1_f2_data = self.extract_f1_f2(audio, sr)
            
            return {
                "frequencies": f1_f2_data,
                "sample_rate": sr,
                "duration": len(audio) / sr
            }
        except Exception as e:
            raise Exception(f"F1F2提取失败: {str(e)}")
    
    def process_audio_for_waveform(self, audio_data: bytes) -> dict:
        """处理音频获取波形数据"""
        try:
            audio, sr = self.load_audio(audio_data)
            waveform_data = self.extract_waveform(audio, sr)
            
            return {
                "waveform": waveform_data,
                "sample_rate": sr,
                "duration": len(audio) / sr
            }
        except Exception as e:
            raise Exception(f"波形提取失败: {str(e)}")

# 创建全局实例
audio_processor = AudioProcessor()
