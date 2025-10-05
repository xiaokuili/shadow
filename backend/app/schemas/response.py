from typing import Any, Optional, Generic, TypeVar
from pydantic import BaseModel

T = TypeVar('T')

class StandardResponse(BaseModel, Generic[T]):
    """标准化响应格式"""
    data: Optional[T] = None
    msg: str = ""
    succeed: bool = True

class ErrorResponse(BaseModel):
    """错误响应格式"""
    data: Optional[Any] = None
    msg: str = ""
    succeed: bool = False
