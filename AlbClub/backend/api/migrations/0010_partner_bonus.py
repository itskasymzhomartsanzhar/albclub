from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0009_book'),
    ]

    operations = [
        migrations.CreateModel(
            name='PartnerBonus',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=255, verbose_name='Название')),
                ('bonus', models.CharField(max_length=255, verbose_name='Бонус')),
                ('category', models.CharField(max_length=100, verbose_name='Категория')),
                ('icon', models.CharField(blank=True, max_length=16, verbose_name='Эмодзи')),
                ('description', models.TextField(blank=True, verbose_name='Описание')),
                ('referral_url', models.URLField(verbose_name='Реферальная ссылка')),
                ('is_published', models.BooleanField(db_index=True, default=True, verbose_name='Опубликовано')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='Создано')),
            ],
            options={
                'verbose_name': 'Бонус партнера',
                'verbose_name_plural': 'Бонусы партнеров',
                'ordering': ['-created_at'],
            },
        ),
    ]
