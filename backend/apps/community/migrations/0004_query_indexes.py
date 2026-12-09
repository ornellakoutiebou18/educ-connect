from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('community', '0003_alter_post_tag')]
    operations = [
        migrations.AddIndex(model_name='post', index=models.Index(fields=['communaute', '-date'], name='post_community_date_idx')),
        migrations.AddIndex(model_name='post', index=models.Index(fields=['auteur', '-date'], name='post_author_date_idx')),
    ]
