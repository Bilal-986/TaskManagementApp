from rest_framework import serializers
from .models import Task
from accounts.models import User

class TaskSerializer(serializers.ModelSerializer):
    assigned_to_name = serializers.CharField(source='assigned_to.get_full_name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    days_remaining = serializers.IntegerField(read_only=True)
    assigned_to = serializers.PrimaryKeyRelatedField(queryset=User.objects.all())
    
    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'status', 'priority', 
            'assigned_to', 'assigned_to_name', 'created_by', 'created_by_name',
            'created_at', 'updated_at', 'due_date', 'completed_at',
            'is_overdue', 'days_remaining'
        ]
        read_only_fields = ['created_by', 'created_at', 'updated_at']
    
    def validate_assigned_to(self, value):
        # Debug: Log the value being validated
        print("DEBUG: Validating assigned_to:", value)
        print("DEBUG: assigned_to type:", type(value))
        
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            user = request.user
            if not user.can_assign_tasks():
                raise serializers.ValidationError("You don't have permission to assign tasks")
        
        # The PrimaryKeyRelatedField already validates that the user exists
        # so we don't need to check again here
        
        return value
    
    def validate_due_date(self, value):
        from django.utils import timezone
        if value and value < timezone.now():
            raise serializers.ValidationError("Due date cannot be in the past")
        return value
    
    def create(self, validated_data):
        # Debug: Log the validated data
        print("DEBUG: create method - validated_data:", validated_data)
        print("DEBUG: create method - assigned_to type:", type(validated_data.get('assigned_to')))
        print("DEBUG: create method - assigned_to value:", validated_data.get('assigned_to'))
        
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)

class TaskUpdateSerializer(serializers.ModelSerializer):
    assigned_to = serializers.PrimaryKeyRelatedField(queryset=User.objects.all())
    
    class Meta:
        model = Task
        fields = ['title', 'description', 'status', 'priority', 'assigned_to', 'due_date']
    
    def validate_status(self, value):
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            user = request.user
            task = self.instance
            
            # Only assigned user or admin/manager can update status
            if user != task.assigned_to and not user.can_assign_tasks():
                raise serializers.ValidationError("You can only update your own tasks")
            
            # If marking as completed, set completed_at
            if value == 'completed' and task.status != 'completed':
                from django.utils import timezone
                self.instance.completed_at = timezone.now()
        
        return value

class TaskListSerializer(serializers.ModelSerializer):
    assigned_to_name = serializers.CharField(source='assigned_to.get_full_name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    days_remaining = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Task
        fields = [
            'id', 'title', 'status', 'priority', 'assigned_to_name', 
            'created_by_name', 'due_date', 'is_overdue', 'days_remaining'
        ]

class TaskDetailSerializer(serializers.ModelSerializer):
    assigned_to_name = serializers.CharField(source='assigned_to.get_full_name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    days_remaining = serializers.IntegerField(read_only=True)
    assigned_to = serializers.PrimaryKeyRelatedField(queryset=User.objects.all())
    
    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'status', 'priority', 
            'assigned_to', 'assigned_to_name', 'created_by', 'created_by_name',
            'created_at', 'updated_at', 'due_date', 'completed_at',
            'is_overdue', 'days_remaining'
        ] 