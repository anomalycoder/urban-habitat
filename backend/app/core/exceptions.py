from typing import Any, Dict, Optional
from fastapi import HTTPException, status


class FurniViewException(HTTPException):
    def __init__(
        self,
        status_code: int,
        detail: str,
        title: str = "Error",
        type_uri: str = "about:blank",
        instance: Optional[str] = None,
        extra: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(status_code=status_code, detail=detail)
        self.title = title
        self.type_uri = type_uri
        self.instance = instance
        self.extra = extra or {}


class EntityNotFoundException(FurniViewException):
    def __init__(self, entity_name: str, identifier: Any):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            title="Entity Not Found",
            detail=f"{entity_name} with identifier '{identifier}' was not found.",
            type_uri="https://furniview.com/errors/not-found",
        )


class InsufficientInventoryException(FurniViewException):
    def __init__(self, product_title: str, requested: int, available: int):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            title="Insufficient Inventory",
            detail=f"Cannot reserve {requested} unit(s) of '{product_title}'. Only {available} available in stock.",
            type_uri="https://furniview.com/errors/insufficient-stock",
            extra={"product": product_title, "requested": requested, "available": available},
        )


class AuthenticationFailedException(FurniViewException):
    def __init__(self, detail: str = "Invalid credentials or session expired"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            title="Authentication Failed",
            detail=detail,
            type_uri="https://furniview.com/errors/unauthorized",
        )


class PermissionDeniedException(FurniViewException):
    def __init__(self, detail: str = "You do not have permission to perform this action"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            title="Permission Denied",
            detail=detail,
            type_uri="https://furniview.com/errors/forbidden",
        )


class BadRequestException(FurniViewException):
    def __init__(self, detail: str):
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            title="Bad Request",
            detail=detail,
            type_uri="https://furniview.com/errors/bad-request",
        )


class ConflictException(FurniViewException):
    def __init__(self, detail: str):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            title="Resource Conflict",
            detail=detail,
            type_uri="https://furniview.com/errors/conflict",
        )
