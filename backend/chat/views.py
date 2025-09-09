from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

from .models import Message
from .serializers import MessageSerializer, MessageCreateSerializer

class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Get messages for tasks where user is either sender or receiver
        return Message.objects.filter(
            Q(sender=self.request.user) | Q(receiver=self.request.user)
        )
    
    def get_serializer_class(self):
        if self.action == 'create':
            return MessageCreateSerializer
        return MessageSerializer
    
    def perform_create(self, serializer):
        message = serializer.save(sender=self.request.user)
        self.send_message_websocket(message)
    
    def send_message_websocket(self, message):
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            f"user_{message.receiver.id}",
            {
                'type': 'chat_message',
                'message': {
                    'id': message.id,
                    'task_id': message.task.id,
                    'sender_id': message.sender.id,
                    'sender_name': message.sender.username,
                    'message': message.message,
                    'created_at': message.created_at.isoformat(),
                    'status': 'sent'
                }
            }
        )
    
    @action(detail=False, methods=['get'])
    def task_messages(self, request):
        task_id = request.query_params.get('task_id')
        if not task_id:
            return Response({'error': 'task_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        messages = Message.objects.filter(
            task_id=task_id
        ).filter(
            Q(sender=request.user) | Q(receiver=request.user)
        ).order_by('created_at')
        
        serializer = self.get_serializer(messages, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        message = self.get_object()
        if message.receiver == request.user:
            message.mark_as_read()
            return Response({'status': 'marked as read'})
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    
    @action(detail=False, methods=['post'])
    def mark_task_read(self, request):
        task_id = request.data.get('task_id')
        if not task_id:
            return Response({'error': 'task_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        messages = Message.objects.filter(
            task_id=task_id,
            receiver=request.user,
            status__in=['sent', 'delivered']
        )
        
        for message in messages:
            message.mark_as_read()
        
        return Response({'status': 'all messages marked as read'})
