from django.db import models


class Etablissement(models.Model):
    """Modèle pour les établissements (écoles, universités)"""
    nom = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    adresse = models.CharField(max_length=300, blank=True, null=True)
    telephone = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Établissement'
        verbose_name_plural = 'Établissements'
    
    def __str__(self):
        return self.nom

