import json

from asgiref.sync import async_to_sync
from channels.generic.websocket import WebsocketConsumer

from .models import Room, Message

# Store online users (Development only)
online_users = {}


class ChatConsumer(WebsocketConsumer):

    def connect(self):
        self.room_name = self.scope["url_route"]["kwargs"]["room_name"]
        self.room_group_name = f"chat_{self.room_name}"

        # Join room
        async_to_sync(self.channel_layer.group_add)(
            self.room_group_name,
            self.channel_name
        )

        self.accept()

        # Add user to online users
        if self.room_name not in online_users:
            online_users[self.room_name] = set()

        online_users[self.room_name].add(
            self.scope["user"].username
        )

        # Broadcast updated online users
        async_to_sync(self.channel_layer.group_send)(
            self.room_group_name,
            {
                "type": "online_users_event",
                "users": list(online_users[self.room_name]),
            }
        )

        # Notify everyone about online users
        async_to_sync(self.channel_layer.group_send)(
            self.room_group_name,
            {
                "type": "system_message",
                "message": f"{self.scope['user'].username} joined the room",
            }
        )

        # Broadcast join message
        async_to_sync(self.channel_layer.group_send)(
            self.room_group_name,
            {
                "type": "system_message",
                "message": f"{self.scope['user'].username} joined the room",
            }
        )

        print(f"{self.scope['user'].username} Connected")

    def disconnect(self, close_code):

        async_to_sync(self.channel_layer.group_discard)(
            self.room_group_name,
            self.channel_name
        )

        if self.room_name in online_users:

            online_users[self.room_name].discard(
                self.scope["user"].username
            )

            async_to_sync(self.channel_layer.group_send)(
                self.room_group_name,
                {
                    "type": "online_users_event",
                    "users": list(online_users[self.room_name]),
                }
            )

        async_to_sync(self.channel_layer.group_send)(
            self.room_group_name,
            {
                "type": "system_message",
                "message": f"{self.scope['user'].username} left the room",
            }
        )

        print(f"{self.scope['user'].username} Disconnected")

    def receive(self, text_data):

        data = json.loads(text_data)

        event_type = data.get("type")

        # Typing event
        if event_type == "typing":

            async_to_sync(self.channel_layer.group_send)(
                self.room_group_name,
                {
                    "type": "typing_status",
                    "username": self.scope["user"].username,
                }
            )
            return
        
        # Edit Message
        if event_type == "edit_message":

            message_id = data["message_id"]
            new_message = data["message"]

            try:

                message = Message.objects.get(id=message_id)

                # Security Check
                if message.user != self.scope["user"]:
                    return

                message.message = new_message
                message.is_edited = True
                message.save()

                async_to_sync(self.channel_layer.group_send)(
                    self.room_group_name,
                    {
                        "type": "message_edited",
                        "message_id": message.id,
                        "message": message.message,
                        "is_edited": message.is_edited,
                    }
                )

            except Message.DoesNotExist:
                pass

            return
        
        # Delete Message
        if event_type == "delete_message":

            message_id = data["message_id"]

            try:

                message = Message.objects.get(id=message_id)

                # Security Check
                if message.user != self.scope["user"]:
                    return

                message.delete()

                async_to_sync(self.channel_layer.group_send)(
                    self.room_group_name,
                    {
                        "type": "message_deleted",
                        "message_id": message_id,
                    }
                )

            except Message.DoesNotExist:
                pass

            return

        # Chat message event
        if event_type == "message":

            message = data["message"]
            username = self.scope["user"].username

            room = Room.objects.get(name=self.room_name)

            chat_message = Message.objects.create(
                room=room,
                user=self.scope["user"],
                message=message
            )

            async_to_sync(self.channel_layer.group_send)(
                self.room_group_name,
                {
                    "type": "chat_message",
                    "message_id": chat_message.id,
                    "message": chat_message.message,
                    "timestamp": chat_message.timestamp.strftime("%I:%M %p"),
                    "is_edited": chat_message.is_edited,
                    "user": self.scope["user"],
                    "attachment_url": "",
                    "attachment_name": "",
                }
            )

    def typing_status(self, event):

        self.send(text_data=json.dumps({

            "type": "typing",

            "username": event["username"]

        }))

    def chat_message(self, event):
        profile_image = event.get("profile_image", "")

        if "user" in event:
            user = event["user"]
            username = user.username

            if user.profile.profile_image:
                profile_image = user.profile.profile_image.url
        else:
            username = event["username"]

        self.send(text_data=json.dumps({

            "type": "chat_message",

            "message_id": event["message_id"],
            "message": event["message"],
            "timestamp": event["timestamp"],
            "is_edited": event["is_edited"],

            "username": username,

            "profile_image": profile_image,
            "attachment_url": event.get("attachment_url", ""),
            "attachment_name": event.get("attachment_name", ""),

        }))


    def online_users_event(self, event):

        self.send(text_data=json.dumps({
            "type": "online_users",
            "users": event["users"],
        }))


    def system_message(self, event):

        self.send(text_data=json.dumps({
            "type": "system",
            "message": event["message"],
        }))


    def message_edited(self, event):

        self.send(text_data=json.dumps({

            "type": "message_edited",

            "message_id": event["message_id"],

            "message": event["message"],

            "is_edited": event.get("is_edited", True),

        }))

    def message_deleted(self, event):

        self.send(text_data=json.dumps({

            "type": "message_deleted",

            "message_id": event["message_id"]

        }))
