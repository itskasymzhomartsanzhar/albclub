from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0010_partner_bonus'),
    ]

    operations = [
        migrations.AddField(
            model_name='user',
            name='platform_user_id',
            field=models.BigIntegerField(blank=True, null=True, unique=True),
        ),
        migrations.AddField(
            model_name='user',
            name='tma_chat_id',
            field=models.BigIntegerField(blank=True, null=True, unique=True),
        ),
        migrations.AddField(
            model_name='user',
            name='tma_username',
            field=models.CharField(blank=True, max_length=150),
        ),
        migrations.AddField(
            model_name='user',
            name='tma_language',
            field=models.CharField(blank=True, max_length=10),
        ),
        migrations.AddField(
            model_name='user',
            name='tma_last_seen_at',
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='user',
            name='tma_is_blocked',
            field=models.BooleanField(default=False),
        ),
    ]
