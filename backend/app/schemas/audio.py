from typing import List
from pydantic import BaseModel

class F1F2Data(BaseModel):
    """F1和F2频率数据"""
    f1: float
    f2: float
    timestamp: float  # 时间戳

class AudioF1F2Response(BaseModel):
    """音频F1F2转换响应"""
    frequencies: List[F1F2Data]
    sample_rate: int
    duration: float

class WaveformData(BaseModel):
    """波形数据"""
    amplitude: float
    timestamp: float

class AudioWaveformResponse(BaseModel):
    """音频波形转换响应"""
    waveform: List[WaveformData]
    sample_rate: int
    duration: float
