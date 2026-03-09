from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import InterestViewSet, LookingForViewSet, MatchingViewSet, ProfileViewSet

router = DefaultRouter()
router.register('profile', ProfileViewSet, basename='profile')
router.register('looking-for', LookingForViewSet, basename='looking-for')
router.register('interests', InterestViewSet, basename='interests')
router.register('matching', MatchingViewSet, basename='matching')

urlpatterns = [
    path('', include(router.urls)),
]
