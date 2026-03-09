from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import Book, Challenge, ChallengeParticipation, Event, EventRegistration, GuideCategory, GuideLesson, Language, PartnerBonus, Stream, User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    model = User
    list_display = (
        'id',
        'telegram_id',
        'platform_user_id',
        'email',
        'username',
        'first_name',
        'last_name',
        'points',
        'awards_count',
        'profile_visible',
        'show_activity',
        'private_profile',
        'push_notifications',
        'email_notifications',
        'likes_notifications',
        'events_notifications',
        'is_staff',
        'is_active',
    )
    list_filter = (
        'is_staff',
        'is_active',
        'is_superuser',
        'profile_visible',
        'show_activity',
        'private_profile',
        'push_notifications',
        'email_notifications',
        'likes_notifications',
        'events_notifications',
    )
    search_fields = ('email', 'telegram_id', 'username', 'first_name', 'last_name')
    ordering = ('id',)
    fieldsets = (
        (None, {'fields': ('email', 'password', 'telegram_id', 'platform_user_id', 'username')}),
        (
            'Personal info',
            {
                'fields': (
                    'first_name',
                    'last_name',
                    'birth_date',
                    'gender',
                    'city',
                    'country',
                    'phone',
                    'photo_url',
                    'is_premium',
                    'points',
                    'awards_count',
                    'profile_visible',
                    'show_activity',
                    'private_profile',
                    'push_notifications',
                    'email_notifications',
                    'likes_notifications',
                    'events_notifications',
                )
            },
        ),
        (
            'TMA',
            {
                'fields': (
                    'tma_chat_id',
                    'tma_username',
                    'tma_language',
                    'tma_last_seen_at',
                    'tma_is_blocked',
                )
            },
        ),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
    )
    readonly_fields = ('last_login', 'date_joined')
    add_fieldsets = (
        (None, {'fields': ('email', 'telegram_id', 'username', 'password1', 'password2', 'is_staff', 'is_superuser')}),
    )


@admin.register(Language)
class LanguageAdmin(admin.ModelAdmin):
    list_display = ('id', 'language_ru_version', 'language_code')
    search_fields = ('language_ru_version', 'language_code')


@admin.register(Challenge)
class ChallengeAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'start_date', 'end_date', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('title',)


@admin.register(ChallengeParticipation)
class ChallengeParticipationAdmin(admin.ModelAdmin):
    list_display = ('id', 'challenge', 'user', 'updated_at')
    search_fields = ('challenge__title', 'user__email', 'user__telegram_id')


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'type', 'city', 'date', 'time', 'max_participants')
    list_filter = ('type', 'city')
    search_fields = ('title', 'city')


@admin.register(EventRegistration)
class EventRegistrationAdmin(admin.ModelAdmin):
    list_display = ('id', 'event', 'user', 'created_at')
    search_fields = ('event__title', 'user__email', 'user__telegram_id')


@admin.register(Stream)
class StreamAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'date', 'duration', 'views', 'is_published')
    list_filter = ('is_published',)
    search_fields = ('title',)


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'author', 'read_time', 'is_published')
    list_filter = ('is_published',)
    search_fields = ('title', 'author')


@admin.register(PartnerBonus)
class PartnerBonusAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'category', 'bonus', 'is_published')
    list_filter = ('is_published', 'category')
    search_fields = ('title', 'category')


@admin.register(GuideCategory)
class GuideCategoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'order', 'is_published')
    list_filter = ('is_published',)
    search_fields = ('title',)


@admin.register(GuideLesson)
class GuideLessonAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'category', 'read_time', 'order', 'is_published')
    list_filter = ('is_published', 'category')
    search_fields = ('title',)
