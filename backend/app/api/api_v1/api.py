from fastapi import APIRouter

api_router = APIRouter()

# 导入和包含音频处理路由
from .endpoints import audio
api_router.include_router(audio.router, prefix="/audio", tags=["audio"])

# 在这里导入和包含其他路由模块
# from .endpoints import users, auth, etc.
# api_router.include_router(users.router, prefix="/users", tags=["users"])
# api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
