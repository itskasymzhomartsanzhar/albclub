from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.db import models
from django.core.validators import FileExtensionValidator
from django.utils import timezone
import uuid
import os
import requests
import hashlib
import secrets
from datetime import timedelta
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.conf import settings
from django.utils.translation import gettext_lazy as _

class UserManager(BaseUserManager):

    def create_user(self, email, password=None, **extra_fields):
        if not email and not extra_fields.get('telegram_id'):
            raise ValueError('Email or telegram_id is required')
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)

class Language(models.Model):
    language = models.CharField('Название на языке', max_length=300, null=True, blank=True)
    language_code = models.CharField('Код языка', max_length=300, null=True, blank=True, db_index=True)
    language_ru_version = models.CharField('Название на русском', max_length=300, null=True, blank=True)
    list_per_page = 500

    def __str__(self):
        return f'{self.language_ru_version}'

    class Meta:
        verbose_name = 'Язык'
        verbose_name_plural = 'Языки'

class User(AbstractBaseUser, PermissionsMixin):
    telegram_id = models.BigIntegerField(null=True, blank=True, unique=True)
    platform_user_id = models.BigIntegerField(null=True, blank=True, unique=True)
    username = models.CharField(max_length=150, blank=True)
    first_name = models.CharField(max_length=250, blank=True)
    last_name = models.CharField(max_length=250, blank=True)
    birth_date = models.DateField(null=True, blank=True)
    GENDER_CHOICES = (('male', 'Мужской'), ('female', 'Женский'), ('other', 'Другое'))
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True)
    city = models.CharField(max_length=250, blank=True)
    language = models.ForeignKey(Language, on_delete=models.SET_NULL, null=True, blank=True, related_name='users')
    country = models.CharField(max_length=250, blank=True)
    email = models.EmailField(unique=True, null=True, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    photo_url = models.URLField(blank=True)
    is_premium = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(auto_now_add=True)
    rewards = models.BigIntegerField(default=0)
    points = models.BigIntegerField(default=0, verbose_name='Очки')
    awards_count = models.BigIntegerField(default=0, verbose_name='Количество наград')
    activity_streak = models.BigIntegerField(default=0)
    completed_courses = models.IntegerField(default=0)
    completed_challenges = models.IntegerField(default=0)
    messages_count = models.BigIntegerField(default=0)
    tma_chat_id = models.BigIntegerField(null=True, blank=True, unique=True)
    tma_username = models.CharField(max_length=150, blank=True)
    tma_language = models.CharField(max_length=10, blank=True)
    tma_last_seen_at = models.DateTimeField(null=True, blank=True)
    tma_is_blocked = models.BooleanField(default=False)
    profile_visible = models.BooleanField(default=True)
    show_activity = models.BooleanField(default=True)
    private_profile = models.BooleanField(default=False)
    push_notifications = models.BooleanField(default=True)
    email_notifications = models.BooleanField(default=True)
    likes_notifications = models.BooleanField(default=True)
    events_notifications = models.BooleanField(default=True)
    objects = UserManager()
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    def __str__(self):
        return self.first_name


class Challenge(models.Model):
    title = models.CharField(max_length=255, verbose_name='Название')
    icon = models.CharField(max_length=50, blank=True, verbose_name='Иконка')
    start_date = models.DateField(verbose_name='Дата начала')
    end_date = models.DateField(verbose_name='Дата окончания')
    is_active = models.BooleanField(default=False, db_index=True, verbose_name='Активно')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = 'Испытание'
        verbose_name_plural = 'Испытания'


class ChallengeParticipation(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='challenge_participations', verbose_name='Пользователь')
    challenge = models.ForeignKey(Challenge, on_delete=models.CASCADE, related_name='participations', verbose_name='Испытание')
    completed_days = models.JSONField(default=list, verbose_name='Отмеченные дни')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Обновлено')

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user', 'challenge'], name='unique_challenge_participation')
        ]
        verbose_name = 'Участие в испытании'
        verbose_name_plural = 'Участия в испытаниях'


class Event(models.Model):
    EVENT_TYPES = (('offline', 'Offline'), ('online', 'Online'))
    title = models.CharField(max_length=255, verbose_name='Название')
    type = models.CharField(max_length=10, choices=EVENT_TYPES, verbose_name='Тип')
    city = models.CharField(max_length=255, blank=True, verbose_name='Город')
    date = models.DateField(verbose_name='Дата')
    time = models.TimeField(verbose_name='Время')
    max_participants = models.PositiveIntegerField(verbose_name='Максимум участников')
    icon = models.CharField(max_length=50, blank=True, verbose_name='Иконка')
    address = models.CharField(max_length=255, blank=True, verbose_name='Адрес')
    link = models.URLField(blank=True, verbose_name='Ссылка')
    platform = models.CharField(max_length=255, blank=True, verbose_name='Платформа')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = 'Мероприятие'
        verbose_name_plural = 'Мероприятия'


