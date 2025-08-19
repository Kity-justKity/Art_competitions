from django.contrib import admin
from .models import Competition, ConditionType, Condition, CompetitionStage, CompetitionStageCondition, \
    FollowingCompetition, EvaluationCriterion, Participant, LevOfCriticism, Work, Image, ViewedWork, Comment, Claim, \
    Evaluation, Voter


admin.site.register(Competition)
admin.site.register(ConditionType)
admin.site.register(Condition)
admin.site.register(CompetitionStage)
admin.site.register(CompetitionStageCondition)
admin.site.register(FollowingCompetition)
admin.site.register(EvaluationCriterion)
admin.site.register(Participant)
admin.site.register(LevOfCriticism)
admin.site.register(Work)
admin.site.register(Image)
admin.site.register(ViewedWork)
admin.site.register(Comment)
admin.site.register(Claim)
admin.site.register(Evaluation)
admin.site.register(Voter)
