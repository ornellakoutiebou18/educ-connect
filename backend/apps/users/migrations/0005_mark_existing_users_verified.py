from django.db import migrations


def mark_existing_users_verified(apps, schema_editor):
    User = apps.get_model("users", "User")
    User.objects.exclude(statut_verification="verified").update(
        statut_verification="verified"
    )


class Migration(migrations.Migration):
    dependencies = [
        ("users", "0004_passwordresettoken"),
    ]

    operations = [
        migrations.RunPython(mark_existing_users_verified, migrations.RunPython.noop),
    ]
