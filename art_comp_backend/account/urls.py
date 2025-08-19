from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views


urlpatterns = [
    path('auth/login/', views.CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    # path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/refresh/', views.CustomTokenRefreshView.as_view(), name='token_refresh'),

    path('auth/register/', views.UserRegisterView.as_view(), name='register'),
    path('profile/', views.UserProfileView.as_view(), name='profile'),

    path('auth/verify/', views.VerifyRegistrationView.as_view(), name='verify'),
    path('auth/password-reset/', views.PasswordResetView.as_view(), name='password-reset'),
]

