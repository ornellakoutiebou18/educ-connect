from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('events', '0003_eventcomment')]
    operations = [
        migrations.AddIndex(model_name='event', index=models.Index(fields=['date_debut'], name='event_start_idx')),
        migrations.AddIndex(model_name='event', index=models.Index(fields=['etablissement', 'date_debut'], name='event_school_start_idx')),
    ]
