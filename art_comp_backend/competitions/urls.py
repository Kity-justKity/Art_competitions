from django.urls import path, include
from . import views
from rest_framework import routers

from .views import CompetitionViewSet, ConditionViewSet, FollowingCompetitionViewSet, WorkViewSet, ViewedWorkViewSet, \
    CommentViewSet, LevOfCriticismListView, ClaimViewSet, VoterViewSet, CompetitionStageViewSet

router = routers.SimpleRouter()
router.register(r'competition', CompetitionViewSet)
router.register(r'condition', ConditionViewSet)
router.register(r'followingcompetition', FollowingCompetitionViewSet, basename='followingcompetition')
router.register(r'work', WorkViewSet)
router.register(r'viewedwork', ViewedWorkViewSet, basename='viewedwork')
router.register(r'comment', CommentViewSet)
router.register(r'claim', ClaimViewSet)
router.register(r'voter', VoterViewSet, basename='voter')
router.register(r'competition-stage', CompetitionStageViewSet, basename='competition-stage')

urlpatterns = [
    # path('competitions_list/', views.CompetitionAPIView.as_view(), name='list'),
    path('', include(router.urls)),
    path('levofcriticism/', LevOfCriticismListView.as_view()),
    path('competitions/<int:pk>/regenerate_token/', CompetitionViewSet.as_view({'post': 'regenerate_token'}), name='competition-regenerate-token'),
    # path('followingcompetition/check/', FollowingCompetitionViewSet.as_view({'get': 'check'})),
    # path('followingcompetition/remove/', FollowingCompetitionViewSet.as_view({'delete': 'destroy'})),
]
