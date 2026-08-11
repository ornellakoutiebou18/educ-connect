# apps/admin_api/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path('admin/dashboard/', views.AdminDashboardView.as_view(), name='admin-dashboard'),
    path('admin/users/', views.AdminUserListView.as_view(), name='admin-user-list'),
    path('admin/users/<int:pk>/', views.AdminUserDetailView.as_view(), name='admin-user-detail'),
    path('admin/users/<int:pk>/status/', views.AdminUserStatusView.as_view(), name='admin-user-status'),
    path('admin/schools/', views.AdminSchoolListView.as_view(), name='admin-school-list'),
    path('admin/schools/<int:pk>/', views.AdminSchoolDetailView.as_view(), name='admin-school-detail'),
    path('admin/schools/<int:pk>/sponsor/', views.AdminSchoolSponsorView.as_view(), name='admin-school-sponsor'),
    path('admin/events/', views.AdminEventListView.as_view(), name='admin-event-list'),
    path('admin/events/<int:pk>/', views.AdminEventDetailView.as_view(), name='admin-event-detail'),
    path('admin/reports/', views.AdminReportListView.as_view(), name='admin-report-list'),
    path('admin/reports/<int:pk>/', views.AdminReportDetailView.as_view(), name='admin-report-detail'),
    path('admin/reports/<int:pk>/status/', views.AdminReportStatusView.as_view(), name='admin-report-status'),
    path('admin/statistics/', views.AdminStatsView.as_view(), name='admin-statistics'),
]
