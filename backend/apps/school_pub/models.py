# apps/school_pub/models.py

from django.db import models


class Etablissement(models.Model):
    """Modèle pour les établissements (écoles, universités)"""

    TYPE_CHOICES = [
        ('Université', 'Université'),
        ('Grande École', 'Grande École'),
        ('Institut Supérieur', 'Institut Supérieur'),
        ('École Privée', 'École Privée'),
    ]

    nom = models.CharField(max_length=200)
    sigle = models.CharField(max_length=20, blank=True)
    type = models.CharField(max_length=50, choices=TYPE_CHOICES, blank=True)
    description = models.TextField(blank=True, null=True)
    adresse = models.CharField(max_length=300, blank=True, null=True)
    ville = models.CharField(max_length=100, blank=True)
    telephone = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    site_web = models.URLField(blank=True, null=True)
    domaine = models.CharField(max_length=200, blank=True)
    est_featured = models.BooleanField(default=False)
    note_moyenne = models.FloatField(default=0.0)
    nombre_etudiants = models.IntegerField(default=0)
    logo = models.ImageField(upload_to='schools/logos/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Établissement'
        verbose_name_plural = 'Établissements'
        ordering = ['-est_featured', 'nom']
        indexes = [
            models.Index(fields=['ville'], name='school_city_idx'),
            models.Index(fields=['domaine'], name='school_domain_idx'),
            models.Index(fields=['-est_featured', 'nom'], name='school_featured_name_idx'),
        ]

    def __str__(self):
        return f"{self.sigle or self.nom} — {self.ville}"


class EtablissementAvis(models.Model):
    """Avis / note déposé par un étudiant sur un établissement"""
    etablissement = models.ForeignKey(
        Etablissement,
        on_delete=models.CASCADE,
        related_name='avis'
    )
    auteur = models.ForeignKey('users.User', on_delete=models.CASCADE)
    note = models.IntegerField(default=5)  # 1 à 5
    commentaire = models.TextField()
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('etablissement', 'auteur')
        ordering = ['-date']
