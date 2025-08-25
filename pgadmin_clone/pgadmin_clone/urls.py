# pgadmin_clone/urls.py
from django.contrib import admin
from django.urls import path
from core import views

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/schema/tables/', views.api_tables, name='api_tables'),
    path('api/schema/tables/<str:table_name>/columns/', views.api_table_columns, name='api_table_columns'),
    path('api/query/execute/', views.api_execute_query, name='api_execute_query'),

    path('', views.index, name='index'),
]
