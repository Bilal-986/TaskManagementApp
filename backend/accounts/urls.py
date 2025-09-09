from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login, name='login'),
    path('logout/', views.logout, name='logout'),
    path('profile/', views.profile, name='profile'),
    path('profile/update/', views.update_profile, name='update_profile'),
    path('users/', views.UserListView.as_view(), name='user_list'),
    path('users/task-assignment/', views.TaskAssignmentUserListView.as_view(), name='task_assignment_users'),
    path('users/<int:pk>/', views.UserDetailView.as_view(), name='user_detail'),
    path('users/<int:user_id>/change-role/', views.change_user_role, name='change_user_role'),
    path('username-available/', views.username_available, name='username_available'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
] 