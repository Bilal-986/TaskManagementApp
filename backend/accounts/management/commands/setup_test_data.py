from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta
from tasks.models import Task

User = get_user_model()

class Command(BaseCommand):
    help = 'Set up test data for the task management application'

    def handle(self, *args, **options):
        self.stdout.write('Setting up test data...')
        
        # Create admin user
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@example.com',
                'first_name': 'Admin',
                'last_name': 'User',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True
            }
        )
        if created:
            admin_user.set_password('admin123')
            admin_user.save()
            self.stdout.write('Created admin user')
        
        # Create manager user
        manager_user, created = User.objects.get_or_create(
            username='manager',
            defaults={
                'email': 'manager@example.com',
                'first_name': 'John',
                'last_name': 'Manager',
                'role': 'manager',
                'department': 'Management'
            }
        )
        if created:
            manager_user.set_password('manager123')
            manager_user.save()
            self.stdout.write('Created manager user')
        
        # Create employee users
        employees_data = [
            {
                'username': 'employee1',
                'email': 'employee1@example.com',
                'first_name': 'Alice',
                'last_name': 'Johnson',
                'department': 'Development'
            },
            {
                'username': 'employee2',
                'email': 'employee2@example.com',
                'first_name': 'Bob',
                'last_name': 'Smith',
                'department': 'Design'
            },
            {
                'username': 'employee3',
                'email': 'employee3@example.com',
                'first_name': 'Carol',
                'last_name': 'Davis',
                'department': 'Marketing'
            }
        ]
        
        for emp_data in employees_data:
            employee, created = User.objects.get_or_create(
                username=emp_data['username'],
                defaults={
                    'email': emp_data['email'],
                    'first_name': emp_data['first_name'],
                    'last_name': emp_data['last_name'],
                    'role': 'employee',
                    'department': emp_data['department']
                }
            )
            if created:
                employee.set_password('employee123')
                employee.save()
                self.stdout.write(f'Created employee: {employee.username}')
        
        # Create viewer user
        viewer_user, created = User.objects.get_or_create(
            username='viewer',
            defaults={
                'email': 'viewer@example.com',
                'first_name': 'David',
                'last_name': 'Wilson',
                'role': 'viewer',
                'department': 'Analytics'
            }
        )
        if created:
            viewer_user.set_password('viewer123')
            viewer_user.save()
            self.stdout.write('Created viewer user')
        
        # Create sample tasks
        tasks_data = [
            {
                'title': 'Design Homepage',
                'description': 'Create a modern and responsive homepage design',
                'status': 'in_progress',
                'priority': 'high',
                'assigned_to': 'employee2',
                'due_date': timezone.now() + timedelta(days=7)
            },
            {
                'title': 'Implement User Authentication',
                'description': 'Build JWT-based authentication system',
                'status': 'completed',
                'priority': 'urgent',
                'assigned_to': 'employee1',
                'due_date': timezone.now() - timedelta(days=2)
            },
            {
                'title': 'Create Marketing Campaign',
                'description': 'Develop Q4 marketing campaign strategy',
                'status': 'assigned',
                'priority': 'medium',
                'assigned_to': 'employee3',
                'due_date': timezone.now() + timedelta(days=14)
            },
            {
                'title': 'Database Optimization',
                'description': 'Optimize database queries and indexes',
                'status': 'pending',
                'priority': 'low',
                'assigned_to': 'employee1',
                'due_date': timezone.now() + timedelta(days=21)
            },
            {
                'title': 'Mobile App Testing',
                'description': 'Test mobile app on different devices',
                'status': 'in_progress',
                'priority': 'high',
                'assigned_to': 'employee2',
                'due_date': timezone.now() + timedelta(days=3)
            }
        ]
        
        for task_data in tasks_data:
            assigned_user = User.objects.get(username=task_data['assigned_to'])
            task, created = Task.objects.get_or_create(
                title=task_data['title'],
                defaults={
                    'description': task_data['description'],
                    'status': task_data['status'],
                    'priority': task_data['priority'],
                    'assigned_to': assigned_user,
                    'created_by': admin_user,
                    'due_date': task_data['due_date']
                }
            )
            if created:
                self.stdout.write(f'Created task: {task.title}')
        
        self.stdout.write(
            self.style.SUCCESS('Test data setup completed successfully!')
        )
        self.stdout.write('\nTest Users:')
        self.stdout.write('Admin: admin / admin123')
        self.stdout.write('Manager: manager / manager123')
        self.stdout.write('Employee1: employee1 / employee123')
        self.stdout.write('Employee2: employee2 / employee123')
        self.stdout.write('Employee3: employee3 / employee123')
        self.stdout.write('Viewer: viewer / viewer123') 