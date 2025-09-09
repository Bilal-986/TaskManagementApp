from rest_framework import serializers
from .models import Notification
from accounts.serializers import UserProfileSerializer
from tasks.serializers import TaskDetailSerializer

class NotificationSerializer(serializers.ModelSerializer):
    user = UserProfileSerializer(read_only=True)
    task = TaskDetailSerializer(read_only=True)
    time_ago = serializers.ReadOnlyField()
    
    class Meta:
        model = Notification
        fields = ['id', 'user', 'notification_type', 'title', 'message', 'task', 'is_read', 'created_at', 'time_ago']
        read_only_fields = ['user', 'notification_type', 'title', 'message', 'task', 'created_at', 'time_ago']

class NotificationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['notification_type', 'title', 'message', 'task'] 