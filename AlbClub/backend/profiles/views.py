from django.db import transaction
from django.core.files.storage import default_storage
from django.utils.crypto import get_random_string
import os
from django.utils import timezone
from django.contrib.auth import get_user_model
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from django.db.models import Q
from .models import Interest, LookingFor, Match, MatchInteraction, PointsTransaction, ShopItem, ShopPurchase, UserAward, UserPhoto, UserProfile
from .serializers import (
    InterestSerializer,
    LookingForSerializer,
    MatchingProfileSerializer,
    PointsTransactionSerializer,
    ShopItemSerializer,
    UserAwardSerializer,
    UserPhotoSerializer,
    UserProfileSerializer,
    UserProfileUpdateSerializer,
    UserSettingsSerializer,
)

User = get_user_model()

class LookingForViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = LookingForSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LookingFor.objects.filter(is_active=True).order_by('order', 'name')


class InterestViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = InterestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Interest.objects.filter(is_active=True).order_by('order', 'name')


class ProfileViewSet(viewsets.ModelViewSet):
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'patch', 'post', 'delete']

    def get_queryset(self):
        return UserProfile.objects.select_related('user', 'looking_for').prefetch_related('interests', 'user__photos').filter(user=self.request.user)

    def _get_profile(self):
        profile, _ = UserProfile.objects.get_or_create(user=self.request.user)
        return profile


    @action(detail=False, methods=['get'])
    def me(self, request):
        profile = self._get_profile()
        serializer = self.get_serializer(profile)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['patch'])
    def update_me(self, request):
        profile = self._get_profile()
        serializer = UserProfileUpdateSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data
        first_name = data.pop('first_name', None)
        last_name = data.pop('last_name', None)
        looking_for_id = data.pop('looking_for_id', None)
        interest_ids = data.pop('interest_ids', None)

        for attr, value in data.items():
            setattr(profile, attr, value)

        if looking_for_id is not None:
            profile.looking_for_id = looking_for_id or None

        if first_name is not None:
            profile.user.first_name = first_name
        if last_name is not None:
            profile.user.last_name = last_name

        with transaction.atomic():
            profile.user.save(update_fields=['first_name', 'last_name'])
            profile.save()
            if interest_ids is not None:
                profile.interests.set(Interest.objects.filter(id__in=interest_ids))

        return Response(UserProfileSerializer(profile).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='photos')
    def add_photo(self, request):
        url = request.data.get('url')
        is_primary = bool(request.data.get('is_primary', False))
        if not url:
            return Response({'detail': 'url is required'}, status=status.HTTP_400_BAD_REQUEST)
        if is_primary:
            UserPhoto.objects.filter(user=request.user, is_primary=True).update(is_primary=False)
        photo = UserPhoto.objects.create(user=request.user, url=url, is_primary=is_primary)
        if is_primary:
            request.user.photo_url = url
            request.user.save(update_fields=['photo_url'])
        return Response(UserPhotoSerializer(photo).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='photos/upload')
    def upload_photo(self, request):
        upload = request.FILES.get('file')
        if not upload:
            return Response({'detail': 'file is required'}, status=status.HTTP_400_BAD_REQUEST)
        if not upload.content_type or not upload.content_type.startswith('image/'):
            return Response({'detail': 'only image files are allowed'}, status=status.HTTP_400_BAD_REQUEST)
        if upload.size > 10 * 1024 * 1024:
            return Response({'detail': 'file too large'}, status=status.HTTP_400_BAD_REQUEST)

        ext = os.path.splitext(upload.name)[1].lower() or '.jpg'
        filename = f'user_photos/{request.user.id}/{get_random_string(16)}{ext}'
        path = default_storage.save(filename, upload)
        url = default_storage.url(path)
        if not url.startswith('http'):
            url = request.build_absolute_uri(url)

        is_primary = str(request.data.get('is_primary', 'false')).lower() in {'1', 'true', 'yes'}
        if is_primary:
            UserPhoto.objects.filter(user=request.user, is_primary=True).update(is_primary=False)
        photo = UserPhoto.objects.create(user=request.user, url=url, is_primary=is_primary)
        if is_primary:
            request.user.photo_url = url
            request.user.save(update_fields=['photo_url'])
        return Response(UserPhotoSerializer(photo).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='photos/(?P<photo_id>[^/.]+)/primary')
    def set_primary(self, request, photo_id=None):
        photo = UserPhoto.objects.filter(user=request.user, id=photo_id).first()
        if not photo:
            return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        UserPhoto.objects.filter(user=request.user, is_primary=True).update(is_primary=False)
        photo.is_primary = True
        photo.save(update_fields=['is_primary'])
        request.user.photo_url = photo.url
        request.user.save(update_fields=['photo_url'])
        return Response(UserPhotoSerializer(photo).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['delete'], url_path='photos/(?P<photo_id>[^/.]+)')
    def delete_photo(self, request, photo_id=None):
        photo = UserPhoto.objects.filter(user=request.user, id=photo_id).first()
        if not photo:
            return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        was_primary = photo.is_primary
        photo.delete()
        if was_primary:
            replacement = UserPhoto.objects.filter(user=request.user).first()
            if replacement:
                replacement.is_primary = True
                replacement.save(update_fields=['is_primary'])
                request.user.photo_url = replacement.url
                request.user.save(update_fields=['photo_url'])
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        user = request.user
        higher = User.objects.filter(points__gt=user.points).count()
        tie_break = User.objects.filter(points=user.points, id__lt=user.id).count()
        rank = higher + tie_break + 1
        awards_count = UserAward.objects.filter(user=user).count()
        days_in_community = max((timezone.now().date() - user.date_joined.date()).days, 0)
        data = {
            'rank': rank,
            'awards_count': awards_count,
            'days_in_community': days_in_community,
            'joined_date': user.date_joined.date(),
        }
        return Response(data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def points(self, request):
        return Response({'points': request.user.points}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='points/history')
    def points_history(self, request):
        transactions = PointsTransaction.objects.filter(user=request.user).order_by('-created_at')
        serializer = PointsTransactionSerializer(transactions, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='bonus/daily')
    def bonus_daily(self, request):
        user = request.user
        today = timezone.now().date()
        description = 'Ежедневный бонус'
        already = PointsTransaction.objects.filter(
            user=user,
            type='earn',
            description=description,
            created_at__date=today,
        ).exists()
        if already:
            return Response({'detail': 'Bonus already claimed'}, status=status.HTTP_400_BAD_REQUEST)
        amount = 10
        with transaction.atomic():
            user.points = user.points + amount
            user.save(update_fields=['points'])
            PointsTransaction.objects.create(
                user=user,
                amount=amount,
                type='earn',
                description=description,
            )
        return Response({'points': user.points, 'amount': amount}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='bonus/course')
    def bonus_course(self, request):
        user = request.user
        course_id = request.data.get('course_id')
        if not course_id:
            return Response({'detail': 'course_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        description = f'Курс: {course_id}'
        already = PointsTransaction.objects.filter(user=user, type='earn', description=description).exists()
        if already:
            return Response({'points': user.points, 'amount': 0}, status=status.HTTP_200_OK)
        amount = 30
        with transaction.atomic():
            user.points = user.points + amount
            user.save(update_fields=['points'])
            PointsTransaction.objects.create(user=user, amount=amount, type='earn', description=description)
        return Response({'points': user.points, 'amount': amount}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='bonus/subscription')
    def bonus_subscription(self, request):
        user = request.user
        event_id = request.data.get('event_id') or request.data.get('subscription_id')
        if not event_id:
            return Response({'detail': 'event_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        description = f'Подписка: {event_id}'
        already = PointsTransaction.objects.filter(user=user, type='earn', description=description).exists()
        if already:
            return Response({'points': user.points, 'amount': 0}, status=status.HTTP_200_OK)
        amount = 50
        with transaction.atomic():
            user.points = user.points + amount
            user.save(update_fields=['points'])
            PointsTransaction.objects.create(user=user, amount=amount, type='earn', description=description)
        return Response({'points': user.points, 'amount': amount}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], url_path='shop/items')
    def shop_items(self, request):
        items = ShopItem.objects.filter(is_active=True).order_by('order', 'title')
        serializer = ShopItemSerializer(items, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='shop/purchase')
    def shop_purchase(self, request):
        item_id = request.data.get('item_id')
        item = ShopItem.objects.filter(id=item_id, is_active=True).first()
        if not item:
            return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        user = request.user
        if user.points < item.cost:
            return Response({'detail': 'Not enough points'}, status=status.HTTP_400_BAD_REQUEST)
        with transaction.atomic():
            user.points = user.points - item.cost
            user.save(update_fields=['points'])
            ShopPurchase.objects.create(user=user, item=item, cost=item.cost)
            PointsTransaction.objects.create(
                user=user,
                amount=item.cost,
                type='spend',
                description=f'Покупка: {item.title}'
            )
        return Response({'points': user.points}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def activity(self, request):
        user = request.user
        days_in_community = max((timezone.now().date() - user.date_joined.date()).days, 0)
        data = {
            'messages_count': user.messages_count,
            'days_in_community': days_in_community,
            'completed_courses': user.completed_courses,
            'completed_challenges': user.completed_challenges,
        }
        return Response(data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def awards(self, request):
        user_awards = UserAward.objects.select_related('award').filter(user=request.user).order_by('-created_at')
        serializer = UserAwardSerializer(user_awards, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get', 'patch'], url_path='settings')
    def profile_settings(self, request):
        if request.method == 'GET':
            serializer = UserSettingsSerializer(request.user)
            data = {
                'settings': serializer.data,
                'user': {
                    'first_name': request.user.first_name,
                    'last_name': request.user.last_name,
                    'birth_date': request.user.birth_date,
                    'gender': request.user.gender,
                    'city': request.user.city,
                    'country': request.user.country,
                    'email': request.user.email,
                    'phone': request.user.phone,
                },
            }
            return Response(data, status=status.HTTP_200_OK)

        serializer = UserSettingsSerializer(request.user, data=request.data.get('settings', {}), partial=True)
        serializer.is_valid(raise_exception=True)
        user_data = request.data.get('user', {})
        user = request.user
        if 'first_name' in user_data:
            user.first_name = user_data.get('first_name') or ''
        if 'last_name' in user_data:
            user.last_name = user_data.get('last_name') or ''
        if 'birth_date' in user_data:
            user.birth_date = user_data.get('birth_date') or None
        if 'gender' in user_data:
            user.gender = user_data.get('gender') or ''
        if 'city' in user_data:
            user.city = user_data.get('city') or ''
        if 'country' in user_data:
            user.country = user_data.get('country') or ''
        if 'email' in user_data:
            user.email = user_data.get('email') or None
        if 'phone' in user_data:
            user.phone = user_data.get('phone') or ''

        with transaction.atomic():
            serializer.save()
            user.save(update_fields=[
                'first_name',
                'last_name',
                'birth_date',
                'gender',
                'city',
                'country',
                'email',
                'phone',
            ])

        data = {
            'settings': UserSettingsSerializer(user).data,
            'user': {
                'first_name': user.first_name,
                'last_name': user.last_name,
                'birth_date': user.birth_date,
                'gender': user.gender,
                'city': user.city,
                'country': user.country,
                'email': user.email,
                'phone': user.phone,
            },
        }
        return Response(data, status=status.HTTP_200_OK)


class MatchingViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def list(self, request):
        age_from = int(request.query_params.get('age_from', 2))
        age_to = int(request.query_params.get('age_to', 101))
        gender = request.query_params.get('gender')
        looking_for = request.query_params.get('looking_for')
        city = request.query_params.get('city')
        interests = request.query_params.getlist('interests')
        offset = int(request.query_params.get('offset', 0))
        limit = int(request.query_params.get('limit', 20))

        queryset = UserProfile.objects.select_related('user', 'looking_for').prefetch_related('interests', 'user__photos')
        queryset = queryset.filter(user__is_active=True).exclude(user=request.user)
        queryset = queryset.filter(age__gte=age_from, age__lte=age_to)

        if gender:
            queryset = queryset.filter(user__gender=gender)
        if looking_for:
            queryset = queryset.filter(looking_for__name__icontains=looking_for)
        if city:
            queryset = queryset.filter(city_name__icontains=city)
        if interests:
            queryset = queryset.filter(interests__id__in=interests).distinct()

        excluded = MatchInteraction.objects.filter(from_user=request.user).values_list('to_user_id', flat=True)
        queryset = queryset.exclude(user_id__in=excluded).order_by('user_id')

        total = queryset.count()
        items = queryset[offset:offset + limit]
        serializer = MatchingProfileSerializer(items, many=True)
        return Response({
            'count': total,
            'results': serializer.data,
            'next_offset': offset + limit if offset + limit < total else None,
        }, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def like(self, request, pk=None):
        target = UserProfile.objects.select_related('user').filter(pk=pk).first()
        if not target or target.user_id == request.user.id:
            return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        interaction, _ = MatchInteraction.objects.update_or_create(
            from_user=request.user,
            to_user=target.user,
            defaults={'status': 'liked'},
        )
        reciprocal = MatchInteraction.objects.filter(from_user=target.user, to_user=request.user, status='liked').exists()
        if reciprocal:
            user_a_id = min(request.user.id, target.user.id)
            user_b_id = max(request.user.id, target.user.id)
            Match.objects.get_or_create(user_a_id=user_a_id, user_b_id=user_b_id)
        return Response({'matched': reciprocal}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def skip(self, request, pk=None):
        target = UserProfile.objects.select_related('user').filter(pk=pk).first()
        if not target or target.user_id == request.user.id:
            return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        MatchInteraction.objects.update_or_create(
            from_user=request.user,
            to_user=target.user,
            defaults={'status': 'skipped'},
        )
        return Response(status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def matches(self, request):
        matches = Match.objects.filter(Q(user_a=request.user) | Q(user_b=request.user))
        user_ids = set()
        for match in matches:
            user_ids.add(match.user_a_id if match.user_a_id != request.user.id else match.user_b_id)
        profiles = UserProfile.objects.select_related('user', 'looking_for').prefetch_related('interests', 'user__photos').filter(user_id__in=user_ids)
        serializer = MatchingProfileSerializer(profiles, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
