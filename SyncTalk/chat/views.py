import json

from django.shortcuts import render, redirect
from django.contrib.auth import login
from .forms import RegisterForm, RoomForm, ProfileForm, AttachmentForm
from django.contrib.auth.decorators import login_required
from .models import (Room, Message, Profile, Attachment,)
from django.db.models import Count
from django.db.models.functions import TruncDate
from django.utils import timezone
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.contrib.auth.models import User
from .consumers import online_users


def register_view(request):

    if request.method == "POST":

        form = RegisterForm(request.POST)

        if form.is_valid():

            user = form.save()

            login(request, user)

            return redirect("home")

    else:

        form = RegisterForm()

    return render(request, "registration/register.html", {"form": form})


@login_required
def home(request):
    rooms = Room.objects.annotate(
        total_messages=Count("messages")
    )

    if request.method == "POST":

        form = RoomForm(request.POST)

        if form.is_valid():

            room = form.save(commit=False)
            room.created_by = request.user
            
            if not Room.objects.filter(name=room.name).exists():

                room.created_by = request.user

                room.save()

            return redirect("home")

    else:

        form = RoomForm()

    context = {
        "rooms": rooms,
        "form": form,
    }

    return render(request, "chat/home.html", context)


@login_required
def room(request, room_name):

    room = Room.objects.get(name=room_name)

    messages = Message.objects.filter(room=room).prefetch_related(
        "attachments"
    ).order_by("timestamp")

    context = {
        "room_name": room_name,
        "messages": messages,
    }

    return render(request, "chat/room.html", context)


@login_required
def profile(request):

    profile = request.user.profile

    context = {
        "profile": profile,
    }

    return render(
        request,
        "chat/profile.html",
        context,
    )


@login_required
def edit_profile(request):

    profile = request.user.profile

    if request.method == "POST":

        form = ProfileForm(
            request.POST,
            request.FILES,
            instance=profile
        )

        if form.is_valid():

            form.save()

            return redirect("profile")

    else:

        form = ProfileForm(instance=profile)

    context = {
        "form": form,
    }

    return render(
        request,
        "chat/edit_profile.html",
        context,
    )


from django.http import JsonResponse


@login_required
def upload_file(request):

    if request.method == "POST":

        form = AttachmentForm(
            request.POST,
            request.FILES
        )

        if form.is_valid():

            attachment = form.save(commit=False)

            room_name = request.POST.get("room_name")
            message_text = (request.POST.get("message") or "").strip()

            try:
                room = Room.objects.get(name=room_name)
            except Room.DoesNotExist:
                return JsonResponse({
                    "success": False,
                    "error": "Room not found."
                })

            chat_message = Message.objects.create(
                room=room,
                user=request.user,
                message=message_text
            )

            attachment.message = chat_message
            attachment.save()

            profile_image = ""

            if request.user.profile.profile_image:
                profile_image = request.user.profile.profile_image.url

            channel_layer = get_channel_layer()

            async_to_sync(channel_layer.group_send)(
                f"chat_{room.name}",
                {
                    "type": "chat_message",
                    "message_id": chat_message.id,
                    "message": chat_message.message,
                    "timestamp": chat_message.timestamp.strftime("%I:%M %p"),
                    "is_edited": chat_message.is_edited,
                    "username": request.user.username,
                    "profile_image": profile_image,
                    "attachment_url": attachment.file.url,
                    "attachment_name": attachment.file.name.split("/")[-1],
                }
            )

            return JsonResponse({

                "success": True,

                "message_id": chat_message.id,
                "file_url": attachment.file.url,

                "file_name": attachment.file.name.split("/")[-1],

            })

    return JsonResponse({

        "success": False

    })


@login_required
def dashboard(request):

    total_users = User.objects.count()

    total_rooms = Room.objects.count()

    total_messages = Message.objects.count()

    total_files = Attachment.objects.count()

    today = timezone.now().date()

    today_messages = Message.objects.filter(
        timestamp__date=today
    ).count()

    # Most Active Room
    most_active_room = (
        Room.objects
        .annotate(
            total_messages=Count("messages")
        )
        .order_by("-total_messages")
        .first()
    )

    # Top 5 Active Rooms
    top_rooms = (
        Room.objects
        .annotate(
            total_messages=Count("messages")
        )
        .order_by("-total_messages")[:5]
    )

    # Most Active User
    most_active_user = (
        User.objects
        .annotate(
            total_messages=Count("message")
        )
        .order_by("-total_messages")
        .first()
    )

    # Top 5 Active Users
    top_users = (
        User.objects
        .annotate(
            total_messages=Count("message")
        )
        .order_by("-total_messages")[:5]
    )

    # Recent Rooms
    recent_rooms = Room.objects.order_by("-id")[:5]

    # Messages Per Day
    message_chart = (
        Message.objects
        .annotate(day=TruncDate("timestamp"))
        .values("day")
        .annotate(total=Count("id"))
        .order_by("day")
    )

    # Online Users Count
    online_users_count = sum(
        len(users)
        for users in online_users.values()
    )

    context = {

        "total_users": total_users,

        "total_rooms": total_rooms,

        "total_messages": total_messages,

        "total_files": total_files,

        "online_users": online_users_count,

        "most_active_room": most_active_room,

        "most_active_user": most_active_user,

        "today_messages": today_messages,

        "recent_rooms": recent_rooms,

        "top_rooms": top_rooms,

        "top_users": top_users,

        "chart_labels": json.dumps([str(item["day"]) for item in message_chart]),

        "chart_values": json.dumps([item["total"] for item in message_chart ]),

        "overview_labels": json.dumps(["Users", "Rooms", "Messages", "Files"]),

        "overview_values": json.dumps([total_users, total_rooms, total_messages, total_files]),

    }

    return render(

        request,

        "chat/dashboard.html",

        context,

    )

def custom_404(request, exception):

    return render(
        request,
        "404.html",
        status=404
    )


def custom_500(request):

    return render(
        request,
        "500.html",
        status=500
    )

