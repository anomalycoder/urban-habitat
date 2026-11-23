# Secure S3/Cloudflare R2 Presigned Upload Pipeline

## Architecture
Allowing users or vendors to upload multi-megabyte images directly through the FastAPI backend consumes API worker memory and exposes servers to zip bombs and malicious executable scripts.

## Presigned URL Workflow
1. Client requests upload ticket:
   `POST /api/v1/uploads/presigned-url` with `{ filename: "living-room.jpg", content_type: "image/jpeg", size_bytes: 4200000 }`
2. Backend validates:
   - User is authenticated.
   - `content_type` is in `["image/jpeg", "image/png", "image/webp"]`.
   - `size_bytes` <= 10 * 1024 * 1024 (10 MB max).
3. Backend generates short-lived (15 min) presigned PUT URL with restricted Content-Type:
   ```python
   import boto3
   from botocore.config import Config

   s3_client = boto3.client(
       "s3",
       endpoint_url=settings.S3_ENDPOINT_URL,
       aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
       aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
       config=Config(signature_version="s3v4"),
   )

   presigned_url = s3_client.generate_presigned_url(
       "put_object",
       Params={
           "Bucket": settings.S3_BUCKET_NAME,
           "Key": f"products/{uuid.uuid4()}.jpg",
           "ContentType": "image/jpeg",
       },
       ExpiresIn=900,
   )
   ```
4. Client uploads directly to S3/Cloudflare R2 bucket via `PUT presigned_url`.
