from django.urls import path
from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("register/", views.register_view, name="register"),

    path("room/<str:room_name>/", views.room, name="room"),

    path("profile/", views.profile, name="profile"),

    path("profile/edit/", views.edit_profile, name="edit_profile"),

    path("upload-file/", views.upload_file, name="upload_file",),

    path("dashboard/", views.dashboard, name="dashboard",),
    
]