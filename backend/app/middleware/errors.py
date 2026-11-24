from fastapi import Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from backend.app.core.exceptions import FurniViewException


async def furniview_exception_handler(request: Request, exc: FurniViewException) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "type": exc.type_uri,
            "title": exc.title,
            "status": exc.status_code,
            "detail": exc.detail,
            "instance": exc.instance or str(request.url),
            **(exc.extra or {}),
        },
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    errors = []
    for err in exc.errors():
        loc = " -> ".join([str(x) for x in err.get("loc", [])])
        errors.append({"field": loc, "message": err.get("msg")})

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "type": "https://furniview.com/errors/validation-error",
            "title": "Unprocessable Entity",
            "status": 422,
            "detail": "Input validation failed. Please check the supplied fields.",
            "instance": str(request.url),
            "errors": errors,
        },
    )
