from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('profiles', '0004_profile_extras'),
    ]

    operations = [
        migrations.DeleteModel(
            name='UserSettings',
        ),
    ]
