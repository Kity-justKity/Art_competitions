from django.http import HttpResponseForbidden
from rest_framework.generics import get_object_or_404

from art_comp_backend.competitions.models import Competition


class CompetitionAccessMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        return self.get_response(request)

    def process_view(self, request, view_func, view_args, view_kwargs):
        if 'competition_id' in view_kwargs:
            competition = get_object_or_404(Competition, pk=view_kwargs['competition_id'])

            if not self.check_access(request, competition):
                return HttpResponseForbidden("Доступ запрещен")

    def check_access(self, request, competition):
        if request.user.is_superuser or request.user == competition.creator or \
                (request.user.is_authenticated and competition.participants.filter(id=request.user.id).exists()):
            return True

        if competition.allowed_viewer_type == 'ВП':
            return True
        elif competition.allowed_viewer_type == 'АП':
            return request.user.is_authenticated
        # elif competition.allowed_viewer_type == 'УК':
        #     return request.user.is_authenticated and competition.participants.filter(id=request.user.id).exists()
        elif competition.allowed_viewer_type == 'ДС':
            return request.GET.get('token') == competition.access_token

        return False