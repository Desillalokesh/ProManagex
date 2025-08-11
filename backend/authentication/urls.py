from django.urls import path
from . import views

urlpatterns = [
    #  Authentication 
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('profile/', views.user_profile, name='user-profile'),
    path('profile/update/', views.update_profile, name='profile-update'),

    #  User Management 
    path('manage-users/', views.manage_users, name='manage-users'),
    path('users/', views.user_list, name='user-list'),
    path('users/search/', views.users_with_search, name='users-with-search'),
    path('users/<int:user_id>/details/', views.user_detail_with_projects, name='user-detail-with-projects'),
    path('users/project-assignments/', views.user_project_assignments_by_user, name='user-project-assignments-by-user'),
    path('user/project-table/', views.user_project_assignments_table_view, name='user-project-table'),
    path('user/profile/', views.user_profile, name='user-profile'),
    path('user/profile/update/', views.user_profile_update, name='user-profile-update'),

    #  Teamleader Routes 
    path('teamleader/users/', views.teamleader_user_list, name='teamleader-user-list'),
    path('teamleader/assigned-projects/', views.teamleader_assigned_projects, name='teamleader-assigned-projects'),
    path('teamleader/assign-to-user/', views.teamleader_assign_to_user, name='teamleader-assign-to-user'),
    path('teamleader/profile/', views.teamleader_profile, name='teamleader-profile'),
    path('/profile/update/', views.teamleader_profile_update, name='teamleader-profile-update'),

    #  Projects 
    path('projects/', views.project_list_create, name='project-list-create'),
    path('projects/<int:pk>/', views.project_update_delete, name='project-update-delete'),
    path('assign-project/', views.assign_project, name='assign-project'),
    path('assigned-projects/', views.assigned_projects, name='assigned-projects'),
    path('my-projects/', views.my_assigned_projects, name='my-projects'),
    path('project-dashboard/stats/', views.project_dashboard_stats, name='project-dashboard-stats'),
    path('project-dashboard/all-stats/', views.project_stats_all_users, name='project-dashboard-all-stats'),
    path('project-assignments/', views.user_project_assignments, name='user-project-assignments'),
    path('project-assignments/<int:assignment_id>/', views.project_assignment_detail, name='project-assignment-detail'),
    path('all-project-assignments/', views.all_project_assignments, name='all-project-assignments'),

    #  Mail 
    path('mail/send/', views.send_mail, name='send-mail'),
    path('mail/inbox/', views.inbox, name='inbox'),
    path('mail/sent/', views.sent_mails, name='sent-mails'),
    path('mail/<int:pk>/read/', views.mark_as_read, name='mark-as-read'),
    path('mail/<int:pk>/delete/', views.delete_mail, name='delete-mail'),
    path('mail/stats/', views.mail_stats, name='mail-stats'),
 
]
