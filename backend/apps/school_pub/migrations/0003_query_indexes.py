from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('school_pub', '0002_alter_etablissement_options_etablissement_domaine_and_more')]
    operations = [
        migrations.AddIndex(model_name='etablissement', index=models.Index(fields=['ville'], name='school_city_idx')),
        migrations.AddIndex(model_name='etablissement', index=models.Index(fields=['domaine'], name='school_domain_idx')),
        migrations.AddIndex(model_name='etablissement', index=models.Index(fields=['-est_featured', 'nom'], name='school_featured_name_idx')),
    ]
