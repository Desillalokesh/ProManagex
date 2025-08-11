from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes, authentication_classes
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.authentication import TokenAuthentication
from django.contrib.auth import authenticate
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .serializers import *
from .models import *
import json
from django.db.models import Count, Q
from rest_framework.filters import SearchFilter, OrderingFilter

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    try:
        serializer = LoginSerializer(data=request.data)
        
        if serializer.is_valid():
            user = serializer.validated_data['user']
            token, created = Token.objects.get_or_create(user=user)
            
            user_serializer = UserSerializer(user)
            
            return Response({
                'token': token.key,
                'user': user_serializer.data,
                'message': 'Login successful'
            }, status=status.HTTP_200_OK)
        
        return Response({
            'error': 'Invalid credentials',
            'details': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
    
    except Exception as e:
        return Response({
            'error': 'Login failed',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def logout_view(request):
    try:
        if hasattr(request.user, 'auth_token'):
            request.user.auth_token.delete()
        return Response({
            'message': 'Logout successful'
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            'error': 'Logout failed',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def general_user_profile(request):
    try:
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    except Exception as e:
        return Response({
            'error': 'Failed to get user profile',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET', 'PUT', 'POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated, IsAdminUser])
def manage_users(request):
    try:
        if request.method == 'GET':
            users = CustomUser.objects.exclude(role='admin')
            serializer = UserSerializer(users, many=True)
            return Response(serializer.data)

        elif request.method == 'PUT':
            user_id = request.data.get('id')
            is_active = request.data.get('is_active')
            role = request.data.get('role')

            if not user_id:
                return Response({
                    'error': 'User ID is required'
                }, status=status.HTTP_400_BAD_REQUEST)

            try:
                user = CustomUser.objects.get(id=user_id)
                if is_active is not None:
                    user.is_active = is_active
                if role:
                    user.role = role
                user.save()

                serializer = UserSerializer(user)
                return Response({
                    'message': 'User updated successfully',
                    'user': serializer.data
                })
            except CustomUser.DoesNotExist:
                return Response({
                    'error': 'User not found'
                }, status=status.HTTP_404_NOT_FOUND)

        elif request.method == 'POST':
            serializer = UserSerializer(data=request.data)
            if serializer.is_valid():
                user = serializer.save()
                password = request.data.get('password')
                if password:
                    user.set_password(password)
                    user.save()
                return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        return Response({
            'error': 'Failed to manage users',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
@api_view(['GET', 'POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def project_list_create(request):
    try:
        if request.method == 'GET':
            projects = Project.objects.all().order_by('-created_at')
            serializer = ProjectSerializer(projects, many=True)
            return Response(serializer.data)

        elif request.method == 'POST':
            serializer = ProjectSerializer(data=request.data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response({
                'error': 'Validation failed',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        return Response({
            'error': 'Failed to process projects',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET', 'PUT', 'DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def project_update_delete(request, pk):
    try:
        try:
            project = Project.objects.get(pk=pk)
        except Project.DoesNotExist:
            return Response({
                'error': 'Project not found'
            }, status=status.HTTP_404_NOT_FOUND)

        if request.method == 'GET':
            serializer = ProjectSerializer(project)
            return Response(serializer.data)

        elif request.method == 'PUT':
            serializer = ProjectSerializer(project, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response({
                'error': 'Validation failed',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        elif request.method == 'DELETE':
            project.delete()
            return Response({
                'message': 'Project deleted successfully'
            }, status=status.HTTP_204_NO_CONTENT)
            
    except Exception as e:
        return Response({
            'error': 'Failed to process project',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PUT'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def update_profile(request):
    user = request.user
    serializer = ProfileSerializer(user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAdminUser])
def assigned_projects(request):
    assignments = ProjectAssignment.objects.select_related('project', 'user').all()
    data = [
        {
            'id': assignment.id,
            'project_name': assignment.project.name,
            'project_image': assignment.project.image.url if assignment.project.image else None,
            'assigned_to': f"{assignment.user.first_name} ({assignment.user.role})"
        }
        for assignment in assignments
    ]
    return Response(data)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAdminUser])
def assign_project(request):
    try:
        user_id = request.data.get('user')
        project_id = request.data.get('project')

        if not user_id or not project_id:
            return Response({'error': 'User and project are required.'}, status=400)

        user = CustomUser.objects.get(id=user_id)
        project = Project.objects.get(id=project_id)

        # Prevent duplicate assignment
        if not ProjectAssignment.objects.filter(user=user, project=project).exists():
            ProjectAssignment.objects.create(user=user, project=project, assigned_by=request.user)
            user.assigned_projects.add(project)

        return Response({'message': 'Project assigned successfully'})
    except Exception as e:
        return Response({'error': str(e)}, status=500)



@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def my_assigned_projects(request):
    assignments = ProjectAssignment.objects.filter(user=request.user).select_related('project', 'assigned_by')
    serializer = ProjectAssignmentSerializer(assignments, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def teamleader_user_list(request):
    if request.user.role != 'teamleader':
        return Response({'error': 'Only team leaders can access this'}, status=403)

    users = CustomUser.objects.filter(role='user', is_active=True)
    serializer = UserSerializer(users, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def teamleader_assigned_projects(request):
    if request.user.role != 'teamleader':
        return Response({'error': 'Only team leaders can access this'}, status=403)

    assignments = ProjectAssignment.objects.filter(user=request.user).select_related('project', 'user')
    data = [
        {
            'id': assign.project.id,
            'project_name': assign.project.name,
            'project_image': assign.project.image.url if assign.project.image else None,
            'assigned_by_name': assign.user.username,
        }
        for assign in assignments
    ]
    return Response(data)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def teamleader_assign_to_user(request):
    if request.user.role != 'teamleader':
        return Response({'error': 'Only team leaders can assign'}, status=403)

    user_id = request.data.get('user')
    project_id = request.data.get('project')

    try:
        user = CustomUser.objects.get(id=user_id)
        project = Project.objects.get(id=project_id)

        # Prevent duplicate
        if not ProjectAssignment.objects.filter(user=user, project=project).exists():
            ProjectAssignment.objects.create(user=user, project=project, assigned_by=request.user)
            user.assigned_projects.add(project)

        return Response({'message': 'Project assigned successfully'})
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['GET', 'PUT'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def teamleader_profile(request):
    if request.user.role != 'teamleader':
        return Response({'detail': 'Unauthorized'}, status=403)

    if request.method == 'GET':
        serializer = ProfileSerializer(request.user, context={'request': request})
        return Response(serializer.data)

    elif request.method == 'PUT':
        serializer = ProfileSerializer(request.user, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)



@api_view(['GET', 'PUT'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def user_profile(request):
    if request.user.role != 'user':
        return Response({'detail': 'Unauthorized'}, status=403)

    if request.method == 'GET':
        serializer = ProfileSerializer(request.user, context={'request': request})
        return Response(serializer.data)

    elif request.method == 'PUT':
        serializer = ProfileSerializer(request.user, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)


@api_view(['PUT'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def teamleader_profile_update(request):
    if request.user.role != 'teamleader':
        return Response({'detail': 'Unauthorized'}, status=403)

    serializer = ProfileSerializer(request.user, data=request.data, partial=True, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)

@api_view(['PUT'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def user_profile_update(request):
    if request.user.role != 'user':
        return Response({'detail': 'Unauthorized'}, status=403)

    serializer = ProfileSerializer(request.user, data=request.data, partial=True, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def project_dashboard_stats(request):
    """Get project statistics for dashboard cards"""
    try:
        user_assignments = ProjectAssignment.objects.filter(user=request.user)
        
        stats = {
            'total_projects': user_assignments.count(),
            'pending_projects': user_assignments.filter(status='pending').count(),
            'in_progress_projects': user_assignments.filter(status='in_progress').count(),
            'completed_projects': user_assignments.filter(status='success').count(),
        }
        
        return Response(stats, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            'error': 'Failed to fetch project statistics',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def user_project_assignments(request):
    """Get detailed list of user's project assignments"""
    try:
        assignments = ProjectAssignment.objects.filter(user=request.user).select_related(
            'project', 'assigned_by'
        ).order_by('-assigned_at')
        
        # Manual serialization to ensure all fields are included
        data = []
        for assignment in assignments:
            assignment_data = {
                'id': assignment.id,
                'project_id': assignment.project.id,
                'project_name': assignment.project.name,
                'project_description': assignment.project.description,
                'project_image': assignment.project.image.url if assignment.project.image else None,
                'status': assignment.status,
                'overview': assignment.overview or '',
                'assigned_by_name': assignment.assigned_by.username if assignment.assigned_by else 'Unknown',
                'assigned_at': assignment.assigned_at.isoformat() if assignment.assigned_at else None,
            }
            data.append(assignment_data)
        
        return Response(data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            'error': 'Failed to fetch project assignments',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET', 'PUT'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def project_assignment_detail(request, assignment_id):
    """Get or update specific project assignment details"""
    try:
        assignment = ProjectAssignment.objects.select_related(
            'project', 'assigned_by', 'user'
        ).get(id=assignment_id, user=request.user)
        if request.user != assignment.user and request.user.role not in ['admin', 'teamleader']:
            return Response({'error': 'Unauthorized'}, status=403)
        if request.method == 'GET':
            data = {
                'id': assignment.id,
                'project_id': assignment.project.id,
                'project_name': assignment.project.name,
                'project_description': assignment.project.description,
                'project_image': assignment.project.image.url if assignment.project.image else None,
                'status': assignment.status,
                'overview': assignment.overview or '',
                'assigned_by_name': assignment.assigned_by.username if assignment.assigned_by else 'Unknown',
                'assigned_at': assignment.assigned_at.isoformat() if assignment.assigned_at else None,
            }
            return Response(data, status=status.HTTP_200_OK)
        
        elif request.method == 'PUT':
            # Update only allowed fields
            if 'status' in request.data:
                assignment.status = request.data['status']
            if 'overview' in request.data:
                assignment.overview = request.data['overview']
            
            assignment.save()
            
            # Return updated data
            data = {
                'id': assignment.id,
                'project_id': assignment.project.id,
                'project_name': assignment.project.name,
                'project_description': assignment.project.description,
                'project_image': assignment.project.image.url if assignment.project.image else None,
                'status': assignment.status,
                'overview': assignment.overview or '',
                'assigned_by_name': assignment.assigned_by.username if assignment.assigned_by else 'Unknown',
                'assigned_at': assignment.assigned_at.isoformat() if assignment.assigned_at else None,
            }
            
            return Response({
                'message': 'Project assignment updated successfully',
                'data': data
            }, status=status.HTTP_200_OK)
            
    except ProjectAssignment.DoesNotExist:
        return Response({
            'error': 'Project assignment not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({
            'error': 'Failed to process project assignment',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def all_project_assignments(request):
    """Get all project assignments (Admin/Team Leader view)"""
    try:
        if request.user.role not in ['admin', 'teamleader']:
            return Response({
                'error': 'Insufficient permissions'
            }, status=status.HTTP_403_FORBIDDEN)
        
        # Filter based on role
        if request.user.role == 'admin':
            assignments = ProjectAssignment.objects.all()
        else:  # teamleader
            assignments = ProjectAssignment.objects.filter(assigned_by=request.user)
        
        # Apply filters from query parameters
        status_filter = request.GET.get('status')
        if status_filter:
            assignments = assignments.filter(status=status_filter)
        
        assignments = assignments.select_related(
            'project', 'assigned_by', 'user'
        ).order_by('-assigned_at')
        
        # Custom serialization for admin/team leader view
        data = []
        for assignment in assignments:
            data.append({
                'id': assignment.id,
                'project_name': assignment.project.name,
                'project_description': assignment.project.description,
                'project_image': assignment.project.image.url if assignment.project.image else None,
                'assigned_to': f"{assignment.user.first_name} {assignment.user.last_name}",
                'assigned_to_username': assignment.user.username,
                'assigned_by': assignment.assigned_by.username if assignment.assigned_by else 'Unknown',
                'status': assignment.status,
                'overview': assignment.overview,
                'assigned_at': assignment.assigned_at,
            })
        
        return Response(data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            'error': 'Failed to fetch project assignments',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# ✅ Send mail to one or more recipients
@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def send_mail(request):
    recipients = request.data.get('recipients', [])
    subject = request.data.get('subject', '').strip()
    message = request.data.get('message', '').strip()
    sender = request.user
    
    # Validation
    if not recipients or not subject or not message:
        return Response({'error': 'Recipients, subject, and message are required.'}, status=400)
    
    if not isinstance(recipients, list):
        return Response({'error': 'Recipients must be a list.'}, status=400)

    try:
        created_mails = []
        invalid_recipients = []
        
        for recipient_id in recipients:
            try:
                recipient = CustomUser.objects.get(id=recipient_id, is_active=True)
                # Prevent sending to self
                if recipient != sender:
                    mail = Mail.objects.create(
                        sender=sender,
                        recipient=recipient,
                        subject=subject,
                        message=message
                    )
                    created_mails.append(mail)
            except CustomUser.DoesNotExist:
                invalid_recipients.append(recipient_id)
        
        if not created_mails and invalid_recipients:
            return Response({'error': 'No valid recipients found.'}, status=400)
        
        response_data = {
            'message': f'Mail sent successfully to {len(created_mails)} recipient(s).',
            'sent_count': len(created_mails)
        }
        
        if invalid_recipients:
            response_data['warning'] = f'Invalid recipient IDs: {invalid_recipients}'
        
        return Response(response_data, status=201)
        
    except Exception as e:
        return Response({'error': f'Server error: {str(e)}'}, status=500)

# ✅ Inbox view - get received mails
@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def inbox(request):
    try:
        mails = Mail.objects.filter(recipient=request.user).order_by('-sent_at')
        serializer = MailSerializer(mails, many=True)
        return Response(serializer.data, status=200)
    except Exception as e:
        return Response({'error': str(e)}, status=500)

# ✅ Mark mail as read
@api_view(['PATCH'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def mark_as_read(request, pk):
    try:
        mail = Mail.objects.get(id=pk, recipient=request.user)
        mail.is_read = True
        mail.save()
        return Response({'message': 'Mail marked as read.'}, status=200)
    except Mail.DoesNotExist:
        return Response({'error': 'Mail not found.'}, status=404)
    except Exception as e:
        return Response({'error': str(e)}, status=500)

# ✅ Sent mails view
@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def sent_mails(request):
    try:
        mails = Mail.objects.filter(sender=request.user).order_by('-sent_at')
        serializer = MailSerializer(mails, many=True)
        return Response(serializer.data, status=200)
    except Exception as e:
        return Response({'error': str(e)}, status=500)

# ✅ Delete mail (if user is sender or recipient)
@api_view(['DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def delete_mail(request, pk):
    try:
        mail = Mail.objects.get(id=pk)
        if mail.sender != request.user and mail.recipient != request.user:
            return Response({'error': 'Unauthorized to delete this mail.'}, status=403)
        mail.delete()
        return Response({'message': 'Mail deleted successfully.'}, status=200)
    except Mail.DoesNotExist:
        return Response({'error': 'Mail not found.'}, status=404)
    except Exception as e:
        return Response({'error': str(e)}, status=500)

# ✅ Get users with optional role filter
@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def user_list(request):
    try:
        role = request.query_params.get('role')
        users = CustomUser.objects.exclude(id=request.user.id).filter(is_active=True)
        
        if role and role in ['admin', 'user', 'teamleader']:
            users = users.filter(role=role)
        
        # Add search functionality
        search = request.query_params.get('search')
        if search:
            users = users.filter(
                Q(username__icontains=search) | 
                Q(first_name__icontains=search) | 
                Q(last_name__icontains=search)
            )
        
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data, status=200)
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

# ✅ Get mail statistics
@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def mail_stats(request):
    try:
        user = request.user
        inbox_count = Mail.objects.filter(recipient=user).count()
        unread_count = Mail.objects.filter(recipient=user, is_read=False).count()
        sent_count = Mail.objects.filter(sender=user).count()
        
        return Response({
            'inbox_count': inbox_count,
            'unread_count': unread_count,
            'sent_count': sent_count
        }, status=200)
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)


# Add these views to your views.py file

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def user_detail_with_projects(request, user_id):
    """Get user details with their project statistics"""
    try:
        # Check if user has permission to view this data
        if request.user.role not in ['admin', 'teamleader']:
            return Response({
                'error': 'Insufficient permissions'
            }, status=status.HTTP_403_FORBIDDEN)
        
        try:
            user = CustomUser.objects.get(id=user_id, is_active=True)
        except CustomUser.DoesNotExist:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Get user's project assignments
        assignments = ProjectAssignment.objects.filter(user=user).select_related(
            'project', 'assigned_by'
        ).order_by('-assigned_at')
        
        # Calculate project statistics
        total_projects = assignments.count()
        pending_projects = assignments.filter(status='pending').count()
        in_progress_projects = assignments.filter(status='in_progress').count()
        completed_projects = assignments.filter(status='success').count()
        
        # Serialize user data
        user_serializer = UserSerializer(user)
        
        # Serialize project assignments
        assignments_data = []
        for assignment in assignments:
            assignments_data.append({
                'id': assignment.id,
                'project_name': assignment.project.name,
                'project_description': assignment.project.description,
                'project_image': assignment.project.image.url if assignment.project.image else None,
                'status': assignment.status,
                'overview': assignment.overview,
                'assigned_by': assignment.assigned_by.username if assignment.assigned_by else 'Unknown',
                'assigned_at': assignment.assigned_at,
            })
        
        return Response({
            'user': user_serializer.data,
            'projects': assignments_data,
            'project_stats': {
                'total_projects': total_projects,
                'pending_projects': pending_projects,
                'in_progress_projects': in_progress_projects,
                'completed_projects': completed_projects,
            }
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch user details',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def users_with_search(request):
    """Get users list with search and filter capabilities"""
    try:
        # Base queryset - exclude current user
        users = CustomUser.objects.exclude(id=request.user.id).filter(is_active=True)
        
        # Apply role filter
        role = request.query_params.get('role')
        if role and role != 'all' and role in ['admin', 'user', 'teamleader']:
            users = users.filter(role=role)
        
        # Apply search filter
        search = request.query_params.get('search')
        if search:
            users = users.filter(
                Q(username__icontains=search) | 
                Q(first_name__icontains=search) | 
                Q(last_name__icontains=search) |
                Q(email__icontains=search)
            )
        
        # Order by date joined (newest first)
        users = users.order_by('-date_joined')
        
        # Add project count for each user
        users_data = []
        for user in users:
            user_serializer = UserSerializer(user)
            user_data = user_serializer.data
            
            # Add project count
            project_count = ProjectAssignment.objects.filter(user=user).count()
            user_data['project_count'] = project_count
            
            users_data.append(user_data)
        
        return Response(users_data, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch users',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def user_project_assignments_by_user(request):
    """Get project assignments for a specific user (for modal view)"""
    try:
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({
                'error': 'User ID is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Check permissions
        if request.user.role not in ['admin', 'teamleader']:
            # Regular users can only view their own assignments
            if str(request.user.id) != user_id:
                return Response({
                    'error': 'Insufficient permissions'
                }, status=status.HTTP_403_FORBIDDEN)
        
        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Get user's project assignments
        assignments = ProjectAssignment.objects.filter(user=user).select_related(
            'project', 'assigned_by'
        ).order_by('-assigned_at')
        
        # Manual serialization to ensure all fields are included
        data = []
        for assignment in assignments:
            assignment_data = {
                'id': assignment.id,
                'project_id': assignment.project.id,
                'project_name': assignment.project.name,
                'project_description': assignment.project.description,
                'project_image': assignment.project.image.url if assignment.project.image else None,
                'status': assignment.status,
                'overview': assignment.overview or '',
                'assigned_by': assignment.assigned_by.username if assignment.assigned_by else 'Unknown',
                'assigned_at': assignment.assigned_at.isoformat() if assignment.assigned_at else None,
            }
            data.append(assignment_data)
        
        return Response(data, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response({
            'error': 'Failed to fetch user project assignments',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def project_stats_all_users(request):
    if request.user.role not in ['admin', 'teamleader']:
        return Response({'error': 'Unauthorized'}, status=403)

    assignments = ProjectAssignment.objects.all()

    return Response({
        'total_projects': assignments.count(),
        'pending_projects': assignments.filter(status='pending').count(),
        'in_progress_projects': assignments.filter(status='in_progress').count(),
        'completed_projects': assignments.filter(status='success').count(),
    }, status=200)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def user_project_assignments_table_view(request):
    """
    Return all project assignments for the currently logged-in user.
    Used for frontend table + view modal display.
    """
    try:
        user = request.user

        assignments = ProjectAssignment.objects.filter(user=user).select_related(
            'project', 'assigned_by'
        ).order_by('-assigned_at')

        data = []
        for assignment in assignments:
            data.append({
                'id': assignment.id,
                'project_id': assignment.project.id,
                'project_name': assignment.project.name,
                'project_description': assignment.project.description,
                'overview': assignment.overview or '',
                'status': assignment.status,
                'project_image': assignment.project.image.url if assignment.project.image else None,
                'assigned_by': assignment.assigned_by.username if assignment.assigned_by else 'Unknown',
                'assigned_at': assignment.assigned_at.isoformat() if assignment.assigned_at else None,
            })

        return Response(data, status=200)

    except Exception as e:
        return Response({
            'error': 'Failed to fetch project assignments',
            'message': str(e)
        }, status=500)
