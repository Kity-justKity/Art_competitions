from rest_framework import permissions


class HasViewAccess(permissions.BasePermission):
    def has_permission(self, request, view):
        competition = view.get_object()

        if competition.allowed_viewer_type == 'ВП':
            return True
        elif competition.allowed_viewer_type == 'АП':
            return request.user.is_authenticated
        elif competition.allowed_viewer_type == 'УК':
            return request.user.is_authenticated and competition.participants.filter(user=request.user).exists()
        elif competition.allowed_viewer_type == 'ДС':
            token = request.query_params.get('view_token') or request.data.get('view_token')
            return token == competition.view_token
        return False


class HasParticipateAccess(permissions.BasePermission):
    def has_permission(self, request, view):
        competition = view.get_object()

        if competition.allowed_participant_type == 'АП':
            return request.user.is_authenticated
        elif competition.allowed_participant_type == 'ДС':
            token = request.query_params.get('participate_token') or request.data.get('participate_token')
            return token == competition.participate_token
        return False


class HasVoteAccess(permissions.BasePermission):
    def has_permission(self, request, view):
        competition = view.get_object()

        if competition.allowed_voter_type == 'ВП':
            return True
        elif competition.allowed_voter_type == 'АП':
            return request.user.is_authenticated
        elif competition.allowed_voter_type == 'УК':
            return request.user.is_authenticated and competition.participants.filter(user=request.user).exists()
        elif competition.allowed_voter_type == 'ДС':
            token = request.query_params.get('vote_token') or request.data.get('vote_token')
            return token == competition.vote_token
        return False


class IsCompetitionCreator(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.creator == request.user