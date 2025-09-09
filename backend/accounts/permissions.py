from rest_framework import permissions

class IsAdminUser(permissions.BasePermission):
    """
    Custom permission to only allow admin users.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_admin()

class IsManagerOrAdmin(permissions.BasePermission):
    """
    Custom permission to only allow managers and admins.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (
            request.user.is_manager() or request.user.is_admin()
        )

class CanAssignTasks(permissions.BasePermission):
    """
    Custom permission to only allow users who can assign tasks.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.can_assign_tasks()

class CanManageUsers(permissions.BasePermission):
    """
    Custom permission to only allow users who can manage other users.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.can_manage_users()

class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object or admins.
    """
    def has_object_permission(self, request, view, obj):
        # Admin can access everything
        if request.user.is_admin():
            return True
        
        # Check if the object has an owner field
        if hasattr(obj, 'user'):
            return obj.user == request.user
        elif hasattr(obj, 'assigned_to'):
            return obj.assigned_to == request.user
        elif hasattr(obj, 'created_by'):
            return obj.created_by == request.user
        
        return False

class IsAssignedUserOrManager(permissions.BasePermission):
    """
    Custom permission for tasks - assigned user or manager/admin can access.
    """
    def has_object_permission(self, request, view, obj):
        # Admin and managers can access all tasks
        if request.user.is_admin() or request.user.is_manager():
            return True
        
        # Assigned user can access their own tasks
        return obj.assigned_to == request.user 