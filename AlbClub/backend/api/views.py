import json
from urllib.parse import parse_qsl

from django.db import transaction
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Book, Challenge, ChallengeParticipation, Event, EventRegistration, GuideCategory, GuideLesson, GuideLessonProgress, PartnerBonus, Stream, User
from profiles.models import PointsTransaction
from .serializers import (
    BookSerializer,
    ChallengeCurrentSerializer,
    EventSerializer,
    GuideCategorySerializer,
    GuideLessonDetailSerializer,
    GuideLessonListSerializer,
    LeaderboardUserSerializer,
    PartnerBonusSerializer,
    StreamSerializer,
    UserSerializer,
    UserUpdateSerializer,
)
from .sync import SYNC_PROFILE_FIELDS, SYNC_ECONOMY_FIELDS, _pick_fields
from datetime import date


def parse_init_data(init_data):
    params = dict(parse_qsl(init_data, keep_blank_values=True))
    user_raw = params.get('user')
    if not user_raw:
        return None
    try:
        return json.loads(user_raw)
    except json.JSONDecodeError:
        return None


def _apply_sync_fields(user, data, fields):
    changed = False
    for field in fields:
        if field in data:
            setattr(user, field, data[field])
            changed = True
    return changed


class AuthViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post', 'patch']

    def get_permissions(self):
        if self.action == 'telegram':
            return [AllowAny()]
        return super().get_permissions()

    @action(detail=False, methods=['post'])
    def telegram(self, request):
        init_data = request.data.get('init_data') or ''
        user_data = parse_init_data(init_data)
        if not user_data or 'id' not in user_data:
            return Response({'detail': 'Invalid init_data'}, status=status.HTTP_400_BAD_REQUEST)

        telegram_id = user_data.get('id')
        defaults = {
            'first_name': user_data.get('first_name', ''),
            'last_name': user_data.get('last_name', ''),
            'username': user_data.get('username', ''),
            'photo_url': user_data.get('photo_url', ''),
            'is_premium': bool(user_data.get('is_premium', False)),
        }
        user, _ = User.objects.update_or_create(telegram_id=telegram_id, defaults=defaults)
        if not user.email:
            user.email = None
        if not user.has_usable_password():
            user.set_unusable_password()
        user.save(update_fields=['first_name', 'last_name', 'username', 'photo_url', 'is_premium', 'email', 'password'])

        refresh = RefreshToken.for_user(user)
        data = {
            'access_token': str(refresh.access_token),
            'refresh_token': str(refresh),
            'user': UserSerializer(user).data,
        }
        return Response(data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def me(self, request):
        return Response(UserSerializer(request.user).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['patch'], url_path='me/update', url_name='me_update')
    def me_update(self, request):
        serializer = UserUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(request.user).data, status=status.HTTP_200_OK)


