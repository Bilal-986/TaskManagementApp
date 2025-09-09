import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from accounts.models import User
from chat.models import Message
from notifications.models import Notification
from tasks.models import Task

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope["user"]
        
        if self.user == AnonymousUser():
            await self.close()
            return
        
        # Join the user's personal room
        await self.channel_layer.group_add(
            f"user_{self.user.id}",
            self.channel_name
        )
        
        await self.accept()
        
        # Send connection confirmation
        await self.send(text_data=json.dumps({
            'type': 'connection_established',
            'message': 'Connected to chat server'
        }))
    
    async def disconnect(self, close_code):
        if hasattr(self, 'user') and self.user != AnonymousUser():
            await self.channel_layer.group_discard(
                f"user_{self.user.id}",
                self.channel_name
            )
    
    async def receive(self, text_data):
        data = json.loads(text_data)
        message_type = data.get('type')
        
        if message_type == 'chat_message':
            await self.handle_chat_message(data)
        elif message_type == 'mark_read':
            await self.handle_mark_read(data)
    
    async def handle_chat_message(self, data):
        task_id = data.get('task_id')
        receiver_id = data.get('receiver_id')
        message_text = data.get('message')
        
        # Save message to database
        message = await self.save_message(task_id, receiver_id, message_text)
        
        # Send to receiver
        await self.channel_layer.group_send(
            f"user_{receiver_id}",
            {
                'type': 'chat_message',
                'message': {
                    'id': message.id,
                    'task_id': task_id,
                    'sender_id': self.user.id,
                    'sender_name': self.user.username,
                    'message': message_text,
                    'created_at': message.created_at.isoformat(),
                    'status': 'sent'
                }
            }
        )
        
        # Send confirmation to sender
        await self.send(text_data=json.dumps({
            'type': 'message_sent',
            'message_id': message.id
        }))
    
    async def handle_mark_read(self, data):
        message_id = data.get('message_id')
        await self.mark_message_read(message_id)
    
    @database_sync_to_async
    def save_message(self, task_id, receiver_id, message_text):
        task = Task.objects.get(id=task_id)
        receiver = User.objects.get(id=receiver_id)
        
        message = Message.objects.create(
            task=task,
            sender=self.user,
            receiver=receiver,
            message=message_text
        )
        return message
    
    @database_sync_to_async
    def mark_message_read(self, message_id):
        try:
            message = Message.objects.get(id=message_id, receiver=self.user)
            message.mark_as_read()
            return True
        except Message.DoesNotExist:
            return False
    
    async def chat_message(self, event):
        # Send chat message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'chat_message',
            'message': event['message']
        }))
    
    async def notification_message(self, event):
        # Send notification to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'notification',
            'notification': event['notification']
        }))

class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope["user"]
        
        if self.user == AnonymousUser():
            await self.close()
            return
        
        # Join the user's notification room
        await self.channel_layer.group_add(
            f"notifications_{self.user.id}",
            self.channel_name
        )
        
        await self.accept()
    
    async def disconnect(self, close_code):
        if hasattr(self, 'user') and self.user != AnonymousUser():
            await self.channel_layer.group_discard(
                f"notifications_{self.user.id}",
                self.channel_name
            )
    
    async def notification_message(self, event):
        # Send notification to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'notification',
            'notification': event['notification']
        })) 