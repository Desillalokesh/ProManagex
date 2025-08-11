
from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import *

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'is_active']
    def validate_username(self, value):
        if CustomUser.objects.filter(username=value).exists():
            raise serializers.ValidationError("This username is already taken.")
        return value

    def validate_email(self, value):
        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError("This email is already registered.")
        return value

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or obj.username
class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()
    
    def validate(self, data):
        username = data.get('username')
        password = data.get('password')
        
        if username and password:
            user = authenticate(username=username, password=password)
            if user:
                if user.is_active:
                    data['user'] = user
                    return data
                else:
                    raise serializers.ValidationError('User account is disabled.')
            else:
                raise serializers.ValidationError('Invalid username or password.')
        else:
            raise serializers.ValidationError('Must include username and password.')
        
class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = '__all__'




class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'first_name', 'last_name', 'email', 'phone', 'place',
            'designation', 'skills', 'description', 'profile_image', 'background_image'
        ]
        read_only_fields = ['first_name', 'last_name', 'username','email']

       
class ProjectAssignmentSerializer(serializers.ModelSerializer):
    project_name = serializers.CharField(source='project.name', read_only=True)
    assigned_by_role = serializers.CharField(source='assigned_by.role', read_only=True)
    assigned_by_name = serializers.CharField(source='assigned_by.username', read_only=True)

    class Meta:
        model = ProjectAssignment
        fields = ['id', 'project_name', 'assigned_by_name', 'assigned_by_role', 'assigned_at']


class ProjectAssignmentDetailSerializer(serializers.ModelSerializer):
    project_name = serializers.CharField(source='project.name', read_only=True)
    project_description = serializers.CharField(source='project.description', read_only=True)
    project_image = serializers.ImageField(source='project.image', read_only=True)
    assigned_by_name = serializers.CharField(source='assigned_by.username', read_only=True)
    assigned_by_role = serializers.CharField(source='assigned_by.role', read_only=True)
    user_name = serializers.SerializerMethodField()
    
    class Meta:
        model = ProjectAssignment
        fields = [
            'id', 'status', 'overview', 'assigned_at',
            'project_name', 'project_description', 'project_image',
            'assigned_by_name', 'assigned_by_role', 'user_name'
        ]
    
    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}" if obj.user.first_name else obj.user.username

    def validate_status(self, value):
        valid_statuses = ['pending', 'in_progress', 'success']
        if value not in valid_statuses:
            raise serializers.ValidationError(f"Status must be one of: {', '.join(valid_statuses)}")
        return value

class ProjectStatsSerializer(serializers.Serializer):
    total_projects = serializers.IntegerField()
    pending_projects = serializers.IntegerField()
    in_progress_projects = serializers.IntegerField()
    completed_projects = serializers.IntegerField()


class MailSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.username', read_only=True)
    sender_full_name = serializers.SerializerMethodField()
    recipient_name = serializers.CharField(source='recipient.username', read_only=True)
    recipient_full_name = serializers.SerializerMethodField()
    sender_role = serializers.CharField(source='sender.role', read_only=True)
    recipient_role = serializers.CharField(source='recipient.role', read_only=True)
    formatted_date = serializers.SerializerMethodField()

    class Meta:
        model = Mail
        fields = [
            'id', 'sender', 'recipient', 'subject', 'message',
            'sent_at', 'is_read', 'sender_name', 'recipient_name',
            'sender_full_name', 'recipient_full_name', 'sender_role', 
            'recipient_role', 'formatted_date'
        ]
        extra_kwargs = {
            'sender': {'read_only': True}
        }
    
    def get_sender_full_name(self, obj):
        return f"{obj.sender.first_name} {obj.sender.last_name}".strip() or obj.sender.username
    
    def get_recipient_full_name(self, obj):
        return f"{obj.recipient.first_name} {obj.recipient.last_name}".strip() or obj.recipient.username
    
    def get_formatted_date(self, obj):
        return obj.sent_at.strftime("%B %d, %Y at %I:%M %p")