from rest_framework import serializers
from datetime import date
from .models import Book, Challenge, ChallengeParticipation, Event, GuideCategory, GuideLesson, GuideLessonProgress, PartnerBonus, Stream, User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'telegram_id',
            'username',
            'first_name',
            'last_name',
            'birth_date',
            'gender',
            'city',
            'country',
            'email',
            'phone',
            'photo_url',
            'is_premium',
            'rewards',
            'activity_streak',
            'completed_courses',
            'completed_challenges',
            'messages_count',
            'points',
            'awards_count',
            'profile_visible',
            'show_activity',
            'private_profile',
            'push_notifications',
            'email_notifications',
            'likes_notifications',
            'events_notifications',
        ]


class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'first_name',
            'last_name',
            'birth_date',
            'gender',
            'city',
            'country',
            'email',
            'phone',
            'photo_url',
            'is_premium',
            'profile_visible',
            'show_activity',
            'private_profile',
            'push_notifications',
            'email_notifications',
            'likes_notifications',
            'events_notifications',
        ]


class LeaderboardUserSerializer(serializers.ModelSerializer):
    rank = serializers.IntegerField(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'first_name', 'last_name', 'photo_url', 'points', 'awards_count', 'rank']


class ChallengeCurrentSerializer(serializers.ModelSerializer):
    participants = serializers.IntegerField(read_only=True)
    days_left = serializers.SerializerMethodField()
    progress = serializers.SerializerMethodField()
    total_days = serializers.SerializerMethodField()
    completed_days = serializers.SerializerMethodField()

    class Meta:
        model = Challenge
        fields = [
            'id',
            'title',
            'icon',
            'is_active',
            'start_date',
            'end_date',
            'participants',
            'days_left',
            'progress',
            'total_days',
            'completed_days',
        ]

    def get_total_days(self, obj):
        if not obj.start_date or not obj.end_date:
            return None
        return (obj.end_date - obj.start_date).days + 1

    def get_days_left(self, obj):
        if not obj.end_date:
            return None
        return max((obj.end_date - date.today()).days, 0)

    def get_completed_days(self, obj):
        user = self.context['request'].user
        if not user.is_authenticated:
            return []
        participation = ChallengeParticipation.objects.filter(user=user, challenge=obj).first()
        return participation.completed_days if participation else []

    def get_progress(self, obj):
        total_days = self.get_total_days(obj)
        if not total_days:
            return 0
        completed = len(self.get_completed_days(obj))
        return round((completed / total_days) * 100)


class EventSerializer(serializers.ModelSerializer):
    participants = serializers.IntegerField(read_only=True)
    is_registered = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            'id',
            'title',
            'type',
            'city',
            'date',
            'time',
            'max_participants',
            'icon',
            'address',
            'link',
            'platform',
            'participants',
            'is_registered',
        ]

    def get_is_registered(self, obj):
        user = self.context['request'].user
        if not user.is_authenticated:
            return False
        return obj.registrations.filter(user=user).exists()


class StreamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Stream
        fields = [
            'id',
            'title',
            'date',
            'duration',
            'views',
            'youtube_url',
        ]


class BookSerializer(serializers.ModelSerializer):
    summary_pdf_url = serializers.SerializerMethodField()

    class Meta:
        model = Book
        fields = [
            'id',
            'title',
            'author',
            'cover_emoji',
            'read_time',
            'summary_pdf_url',
            'buy_url',
        ]

    def get_summary_pdf_url(self, obj):
        if not obj.summary_pdf:
            return None
        request = self.context.get('request')
        url = obj.summary_pdf.url
        return request.build_absolute_uri(url) if request else url


class PartnerBonusSerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerBonus
        fields = [
            'id',
            'title',
            'bonus',
            'category',
            'icon',
            'description',
            'referral_url',
        ]


class GuideCategorySerializer(serializers.ModelSerializer):
    total_lessons = serializers.IntegerField(read_only=True)
    read_lessons = serializers.IntegerField(read_only=True)
    progress_percent = serializers.SerializerMethodField()

    class Meta:
        model = GuideCategory
        fields = [
            'id',
            'title',
            'icon',
            'description',
            'total_lessons',
            'read_lessons',
            'progress_percent',
        ]

    def get_progress_percent(self, obj):
        total = obj.total_lessons or 0
        read = obj.read_lessons or 0
        if total == 0:
            return 0
        return round((read / total) * 100)


class GuideLessonListSerializer(serializers.ModelSerializer):
    is_read = serializers.SerializerMethodField()

    class Meta:
        model = GuideLesson
        fields = [
            'id',
            'category',
            'title',
            'read_time',
            'is_read',
        ]

    def get_is_read(self, obj):
        user = self.context['request'].user
        if not user.is_authenticated:
            return False
        return obj.progress.filter(user=user, is_read=True).exists()


class GuideLessonDetailSerializer(serializers.ModelSerializer):
    is_read = serializers.SerializerMethodField()

    class Meta:
        model = GuideLesson
        fields = [
            'id',
            'category',
            'title',
            'read_time',
            'html_content',
            'is_read',
        ]

    def get_is_read(self, obj):
        user = self.context['request'].user
        if not user.is_authenticated:
            return False
        return obj.progress.filter(user=user, is_read=True).exists()
