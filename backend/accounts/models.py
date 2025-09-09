from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('manager', 'Manager'),
        ('employee', 'Employee'),
        ('viewer', 'Viewer'),
    ]
    
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='employee')
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    phone = models.CharField(max_length=15, blank=True, null=True)
    department = models.CharField(max_length=100, blank=True, null=True)
    
    def is_admin(self):
        return self.role == 'admin'
    
    def is_manager(self):
        return self.role == 'manager'
    
    def is_employee(self):
        return self.role == 'employee'
    
    def is_viewer(self):
        return self.role == 'viewer'
    
    def can_manage_users(self):
        return self.role in ['admin']
    
    def can_assign_tasks(self):
        return self.role in ['admin', 'manager']
    
    def can_view_all_tasks(self):
        return self.role in ['admin', 'manager', 'viewer']
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
