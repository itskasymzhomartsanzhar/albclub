from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0011_user_sync_tma'),
    ]

    operations = [
        migrations.CreateModel(
            name='GuideCategory',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=255, verbose_name='Название')),
                ('icon', models.CharField(blank=True, max_length=16, verbose_name='Эмодзи')),
                ('description', models.TextField(blank=True, verbose_name='Описание')),
                ('order', models.PositiveIntegerField(db_index=True, default=0, verbose_name='Порядок')),
                ('is_published', models.BooleanField(db_index=True, default=True, verbose_name='Опубликовано')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='Создано')),
            ],
            options={
                'verbose_name': 'Гайд (категория)',
                'verbose_name_plural': 'Гайды (категории)',
                'ordering': ['order', 'id'],
            },
        ),
        migrations.CreateModel(
            name='GuideLesson',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=255, verbose_name='Название')),
                ('read_time', models.PositiveIntegerField(default=5, verbose_name='Время чтения (мин)')),
                ('html_content', models.TextField(blank=True, verbose_name='HTML контент')),
                ('order', models.PositiveIntegerField(db_index=True, default=0, verbose_name='Порядок')),
                ('is_published', models.BooleanField(db_index=True, default=True, verbose_name='Опубликовано')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='Создано')),
                ('category', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='lessons', to='api.guidecategory', verbose_name='Категория')),
            ],
            options={
                'verbose_name': 'Урок гайда',
                'verbose_name_plural': 'Уроки гайдов',
                'ordering': ['order', 'id'],
            },
        ),
        migrations.CreateModel(
            name='GuideLessonProgress',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('is_read', models.BooleanField(default=False, verbose_name='Прочитано')),
                ('read_at', models.DateTimeField(blank=True, null=True, verbose_name='Дата прочтения')),
                ('updated_at', models.DateTimeField(auto_now=True, verbose_name='Обновлено')),
                ('lesson', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='progress', to='api.guidelesson', verbose_name='Урок')),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='guide_progress', to='api.user', verbose_name='Пользователь')),
            ],
            options={
                'verbose_name': 'Прогресс по гайду',
                'verbose_name_plural': 'Прогресс по гайдам',
            },
        ),
        migrations.AddConstraint(
            model_name='guidelessonprogress',
            constraint=models.UniqueConstraint(fields=('user', 'lesson'), name='unique_guide_lesson_progress'),
        ),
    ]