class Stream(models.Model):
    title = models.CharField(max_length=255, verbose_name='Название')
    date = models.DateField(verbose_name='Дата')
    duration = models.CharField(max_length=50, verbose_name='Длительность')
    views = models.PositiveIntegerField(default=0, verbose_name='Просмотры')
    youtube_url = models.URLField(verbose_name='Ссылка на YouTube')
    is_published = models.BooleanField(default=True, db_index=True, verbose_name='Опубликовано')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = 'Стрим'
        verbose_name_plural = 'Стримы'
        ordering = ['-date', '-created_at']


class Book(models.Model):
    title = models.CharField(max_length=255, verbose_name='Название')
    author = models.CharField(max_length=255, verbose_name='Автор')
    cover_emoji = models.CharField(max_length=16, blank=True, verbose_name='Эмодзи')
    read_time = models.CharField(max_length=50, blank=True, verbose_name='Время чтения')
    summary_pdf = models.FileField(
        upload_to='book_summaries/',
        blank=True,
        null=True,
        verbose_name='Саммари (PDF)',
        validators=[FileExtensionValidator(allowed_extensions=['pdf'])],
    )
    buy_url = models.URLField(blank=True, verbose_name='Ссылка на полную версию')
    is_published = models.BooleanField(default=True, db_index=True, verbose_name='Опубликовано')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = 'Книга'
        verbose_name_plural = 'Книги'
        ordering = ['-created_at']


class PartnerBonus(models.Model):
    title = models.CharField(max_length=255, verbose_name='Название')
    bonus = models.CharField(max_length=255, verbose_name='Бонус')
    category = models.CharField(max_length=100, verbose_name='Категория')
    icon = models.CharField(max_length=16, blank=True, verbose_name='Эмодзи')
    description = models.TextField(blank=True, verbose_name='Описание')
    referral_url = models.URLField(verbose_name='Реферальная ссылка')
    is_published = models.BooleanField(default=True, db_index=True, verbose_name='Опубликовано')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = 'Бонус партнера'
        verbose_name_plural = 'Бонусы партнеров'
        ordering = ['-created_at']


class GuideCategory(models.Model):
    title = models.CharField(max_length=255, verbose_name='Название')
    icon = models.CharField(max_length=16, blank=True, verbose_name='Эмодзи')
    description = models.TextField(blank=True, verbose_name='Описание')
    order = models.PositiveIntegerField(default=0, db_index=True, verbose_name='Порядок')
    is_published = models.BooleanField(default=True, db_index=True, verbose_name='Опубликовано')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = 'Гайд (категория)'
        verbose_name_plural = 'Гайды (категории)'
        ordering = ['order', 'id']


class GuideLesson(models.Model):
    category = models.ForeignKey(GuideCategory, on_delete=models.CASCADE, related_name='lessons', verbose_name='Категория')
    title = models.CharField(max_length=255, verbose_name='Название')
    read_time = models.PositiveIntegerField(default=5, verbose_name='Время чтения (мин)')
    html_content = models.TextField(blank=True, verbose_name='HTML контент')
    order = models.PositiveIntegerField(default=0, db_index=True, verbose_name='Порядок')
    is_published = models.BooleanField(default=True, db_index=True, verbose_name='Опубликовано')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = 'Урок гайда'
        verbose_name_plural = 'Уроки гайдов'
        ordering = ['order', 'id']


class GuideLessonProgress(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='guide_progress', verbose_name='Пользователь')
    lesson = models.ForeignKey(GuideLesson, on_delete=models.CASCADE, related_name='progress', verbose_name='Урок')
    is_read = models.BooleanField(default=False, verbose_name='Прочитано')
    read_at = models.DateTimeField(null=True, blank=True, verbose_name='Дата прочтения')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Обновлено')

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user', 'lesson'], name='unique_guide_lesson_progress')
        ]
        verbose_name = 'Прогресс по гайду'
        verbose_name_plural = 'Прогресс по гайдам'


class EventRegistration(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='event_registrations', verbose_name='Пользователь')
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='registrations', verbose_name='Мероприятие')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['user', 'event'], name='unique_event_registration')
        ]
        verbose_name = 'Регистрация на мероприятие'
        verbose_name_plural = 'Регистрации на мероприятия'


@receiver(post_save, sender=User)
def sync_user_to_platform(sender, instance, created, **kwargs):
    if getattr(instance, "_skip_sync", False):
        return
    try:
        from django.db import transaction
        from .sync import push_user_to_platform
        transaction.on_commit(lambda: push_user_to_platform(instance))
    except Exception:
        return
