from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0008_stream'),
    ]

    operations = [
        migrations.CreateModel(
            name='Book',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('title', models.CharField(max_length=255, verbose_name='Название')),
                ('author', models.CharField(max_length=255, verbose_name='Автор')),
                ('cover_emoji', models.CharField(blank=True, max_length=16, verbose_name='Эмодзи')),
                ('read_time', models.CharField(blank=True, max_length=50, verbose_name='Время чтения')),
                ('summary_pdf', models.FileField(blank=True, null=True, upload_to='book_summaries/', verbose_name='Саммари (PDF)')),
                ('buy_url', models.URLField(blank=True, verbose_name='Ссылка на полную версию')),
                ('is_published', models.BooleanField(db_index=True, default=True, verbose_name='Опубликовано')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='Создано')),
            ],
            options={
                'verbose_name': 'Книга',
                'verbose_name_plural': 'Книги',
                'ordering': ['-created_at'],
            },
        ),
    ]
