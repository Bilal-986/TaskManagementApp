from rest_framework import serializers
from .models import Message
from accounts.serializers import UserProfileSerializer
from tasks.serializers import TaskDetailSerializer

class MessageSerializer(serializers.ModelSerializer):
    sender = UserProfileSerializer(read_only=True)
    receiver = UserProfileSerializer(read_only=True)
    task = TaskDetailSerializer(read_only=True)
    time_ago = serializers.ReadOnlyField()
    
    class Meta:
        model = Message
        fields = ['id', 'task', 'sender', 'receiver', 'message', 'status', 'created_at', 'read_at', 'time_ago']
        read_only_fields = ['sender', 'receiver', 'task', 'status', 'created_at', 'read_at', 'time_ago']

class MessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ['task', 'receiver', 'message'] 