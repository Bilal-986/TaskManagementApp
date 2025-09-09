from rest_framework import status, generics, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from .models import Task
from .serializers import (
    TaskSerializer, TaskUpdateSerializer, TaskListSerializer, TaskDetailSerializer
)
from accounts.permissions import CanAssignTasks, IsAssignedUserOrManager
from notifications.views import create_task_notification

class TaskListView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'priority', 'assigned_to']
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'due_date', 'priority']
    ordering = ['-created_at']
    
    def get_queryset(self):
        user = self.request.user
        if user.can_view_all_tasks():
            return Task.objects.all()
        else:
            return Task.objects.filter(assigned_to=user)
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return TaskSerializer
        return TaskListSerializer
    
    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated(), CanAssignTasks()]
        return [IsAuthenticated()]
    
    def perform_create(self, serializer):
        # Debug: Log the data being received
        print("DEBUG: Received data in perform_create:", serializer.validated_data)
        print("DEBUG: assigned_to type:", type(serializer.validated_data.get('assigned_to')))
        print("DEBUG: assigned_to value:", serializer.validated_data.get('assigned_to'))
        
        task = serializer.save(created_by=self.request.user)
        
        # Create notification for task assignment
        try:
            if task.assigned_to and task.assigned_to != self.request.user:
                create_task_notification(task, 'task_assigned')
        except Exception as e:
            print(f"Warning: Failed to create notification for task {task.id}: {e}")
            # Don't fail the task creation if notification fails

class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Task.objects.all()
    permission_classes = [IsAuthenticated, IsAssignedUserOrManager]
    
    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return TaskUpdateSerializer
        return TaskDetailSerializer
    
    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsAuthenticated(), CanAssignTasks()]
        return [IsAuthenticated(), IsAssignedUserOrManager()]
    
    def perform_update(self, serializer):
        old_task = self.get_object()
        task = serializer.save()
        
        # Check if assignment changed
        try:
            if old_task.assigned_to != task.assigned_to and task.assigned_to and task.assigned_to != self.request.user:
                create_task_notification(task, 'task_assigned')
        except Exception as e:
            print(f"Warning: Failed to create notification for task update {task.id}: {e}")
            # Don't fail the task update if notification fails

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_tasks(request):
    """Get tasks assigned to the current user"""
    tasks = Task.objects.filter(assigned_to=request.user)
    serializer = TaskListSerializer(tasks, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """Get dashboard statistics for the current user"""
    user = request.user
    
    if user.can_view_all_tasks():
        total_tasks = Task.objects.count()
        completed_tasks = Task.objects.filter(status='completed').count()
        pending_tasks = Task.objects.filter(status='pending').count()
        in_progress_tasks = Task.objects.filter(status='in_progress').count()
        overdue_tasks = Task.objects.filter(status__in=['assigned', 'in_progress', 'pending']).filter(
            due_date__lt=timezone.now()
        ).count()
    else:
        total_tasks = Task.objects.filter(assigned_to=user).count()
        completed_tasks = Task.objects.filter(assigned_to=user, status='completed').count()
        pending_tasks = Task.objects.filter(assigned_to=user, status='pending').count()
        in_progress_tasks = Task.objects.filter(assigned_to=user, status='in_progress').count()
        overdue_tasks = Task.objects.filter(
            assigned_to=user,
            status__in=['assigned', 'in_progress', 'pending'],
            due_date__lt=timezone.now()
        ).count()
    
    return Response({
        'total_tasks': total_tasks,
        'completed_tasks': completed_tasks,
        'pending_tasks': pending_tasks,
        'in_progress_tasks': in_progress_tasks,
        'overdue_tasks': overdue_tasks,
        'completion_rate': round((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0, 2)
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_task_status(request, task_id):
    """Update task status (for assigned users)"""
    try:
        task = Task.objects.get(id=task_id)
        
        # Check if user can update this task
        if task.assigned_to != request.user and not request.user.can_assign_tasks():
            return Response({'error': 'You can only update your own tasks'}, status=status.HTTP_403_FORBIDDEN)
        
        new_status = request.data.get('status')
        if new_status not in dict(Task.STATUS_CHOICES):
            return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
        
        task.status = new_status
        if new_status == 'completed':
            task.completed_at = timezone.now()
        task.save()
        
        serializer = TaskDetailSerializer(task)
        return Response({
            'task': serializer.data,
            'message': f'Task status updated to {new_status}'
        })
    except Task.DoesNotExist:
        return Response({'error': 'Task not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def recent_tasks(request):
    """Get recent tasks for the current user"""
    user = request.user
    if user.can_view_all_tasks():
        tasks = Task.objects.all()[:10]
    else:
        tasks = Task.objects.filter(assigned_to=user)[:10]
    
    serializer = TaskListSerializer(tasks, many=True)
    return Response(serializer.data)
