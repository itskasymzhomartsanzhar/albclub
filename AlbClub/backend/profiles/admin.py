from django.contrib import admin

from .models import (
    Award,
    Interest,
    LookingFor,
    Match,
    MatchInteraction,
    PointsTransaction,
    ShopItem,
    ShopPurchase,
    UserAward,
    UserPhoto,
    UserProfile,
)


@admin.register(LookingFor)
class LookingForAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'is_active', 'order')
    list_filter = ('is_active',)
    search_fields = ('name',)
    ordering = ('order', 'name')


@admin.register(Interest)
class InterestAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'is_active', 'order')
    list_filter = ('is_active',)
    search_fields = ('name',)
    ordering = ('order', 'name')


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'age', 'city_name', 'looking_for', 'updated_at')
    search_fields = ('user__email', 'user__telegram_id', 'city_name')
    list_filter = ('looking_for',)


@admin.register(UserPhoto)
class UserPhotoAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'is_primary', 'created_at')
    list_filter = ('is_primary',)


@admin.register(MatchInteraction)
class MatchInteractionAdmin(admin.ModelAdmin):
    list_display = ('id', 'from_user', 'to_user', 'status', 'updated_at')
    list_filter = ('status',)
    search_fields = ('from_user__email', 'to_user__email', 'from_user__telegram_id', 'to_user__telegram_id')


@admin.register(Match)
class MatchAdmin(admin.ModelAdmin):
    list_display = ('id', 'user_a', 'user_b', 'created_at')
    search_fields = ('user_a__email', 'user_b__email', 'user_a__telegram_id', 'user_b__telegram_id')


@admin.register(Award)
class AwardAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'is_active', 'order')
    list_filter = ('is_active',)
    search_fields = ('title',)
    ordering = ('order', 'title')


@admin.register(UserAward)
class UserAwardAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'award', 'created_at')
    search_fields = ('user__email', 'user__telegram_id', 'award__title')


@admin.register(PointsTransaction)
class PointsTransactionAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'type', 'amount', 'created_at')
    list_filter = ('type',)
    search_fields = ('user__email', 'user__telegram_id', 'description')


@admin.register(ShopItem)
class ShopItemAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'cost', 'is_active', 'order')
    list_filter = ('is_active',)
    search_fields = ('title',)
    ordering = ('order', 'title')


@admin.register(ShopPurchase)
class ShopPurchaseAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'item', 'cost', 'created_at')
    search_fields = ('user__email', 'user__telegram_id', 'item__title')

