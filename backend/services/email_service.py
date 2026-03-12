from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from core.config import settings

mail_config = ConnectionConfig(
    MAIL_USERNAME=settings.MAIL_USERNAME,
    MAIL_PASSWORD=settings.MAIL_PASSWORD,
    MAIL_FROM=settings.MAIL_FROM,
    MAIL_PORT=settings.MAIL_PORT,
    MAIL_SERVER=settings.MAIL_SERVER,
    MAIL_STARTTLS=settings.MAIL_STARTTLS,
    MAIL_SSL_TLS=settings.MAIL_SSL_TLS,
    USE_CREDENTIALS=True,
)
fast_mail = FastMail(mail_config)


async def send_verification_email(to_email: str, first_name: str, token: str):
    url = f"{settings.APP_URL}/api/auth/verify?token={token}"
    html = f"""
    <html><body style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px">
    <h2 style="color:#1976d2">Welcome to Trading Simulator, {first_name}!</h2>
    <p>Please verify your email address to activate your account.</p>
    <a href="{url}" style="display:inline-block;background:#1976d2;color:white;
       padding:12px 28px;text-decoration:none;border-radius:4px;margin:16px 0">
       Verify Email Address
    </a>
    <p style="color:#666;font-size:12px">If you did not register, ignore this email.</p>
    </body></html>
    """
    msg = MessageSchema(subject="Verify your Trading Simulator account",
                        recipients=[to_email], body=html, subtype=MessageType.html)
    await fast_mail.send_message(msg)


async def send_password_reset_email(to_email: str, first_name: str, token: str):
    url = f"{settings.FRONTEND_URL}/reset-password?token={token}"
    html = f"""
    <html><body style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px">
    <h2 style="color:#1976d2">Password Reset Request</h2>
    <p>Hi {first_name}, click below to reset your password. This link expires in 1 hour.</p>
    <a href="{url}" style="display:inline-block;background:#1976d2;color:white;
       padding:12px 28px;text-decoration:none;border-radius:4px;margin:16px 0">
       Reset Password
    </a>
    <p style="color:#666;font-size:12px">If you did not request this, ignore this email.</p>
    </body></html>
    """
    msg = MessageSchema(subject="Reset your Trading Simulator password",
                        recipients=[to_email], body=html, subtype=MessageType.html)
    await fast_mail.send_message(msg)
