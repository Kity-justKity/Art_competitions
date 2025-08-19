from rest_framework import serializers
from .models import User
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .utils import generate_verification_code, send_verification_email



class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'avatar']
        read_only_fields = ['id']


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        print("Токен:  ", token)
        print("Токен[username]:  ", token['username'])
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        print("Пользователь:  ", self.user.username)

        data['user'] = UserSerializer(self.user).data
        data['is_verified'] = self.user.is_verified
        print("Ответ сервера:", data)
        return data


# class UserRegisterSerializer(serializers.ModelSerializer):
#     password = serializers.CharField(write_only=True)
#
#     class Meta:
#         model = User
#         fields = ['username', 'email', 'password', 'avatar']
#
#     def create(self, validated_data):
#         user = User.objects.create_user(
#             username=validated_data['username'],
#             email=validated_data['email'],
#             password=validated_data['password'],
#             avatar=validated_data.get('avatar', 'avatars/default.png'),
#             is_active=False
#         )
#         send_activation_email(user)
#         return user

class UserRegisterSerializer(serializers.ModelSerializer):
    verification_code = serializers.CharField(write_only=True, required=False)
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'verification_code']

    def create(self, validated_data):
        print('сериализатор - метод create')
        print('self.data - ', self.data)
        print('validated_data - ', validated_data)

        # print('----1 этап регистрации----')
        code = generate_verification_code()
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            is_verified=False,
            verification_code=code
        )
        send_verification_email(user.email, code)
        return user
        # print('----verification_code IN validated_data:----')

        # try:
        #     print('----2 этап регистрации----')
        #     print('пытаемся найти пользователя с введенным кодом')
        #     user = User.objects.get(
        #         email=validated_data['email'],
        #         verification_code=validated_data['code']
        #     )
        #     print(f'нашли пользователя')
        #     # print(f'нашли пользователя {user.username}')
        #     user.is_verified = True
        #     user.verification_code = None
        #     user.save()
        #     return user
        # except User.DoesNotExist:
        #     raise serializers.ValidationError("Неверный код подтверждения")


class VerifyUserSerializer(serializers.ModelSerializer):
    code = serializers.CharField()
    # write_only=True, required=False

    class Meta:
        model = User
        fields = ['email', 'code']

    def update(self, instance, validated_data):
        # print('----2 этап регистрации----')
        # print(validated_data)
        # print(validated_data.get('code'))
        # print(validated_data['code'])
        if instance.verification_code == validated_data.get('code'):
            instance.is_verified = True
            instance.verification_code = None
            instance.save()
            return instance
        else:
            raise serializers.ValidationError("Неверный код подтверждения")
            # return "Неверный код подтверждения"


class PasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField()
    reset_code = serializers.CharField(required=False)
    new_password = serializers.CharField(required=False)
