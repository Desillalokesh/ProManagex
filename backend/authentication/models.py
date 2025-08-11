# Updated models.py - Make sure your ProjectAssignment model looks like this

from django.contrib.auth.models import AbstractUser
from django.db import models
from django.conf import settings

class CustomUser(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('user', 'User'),
        ('teamleader', 'Team Leader'),
    ]
    assigned_projects = models.ManyToManyField('Project', blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='user')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    phone = models.CharField(max_length=15, blank=True, null=True)
    place = models.CharField(max_length=255, blank=True, null=True)
    designation = models.CharField(max_length=255, blank=True, null=True)
    skills = models.TextField(blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    profile_image = models.ImageField(upload_to='profiles/', blank=True, null=True)
    background_image = models.ImageField(upload_to='backgrounds/', blank=True, null=True)
    is_active = models.BooleanField(default=True)
    def __str__(self):
        return f"{self.username} ({self.role})"
    
class Project(models.Model):
    name = models.CharField(max_length=255)
    description = models.TextField()
    image = models.ImageField(upload_to='project_images/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class ProjectAssignment(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('success', 'Success'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='assigned_to_user')
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    assigned_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_by_user')
    assigned_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    overview = models.TextField(blank=True, null=True)

    class Meta:
        unique_together = ['user', 'project']  # Prevent duplicate assignments

    def __str__(self):
        return f"{self.project.name} → {self.user.first_name} (by {self.assigned_by.first_name if self.assigned_by else 'Unknown'})"

class Mail(models.Model):
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        related_name='sent_mails', 
        on_delete=models.CASCADE
    )
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        related_name='received_mails', 
        on_delete=models.CASCADE
    )
    subject = models.CharField(max_length=255)
    message = models.TextField()
    sent_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['-sent_at']
        indexes = [
            models.Index(fields=['recipient', '-sent_at']),
            models.Index(fields=['sender', '-sent_at']),
            models.Index(fields=['is_read']),
        ]

    def __str__(self):
        return f"{self.subject} ({self.sender.username} → {self.recipient.username})"