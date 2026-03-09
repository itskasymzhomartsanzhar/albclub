from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import AuthViewSet, BookViewSet, ChallengeViewSet, EventViewSet, GuideCategoryViewSet, GuideLessonViewSet, LeaderboardViewSet, PartnerBonusViewSet, StreamViewSet, sync_users

router = DefaultRouter()
router.register('auth', AuthViewSet, basename='auth')
router.register('challenges', ChallengeViewSet, basename='challenge')
router.register('events', EventViewSet, basename='event')
router.register('streams', StreamViewSet, basename='stream')
router.register('books', BookViewSet, basename='book')
router.register('partner-bonuses', PartnerBonusViewSet, basename='partner_bonus')
router.register('guides', GuideCategoryViewSet, basename='guide_category')
router.register('guide-lessons', GuideLessonViewSet, basename='guide_lesson')
router.register('leaderboard', LeaderboardViewSet, basename='leaderboard')

urlpatterns = [
    path('', include(router.urls)),
    path('', include('profiles.urls')),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('sync/users/', sync_users, name='sync_users'),
]
