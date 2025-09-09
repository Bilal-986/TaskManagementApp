from django.urls import path
from . import views

urlpatterns = [
    path('', views.TaskListView.as_view(), name='task_list'),
    path('<int:pk>/', views.TaskDetailView.as_view(), name='task_detail'),
    path('my-tasks/', views.my_tasks, name='my_tasks'),
    path('dashboard-stats/', views.dashboard_stats, name='dashboard_stats'),
    path('<int:task_id>/update-status/', views.update_task_status, name='update_task_status'),
    path('recent/', views.recent_tasks, name='recent_tasks'),
] 