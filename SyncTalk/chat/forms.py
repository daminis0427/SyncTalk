from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User
from django import forms
from .models import Room, Profile, Attachment


class RegisterForm(UserCreationForm):

    email = forms.EmailField(

        required=True,

        widget=forms.EmailInput(

            attrs={

                "class": "form-control",

                "placeholder": "Enter your email"

            }

        )

    )

    class Meta:

        model = User

        fields = [

            "username",

            "email",

            "password1",

            "password2",

        ]

        widgets = {

            "username": forms.TextInput(

                attrs={

                    "class": "form-control",

                    "placeholder": "Enter username"

                }

            ),

        }

    def __init__(self, *args, **kwargs):

        super().__init__(*args, **kwargs)

        self.fields["password1"].widget.attrs.update({

            "class": "form-control",

            "placeholder": "Enter password"

        })

        self.fields["password2"].widget.attrs.update({

            "class": "form-control",

            "placeholder": "Confirm password"

        })

class RoomForm(forms.ModelForm):

    class Meta:

        model = Room

        fields = [

            "name",

        ]

        widgets = {

            "name": forms.TextInput(

                attrs={

                    "class": "form-control",

                    "placeholder": "Enter room name"

                }

            )

        }


class ProfileForm(forms.ModelForm):

    class Meta:
        model = Profile
        fields = [
            "profile_image",
            "bio",
        ]

        widgets = {

            "profile_image": forms.ClearableFileInput(

                attrs={

                    "class": "form-control"

                }

            ),

            "bio": forms.Textarea(

                attrs={

                    "class": "form-control",

                    "rows": 4,

                    "placeholder": "Tell us something about yourself..."

                }

            ),

        }

class AttachmentForm(forms.ModelForm):

    class Meta:

        model = Attachment

        fields = [

            "file",

        ]

        widgets = {

            "file": forms.ClearableFileInput(

                attrs={

                    "class": "form-control"

                }

            )

        }