class ChallengeViewSet(viewsets.ModelViewSet):
    serializer_class = ChallengeCurrentSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post']

    def get_queryset(self):
        today = timezone.now().date()
        return Challenge.objects.annotate(participants=Count('participations', distinct=True)).filter(
            is_active=True,
            start_date__lte=today,
            end_date__gte=today,
        )

    @action(detail=False, methods=['get'])
    def current(self, request):
        challenge = self.get_queryset().order_by('-start_date').first()
        if not challenge:
            return Response({'detail': 'No active challenge'}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(challenge, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        challenge = self.get_queryset().get(pk=pk)
        ChallengeParticipation.objects.get_or_create(user=request.user, challenge=challenge)
        challenge = self.get_queryset().get(pk=pk)
        serializer = self.get_serializer(challenge, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='toggle_day')
    def toggle_day(self, request, pk=None):
        challenge = self.get_queryset().get(pk=pk)
        total_days = (challenge.end_date - challenge.start_date).days + 1
        day = int(request.data.get('day', 0))
        if day < 1 or day > total_days:
            return Response({'detail': 'Invalid day'}, status=status.HTTP_400_BAD_REQUEST)
        today_index = (date.today() - challenge.start_date).days + 1
        if today_index < 1 or today_index > total_days or day != today_index:
            return Response({'detail': 'Only today is allowed'}, status=status.HTTP_400_BAD_REQUEST)
        participation, _ = ChallengeParticipation.objects.get_or_create(user=request.user, challenge=challenge)
        completed = set(participation.completed_days or [])
        if day in completed:
            completed.remove(day)
        else:
            completed.add(day)
        participation.completed_days = sorted(completed)
        participation.save(update_fields=['completed_days', 'updated_at'])
        if len(completed) == total_days:
            description = f'Челлендж: {challenge.id}'
            already = PointsTransaction.objects.filter(
                user=request.user,
                type='earn',
                description=description,
            ).exists()
            if not already:
                with transaction.atomic():
                    request.user.points = request.user.points + 100
                    request.user.save(update_fields=['points'])
                    PointsTransaction.objects.create(
                        user=request.user,
                        amount=100,
                        type='earn',
                        description=description,
                    )
        challenge = self.get_queryset().get(pk=pk)
        serializer = self.get_serializer(challenge, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)


class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post']

    def get_queryset(self):
        return Event.objects.annotate(participants=Count('registrations', distinct=True)).order_by('date', 'time')

    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        event = self.get_queryset().get(pk=pk)
        if event.max_participants and event.participants >= event.max_participants:
            return Response({'detail': 'Event is full'}, status=status.HTTP_400_BAD_REQUEST)
        EventRegistration.objects.get_or_create(user=request.user, event=event)
        event = self.get_queryset().get(pk=pk)
        serializer = self.get_serializer(event, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)


class StreamViewSet(viewsets.ModelViewSet):
    serializer_class = StreamSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post']

    def get_queryset(self):
        return Stream.objects.filter(is_published=True).order_by('-date', '-created_at')


class BookViewSet(viewsets.ModelViewSet):
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post']

    def get_queryset(self):
        return Book.objects.filter(is_published=True).order_by('-created_at')


class GuideCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = GuideCategorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return GuideCategory.objects.filter(is_published=True).annotate(
            total_lessons=Count('lessons', filter=Q(lessons__is_published=True), distinct=True),
            read_lessons=Count(
                'lessons',
                filter=Q(lessons__is_published=True, lessons__progress__user=self.request.user, lessons__progress__is_read=True),
                distinct=True,
            ),
        ).order_by('order', 'id')


class GuideLessonViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return GuideLessonDetailSerializer
        return GuideLessonListSerializer

    def get_queryset(self):
        queryset = GuideLesson.objects.filter(is_published=True).select_related('category').order_by('order', 'id')
        category_id = self.request.query_params.get('category')
        if category_id:
            queryset = queryset.filter(category_id=category_id)
        return queryset

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        lesson = self.get_queryset().get(pk=pk)
        progress, _ = GuideLessonProgress.objects.get_or_create(user=request.user, lesson=lesson)
        if not progress.is_read:
            progress.is_read = True
            progress.read_at = timezone.now()
            progress.save(update_fields=['is_read', 'read_at', 'updated_at'])
            description = f'Гайд: {lesson.id}'
            already = PointsTransaction.objects.filter(
                user=request.user,
                type='earn',
                description=description,
            ).exists()
            if not already:
                with transaction.atomic():
                    request.user.points = request.user.points + 10
                    request.user.save(update_fields=['points'])
                    PointsTransaction.objects.create(
                        user=request.user,
                        amount=10,
                        type='earn',
                        description=description,
                    )
        serializer = GuideLessonDetailSerializer(lesson, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)


class PartnerBonusViewSet(viewsets.ModelViewSet):
    serializer_class = PartnerBonusSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post']

    def get_queryset(self):
        return PartnerBonus.objects.filter(is_published=True).order_by('-created_at')


class LeaderboardViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def list(self, request):
        limit = int(request.query_params.get('limit', 100))
        users = list(User.objects.order_by('-points', 'id')[:limit])
        data = []
        for index, user in enumerate(users, start=1):
            item = LeaderboardUserSerializer(user).data
            item['rank'] = index
            data.append(item)
        return Response(data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def me(self, request):
        user = request.user
        higher = User.objects.filter(points__gt=user.points).count()
        tie_break = User.objects.filter(points=user.points, id__lt=user.id).count()
        rank = higher + tie_break + 1
        data = LeaderboardUserSerializer(user).data
        data['rank'] = rank
        return Response(data, status=status.HTTP_200_OK)

# Create your views here.


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def sync_users(request):
    data = request.data or {}
    platform_user_id = data.get('platform_user_id')
    telegram_id = data.get('telegram_id')
    email = data.get('email')
    profile = data.get('profile', {})
    economy = data.get('economy', {})

    if not platform_user_id and not telegram_id and not email:
        return Response({'detail': 'platform_user_id, telegram_id or email is required'}, status=status.HTTP_400_BAD_REQUEST)

    lookup_user = None
    if platform_user_id:
        lookup_user = User.objects.filter(platform_user_id=platform_user_id).first()
    if not lookup_user and telegram_id:
        lookup_user = User.objects.filter(telegram_id=telegram_id).first()
    if not lookup_user and email:
        lookup_user = User.objects.filter(email=email).first()

    created = False
    if not lookup_user:
        lookup_user = User(
            email=email if email else None,
            telegram_id=telegram_id if telegram_id else None,
        )
        lookup_user.set_unusable_password()
        created = True

    merged = {}
    merged.update(_pick_fields(data, SYNC_PROFILE_FIELDS + SYNC_ECONOMY_FIELDS))
    merged.update(_pick_fields(profile, SYNC_PROFILE_FIELDS))
    merged.update(_pick_fields(economy, SYNC_ECONOMY_FIELDS))

    _apply_sync_fields(lookup_user, merged, SYNC_PROFILE_FIELDS + SYNC_ECONOMY_FIELDS)
    lookup_user._skip_sync = True
    lookup_user.save()

    serializer = UserSerializer(lookup_user)
    return Response({'created': created, 'user': serializer.data, 'albclub_user_id': lookup_user.id}, status=status.HTTP_200_OK)
