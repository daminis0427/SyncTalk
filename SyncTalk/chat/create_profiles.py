from django.contrib.auth.models import User
from chat.models import Profile

for user in User.objects.all():
    Profile.objects.get_or_create(user=user)

print("Profiles created successfully!")