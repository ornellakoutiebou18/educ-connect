# apps/community/models.py

from django.db import models


class Post(models.Model):
    """Post dans une communauté (bacheliers ou étudiants)"""

    COMMUNAUTE_CHOICES = [
        ('bachelier', 'Bacheliers'),
        ('etudiant', 'Étudiants'),
    ]

    TAG_CHOICES = [
        ('question', 'Question'),
        ('conseil', 'Conseil'),
        ('orientation', 'Orientation'),
        ('temoignage', 'Témoignage'),
        ('annonce', 'Annonce'),
        ('entraide', 'Entraide'),
        ('logement', 'Logement'),
        ('bourse', 'Bourses'),
        ('vie-sociale', 'Vie Sociale'),
        ('cours', 'Cours & Notes'),
        ('stages', 'Offres de Stage'),
        ('projets', 'Projets collaboratifs'),
        ('vie-campus', 'Vie du Campus'),
    ]

    communaute = models.CharField(max_length=20, choices=COMMUNAUTE_CHOICES)
    tag = models.CharField(max_length=30, choices=TAG_CHOICES, blank=True)
    auteur = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='posts'
    )
    contenu = models.TextField()
    est_epingle = models.BooleanField(default=False)
    date = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Post'
        verbose_name_plural = 'Posts'
        ordering = ['-est_epingle', '-date']
        indexes = [
            models.Index(fields=['communaute', '-date'], name='post_community_date_idx'),
            models.Index(fields=['auteur', '-date'], name='post_author_date_idx'),
        ]

    def __str__(self):
        return f"[{self.communaute}] {self.auteur} — {self.contenu[:50]}"

    @property
    def nombre_likes(self):
        return self.likes.count()


class PostLike(models.Model):
    """Like sur un post"""
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='likes')
    user = models.ForeignKey('users.User', on_delete=models.CASCADE)
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('post', 'user')


class PostReply(models.Model):
    """Réponse à un post"""
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='replies')
    auteur = models.ForeignKey('users.User', on_delete=models.CASCADE)
    contenu = models.TextField()
    date = models.DateTimeField(auto_now_add=True)
    likes = models.IntegerField(default=0)

    class Meta:
        ordering = ['date']


class PostSignalement(models.Model):
    """Signalement d'un post abusif"""
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='signalements')
    user = models.ForeignKey('users.User', on_delete=models.CASCADE)
    raison = models.TextField()
    date = models.DateTimeField(auto_now_add=True)
    est_resolu = models.BooleanField(default=False)

    class Meta:
        unique_together = ('post', 'user')
