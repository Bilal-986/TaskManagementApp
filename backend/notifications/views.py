from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
import json

from .models import Notification
from .serializers import NotificationSerializer, NotificationCreateSerializer

class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return NotificationCreateSerializer
        return NotificationSerializer
    
    def perform_create(self, serializer):
        notification = serializer.save(user=self.request.user)
        self.send_notification_websocket(notification)
    
    def send_notification_websocket(self, notification):
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            f"notifications_{notification.user.id}",
            {
                'type': 'notification_message',
                'notification': {
                    'id': notification.id,
                    'type': notification.notification_type,
                    'title': notification.title,
                    'message': notification.message,
                    'task_id': notification.task.id if notification.task else None,
                    'created_at': notification.created_at.isoformat(),
                }
            }
        )
    
    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return Response({'status': 'marked as read'})
    
    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        self.get_queryset().update(is_read=True)
        return Response({'status': 'all notifications marked as read'})
    
    @action(detail=False, methods=['get'])
    def unread_count(self, request):
        count = self.get_queryset().filter(is_read=False).count()
        return Response({'unread_count': count})

def create_task_notification(task, notification_type='task_assigned'):
    """Utility function to create task notifications"""
    from django.contrib.auth import get_user_model
    User = get_user_model()
    
    try:
        if notification_type == 'task_assigned':
            # Check if task has an assigned user
            if not task.assigned_to:
                print(f"Warning: Task {task.id} has no assigned user, skipping notification")
                return None
                
            title = f"New Task Assigned: {task.title}"
            message = f"You have been assigned a new task '{task.title}' by {task.created_by.username}. Due date: {task.due_date.strftime('%Y-%m-%d %H:%M')}"
            
            notification = Notification.objects.create(
                user=task.assigned_to,
                notification_type=notification_type,
                title=title,
                message=message,
                task=task
            )
            
            # Send real-time notification
            try:
                channel_layer = get_channel_layer()
                async_to_sync(channel_layer.group_send)(
                    f"notifications_{task.assigned_to.id}",
                    {
                        'type': 'notification_message',
                        'notification': {
                            'id': notification.id,
                            'type': notification.notification_type,
                            'title': notification.title,
                            'message': notification.message,
                            'task_id': task.id,
                            'created_at': notification.created_at.isoformat(),
                        }
                    }
                )
            except Exception as e:
                print(f"Warning: Failed to send WebSocket notification: {e}")
            
            return notification
    except Exception as e:
        print(f"Error creating task notification: {e}")
        return None
