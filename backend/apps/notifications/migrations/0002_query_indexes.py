from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('notifications', '0001_initial')]
    operations = [
        migrations.AddIndex(model_name='notification', index=models.Index(fields=['destinataire', '-date'], name='notif_user_date_idx')),
        migrations.AddIndex(model_name='notification', index=models.Index(fields=['destinataire', 'lus', '-date'], name='notif_user_read_date_idx')),
    ]
