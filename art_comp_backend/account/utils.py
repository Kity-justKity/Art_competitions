from django.urls import reverse
import secrets


import random
from django.core.mail import send_mail
from django.conf import settings

def generate_verification_code():
    return str(random.randint(100000, 999999))

def send_verification_email(email, code):
    send_mail(
        'Код подтверждения',
        f'Ваш код подтверждения: {code}',
        settings.EMAIL_HOST_USER,
        [email],
        fail_silently=False,
    )

def send_password_reset_email(email, code):
    send_mail(
        'Сброс пароля',
        f'Код для сброса пароля: {code}',
        settings.EMAIL_HOST_USER,
        [email],
        fail_silently=False,
    )


# def generate_activation_code():
#     return secrets.token_hex(20)
#
#
# def send_activation_email(user):
#     activation_code = generate_activation_code()
#     user.activation_code = activation_code
#     user.save()
#
#     activation_link = f"{settings.SITE_URL}{reverse('activate', args=[activation_code])}"
#
#     subject = 'Активация аккаунта'
#     message = f"""
#     Привет, {user.username}!
#     Для активации аккаунта перейдите по ссылке:
#     {activation_link}
#     Или введите код:
#     {activation_code}
#     """
#     send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [user.email])


# def generate_code():
#     return secrets.token_hex(20)
#
# def send_activation_email(email, code):
#     send_mail(
#         'Активация аккаунта',
#         f'Код активации: {code}\nИли перейдите по ссылке: http://localhost:3000/activate/{code}',
#         settings.EMAIL_HOST_USER,
#         [email],
#         fail_silently=False,
#     )
#
# def send_password_reset_email(email, code):
#     send_mail(
#         'Сброс пароля',
#         f'Код сброса: {code}\nИли перейдите по ссылке: http://localhost:3000/reset-password/{code}',
#         settings.EMAIL_HOST_USER,
#         [email],
#         fail_silently=False,
#     )