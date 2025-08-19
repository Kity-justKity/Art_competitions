from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly

from .serializers import UserSerializer, UserRegisterSerializer, CustomTokenObtainPairSerializer, VerifyUserSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User

from .serializers import PasswordResetSerializer
from .utils import generate_verification_code, send_password_reset_email


class VerifyRegistrationView(APIView):
    def patch(self, request, *args, **kwargs):
        instance = User.objects.get(email=request.data['email'])
        print('внутри вью VerifyRegistrationView')
        print(request.data)
        print(instance.username)
        serializer = VerifyUserSerializer(data=request.data, instance=instance)
        # serializer.is_valid()
        # serializer.save


        # print('code из сериализатора - verification_code - ', serializer['verification_code'])
        # print('code из сериализатора - email - ', serializer['email'])
        # print('внутри вью VerifyRegistrationView -- после вызова сериализатора')
        if serializer.is_valid():
            # print('code из сериализатора ', serializer['verification_code'])
            refresh = RefreshToken.for_user(instance)
            serializer.save()
            return Response({'refresh': str(refresh),
                             'access': str(refresh.access_token),
                             'user': UserSerializer(instance).data},
                            status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetView(APIView):
    def post(self, request):
        serializer = PasswordResetSerializer(data=request.data)
        print('---serializer', serializer)
        if serializer.is_valid():
            email = serializer.validated_data['email']

            # Этап 1: Запрос на сброс
            if 'reset_code' not in serializer.validated_data:
                print('reset_code not in serializer.validated_dat')
                try:
                    user = User.objects.get(email=email)
                    code = generate_verification_code()
                    user.reset_code = code
                    user.save()
                    send_password_reset_email(email, code)
                    return Response({'message': 'Код отправлен на почту'})
                except User.DoesNotExist:
                    return Response({'error': 'Пользователь не найден'}, status=400)

            # Этап 2: Подтверждение сброса
            try:
                print("Этап 2: Подтверждение сброса")
                user = User.objects.get(
                    email=email,
                    reset_code=serializer.validated_data['reset_code']
                )
                print('user', user)
                user.set_password(serializer.validated_data['new_password'])
                user.reset_code = None
                user.save()
                return Response({'message': 'Пароль изменён'})
            except User.DoesNotExist:
                return Response({'error': 'Неверный код'}, status=400)

        return Response(serializer.errors, status=400)

#
# class ActivationView(APIView):
#     def get(self, request, activation_code):
#         try:
#             user = User.objects.get(activation_code=activation_code)
#             user.is_active = True
#             user.activation_code = None
#             user.save()
#             return Response({'message': 'Аккаунт успешно активирован!'}, status=status.HTTP_200_OK)
#         except User.DoesNotExist:
#             return Response({'error': 'Неверный код активации'}, status=status.HTTP_400_BAD_REQUEST)


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.exceptions import InvalidToken


class CustomTokenRefreshView(TokenRefreshView):
    def post(self, request, *args, **kwargs):
        serializer = TokenRefreshSerializer(data=request.data)
        # print('---внутри TokenRefreshView---')
        try:
            serializer.is_valid(raise_exception=True)
        except InvalidToken:
            # print('--------инвэлид токен')
            return Response({'error': 'Invalid refresh token'}, status=401)

        data = serializer.validated_data
        # refresh-токен в ответ, если ROTATE_REFRESH_TOKENS = True
        if 'refresh' in data:
            # print('--------refresh in data')
            return Response(data)
        else:
            # print('--------refresh not in data')
            return Response({
                'access': data['access'],
                'refresh': request.data.get('refresh'),  # старый refresh (если ROTATE_REFRESH_TOKENS = False)
            })


class UserRegisterView(APIView):
    def post(self, request):
        serializer = UserRegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            # refresh = RefreshToken.for_user(user)
            return Response({
                # 'refresh': str(refresh),
                # 'access': str(refresh.access_token),
                # 'user': UserSerializer(user).data,
                'detail': 'Отправлен код доступа'
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# import jwt
# KEY = settings.JWT["SIGNING_KEY"]
# ALGORITHM = settings.JWT["ALGORITHM"]

class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    # def get(self, request):
    #     access_token = request.headers.get('Authorization')
    #
    #     # payload = jwt.decode(access_token, KEY, algorithms=[ALGORITHM])
    #
    #     # print('-----токен внутри вью гетпрофиль - ', payload)
    #
    #
    #     serializer = UserSerializer(request.user)
    #     return Response(serializer.data)

    def get(self, request):
        # user = request.user
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
        # return Response({
        #     'username': user.username,
        #     'email': user.email,
        #
        # })

    def patch(self, request):
        serializer = UserSerializer(
            request.user,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


