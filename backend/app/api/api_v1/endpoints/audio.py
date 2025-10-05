from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from app.schemas.response import StandardResponse, ErrorResponse
from app.schemas.audio import AudioF1F2Response, AudioWaveformResponse
from app.services.audio_service import audio_processor
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/audio/f1-f2", response_model=StandardResponse[AudioF1F2Response])
async def convert_audio_to_f1_f2(audio_file: UploadFile = File(...)):
    """
    将音频文件转换为F1和F2频率数据
    """
    try:
        # 验证文件类型
        if not audio_file.content_type or not audio_file.content_type.startswith('audio/'):
            return ErrorResponse(
                msg="请上传有效的音频文件",
                succeed=False
            )
        
        # 读取音频数据
        audio_data = await audio_file.read()
        
        if len(audio_data) == 0:
            return ErrorResponse(
                msg="音频文件为空",
                succeed=False
            )
        
        # 处理音频获取F1F2数据
        result = audio_processor.process_audio_for_f1_f2(audio_data)
        
        return StandardResponse[AudioF1F2Response](
            data=AudioF1F2Response(**result),
            msg="F1F2频率提取成功",
            succeed=True
        )
        
    except Exception as e:
        logger.error(f"F1F2提取错误: {str(e)}")
        return ErrorResponse(
            msg=f"音频处理失败: {str(e)}",
            succeed=False
        )

@router.post("/audio/waveform", response_model=StandardResponse[AudioWaveformResponse])
async def convert_audio_to_waveform(audio_file: UploadFile = File(...)):
    """
    将音频文件转换为波形数据
    """
    try:
        # 验证文件类型
        if not audio_file.content_type or not audio_file.content_type.startswith('audio/'):
            return ErrorResponse(
                msg="请上传有效的音频文件",
                succeed=False
            )
        
        # 读取音频数据
        audio_data = await audio_file.read()
        
        if len(audio_data) == 0:
            return ErrorResponse(
                msg="音频文件为空",
                succeed=False
            )
        
        # 处理音频获取波形数据
        result = audio_processor.process_audio_for_waveform(audio_data)
        
        return StandardResponse[AudioWaveformResponse](
            data=AudioWaveformResponse(**result),
            msg="波形数据提取成功",
            succeed=True
        )
        
    except Exception as e:
        logger.error(f"波形提取错误: {str(e)}")
        return ErrorResponse(
            msg=f"音频处理失败: {str(e)}",
            succeed=False
        )
