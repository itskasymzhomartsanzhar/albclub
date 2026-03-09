from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q


class LookingFor(models.Model):
    name = models.CharField(max_length=120, unique=True, verbose_name='Название')
    is_active = models.BooleanField(default=True, verbose_name='Активно')
    order = models.PositiveSmallIntegerField(default=0, verbose_name='Порядок')

    class Meta:
        ordering = ['order', 'name']
        verbose_name = 'Категория поиска'
        verbose_name_plural = 'Категории поиска'

    def __str__(self):
        return self.name


class Interest(models.Model):
    name = models.CharField(max_length=120, unique=True, verbose_name='Название')
    is_active = models.BooleanField(default=True, verbose_name='Активно')
    order = models.PositiveSmallIntegerField(default=0, verbose_name='Порядок')

    class Meta:
        ordering = ['order', 'name']
        verbose_name = 'Интерес'
        verbose_name_plural = 'Интересы'

    def __str__(self):
        return self.name


class UserProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile', verbose_name='Пользователь')
    age = models.PositiveSmallIntegerField(null=True, blank=True, validators=[MinValueValidator(2), MaxValueValidator(101)], verbose_name='Возраст')
    bio = models.CharField(max_length=200, blank=True, verbose_name='О себе')
    city_name = models.CharField(max_length=150, blank=True, verbose_name='Город')
    city_country = models.CharField(max_length=100, blank=True, verbose_name='Страна')
    city_state = models.CharField(max_length=150, blank=True, verbose_name='Регион')
    looking_for = models.ForeignKey(LookingFor, on_delete=models.SET_NULL, null=True, blank=True, related_name='profiles', verbose_name='Ищу')
    interests = models.ManyToManyField(Interest, blank=True, related_name='profiles', verbose_name='Интересы')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Обновлено')

    class Meta:
        verbose_name = 'Анкета'
        verbose_name_plural = 'Анкеты'

    def __str__(self):
        return f'{self.user_id}'


class UserPhoto(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='photos', verbose_name='Пользователь')
    url = models.URLField(verbose_name='Фото')
    is_primary = models.BooleanField(default=False, verbose_name='Главное')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    class Meta:
        verbose_name = 'Фото профиля'
        verbose_name_plural = 'Фото профиля'
        constraints = [
            models.UniqueConstraint(fields=['user'], condition=Q(is_primary=True), name='unique_primary_photo')
        ]

    def __str__(self):
        return f'{self.user_id}'


class MatchInteraction(models.Model):
    STATUS_CHOICES = (('liked', 'Лайк'), ('skipped', 'Пропуск'))
    from_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='match_outgoing', verbose_name='От кого')
    to_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='match_incoming', verbose_name='Кому')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, verbose_name='Статус')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Обновлено')

    class Meta:
        verbose_name = 'Действие знакомства'
        verbose_name_plural = 'Действия знакомств'
        constraints = [
            models.UniqueConstraint(fields=['from_user', 'to_user'], name='unique_match_interaction')
        ]

    def __str__(self):
        return f'{self.from_user_id}-{self.to_user_id}'


class Match(models.Model):
    user_a = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='matches_a', verbose_name='Пользователь A')
    user_b = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='matches_b', verbose_name='Пользователь B')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    class Meta:
        verbose_name = 'Матч'
        verbose_name_plural = 'Матчи'
        constraints = [
            models.UniqueConstraint(fields=['user_a', 'user_b'], name='unique_match_pair')
        ]

    def __str__(self):
        return f'{self.user_a_id}-{self.user_b_id}'


class Award(models.Model):
    title = models.CharField(max_length=120, verbose_name='Название')
    icon = models.CharField(max_length=50, blank=True, verbose_name='Иконка')
    description = models.CharField(max_length=255, blank=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активно')
    order = models.PositiveSmallIntegerField(default=0, verbose_name='Порядок')

    class Meta:
        ordering = ['order', 'title']
        verbose_name = 'Награда'
        verbose_name_plural = 'Награды'

    def __str__(self):
        return self.title


class UserAward(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='awards', verbose_name='Пользователь')
    award = models.ForeignKey(Award, on_delete=models.CASCADE, related_name='user_awards', verbose_name='Награда')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    class Meta:
        verbose_name = 'Награда пользователя'
        verbose_name_plural = 'Награды пользователей'
        constraints = [
            models.UniqueConstraint(fields=['user', 'award'], name='unique_user_award')
        ]

    def __str__(self):
        return f'{self.user_id}-{self.award_id}'


class PointsTransaction(models.Model):
    TYPE_CHOICES = (('earn', 'Начисление'), ('spend', 'Списание'))
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='points_transactions', verbose_name='Пользователь')
    amount = models.BigIntegerField(verbose_name='Сумма')
    type = models.CharField(max_length=10, choices=TYPE_CHOICES, verbose_name='Тип')
    description = models.CharField(max_length=255, blank=True, verbose_name='Описание')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Транзакция очков'
        verbose_name_plural = 'Транзакции очков'

    def __str__(self):
        return f'{self.user_id}-{self.type}-{self.amount}'


class ShopItem(models.Model):
    title = models.CharField(max_length=120, verbose_name='Название')
    description = models.CharField(max_length=255, blank=True, verbose_name='Описание')
    icon = models.CharField(max_length=50, blank=True, verbose_name='Иконка')
    cost = models.BigIntegerField(verbose_name='Стоимость')
    is_active = models.BooleanField(default=True, verbose_name='Активно')
    order = models.PositiveSmallIntegerField(default=0, verbose_name='Порядок')

    class Meta:
        ordering = ['order', 'title']
        verbose_name = 'Товар магазина'
        verbose_name_plural = 'Товары магазина'

    def __str__(self):
        return self.title


class ShopPurchase(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='shop_purchases', verbose_name='Пользователь')
    item = models.ForeignKey(ShopItem, on_delete=models.CASCADE, related_name='purchases', verbose_name='Товар')
    cost = models.BigIntegerField(verbose_name='Стоимость')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')

    class Meta:
        verbose_name = 'Покупка'
        verbose_name_plural = 'Покупки'

    def __str__(self):
        return f'{self.user_id}-{self.item_id}'

