from rest_framework import serializers

from django.contrib.auth import get_user_model
from .models import Award, Interest, LookingFor, PointsTransaction, ShopItem, UserAward, UserPhoto, UserProfile

User = get_user_model()


class LookingForSerializer(serializers.ModelSerializer):
    class Meta:
        model = LookingFor
        fields = ['id', 'name']


class InterestSerializer(serializers.ModelSerializer):
    class Meta:
        model = Interest
        fields = ['id', 'name']


class UserPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPhoto
        fields = ['id', 'url', 'is_primary']


class UserProfileSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(source='user.first_name', allow_blank=True, required=False)
    last_name = serializers.CharField(source='user.last_name', allow_blank=True, required=False)
    photo_url = serializers.CharField(source='user.photo_url', allow_blank=True, required=False)
    looking_for = LookingForSerializer(read_only=True)
    interests = InterestSerializer(many=True, read_only=True)
    photos = UserPhotoSerializer(many=True, read_only=True, source='user.photos')
    primary_photo = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = [
            'id',
            'first_name',
            'last_name',
            'photo_url',
            'age',
            'bio',
            'city_name',
            'city_country',
            'city_state',
            'looking_for',
            'interests',
            'photos',
            'primary_photo',
        ]

    def get_primary_photo(self, obj):
        photo = obj.user.photos.filter(is_primary=True).first()
        return UserPhotoSerializer(photo).data if photo else None


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(allow_blank=True, required=False)
    last_name = serializers.CharField(allow_blank=True, required=False)
    looking_for_id = serializers.IntegerField(required=False, allow_null=True)
    interest_ids = serializers.ListField(child=serializers.IntegerField(), required=False)

    class Meta:
        model = UserProfile
        fields = [
            'first_name',
            'last_name',
            'age',
            'bio',
            'city_name',
            'city_country',
            'city_state',
            'looking_for_id',
            'interest_ids',
        ]


class MatchingProfileSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    gender = serializers.CharField(source='user.gender', allow_blank=True)
    telegram_username = serializers.CharField(source='user.username', allow_blank=True)
    looking_for = serializers.SerializerMethodField()
    interests = serializers.SerializerMethodField()
    photo_url = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = [
            'id',
            'name',
            'age',
            'gender',
            'city_name',
            'bio',
            'looking_for',
            'interests',
            'photo_url',
            'telegram_username',
        ]

    def get_name(self, obj):
        first = obj.user.first_name or ''
        last = obj.user.last_name or ''
        return f'{first} {last}'.strip() or 'Пользователь'

    def get_looking_for(self, obj):
        return obj.looking_for.name if obj.looking_for else ''

    def get_interests(self, obj):
        return list(obj.interests.values_list('name', flat=True))

    def get_photo_url(self, obj):
        photo = obj.user.photos.filter(is_primary=True).first()
        return photo.url if photo else obj.user.photo_url


class AwardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Award
        fields = ['id', 'title', 'icon', 'description']


class UserAwardSerializer(serializers.ModelSerializer):
    award = AwardSerializer(read_only=True)

    class Meta:
        model = UserAward
        fields = ['id', 'award', 'created_at']


class PointsTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PointsTransaction
        fields = ['id', 'type', 'amount', 'description', 'created_at']


class ShopItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShopItem
        fields = ['id', 'title', 'description', 'icon', 'cost']


class UserSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'profile_visible',
            'show_activity',
            'private_profile',
            'push_notifications',
            'email_notifications',
            'likes_notifications',
            'events_notifications',
        ]
