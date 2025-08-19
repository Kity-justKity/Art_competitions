from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Competition, ConditionType, Condition, CompetitionStage, CompetitionStageCondition, \
    FollowingCompetition, EvaluationCriterion,\
    Participant, LevOfCriticism, Work, Image, ViewedWork, Comment, Voter, Claim, Evaluation, BlockedUser
from django.contrib.auth.models import User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'avatar']
        read_only_fields = ['id']


class ConditionTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConditionType
        fields = '__all__'


class ConditionSerializer(serializers.ModelSerializer):
    condition_type = ConditionTypeSerializer()
    # condition_type = serializers.StringRelatedField()

    class Meta:
        model = Condition
        fields = '__all__'


class EvaluationCriterionSerializer(serializers.ModelSerializer):
    class Meta:
        model = EvaluationCriterion
        # fields = ['name', 'description', 'max_evaluation', 'threshold']
        fields = '__all__'
        extra_kwargs = {
            'competition_stage': {'read_only': True},
        }


class CompetitionStageSerializer(serializers.ModelSerializer):
    conditions = serializers.SerializerMethodField()
    # conditions = ConditionSerializer(many=True, read_only=True, source='conditions_set')
    condition_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )
    criteria = EvaluationCriterionSerializer(many=True, required=False)
    # creator_id = serializers.IntegerField(source='competition.creator.id', read_only=True)

    def get_conditions(self, obj):
        stage_conditions = CompetitionStageCondition.objects.filter(competition_stage=obj)
        conditions = [sc.condition for sc in stage_conditions]
        return ConditionSerializer(conditions, many=True).data

    class Meta:
        model = CompetitionStage
        fields = '__all__'
        extra_kwargs = {
            'competition': {'read_only': True},
            # 'conditions': {'read_only': True},
        }


class CompetitionSerializer(serializers.ModelSerializer):
    creator = serializers.StringRelatedField(required=False)
    creator_id = serializers.IntegerField(source='creator.id', read_only=True)
    stages = CompetitionStageSerializer(many=True, required=False)
    # share_link = serializers.SerializerMethodField()
    #
    # def get_share_link(self, obj):
    #     return self.context['request'].build_absolute_uri(
    #         f'/competition/{obj.id}?token={obj.access_token}'
    #     )

    class Meta:
        model = Competition
        fields = '__all__'
        extra_kwargs = {
            # 'user': {'required': False}
            'view_token': {'read_only': True},
            'participate_token': {'read_only': True},
            'vote_token': {'read_only': True},
        }


    # def create(self, validated_data):
    #     stages_data = validated_data.pop('stages')
    #     competition = Competition.objects.create(**validated_data)
    #
    #     for stage_data in stages_data:
    #         condition_ids = stage_data.pop('condition_ids', [])
    #         stage = CompetitionStage.objects.create(competition=competition, **stage_data)
    #
    #         for condition_id in condition_ids:
    #             condition = Condition.objects.get(id=condition_id)
    #             CompetitionStageCondition.objects.create(stage=stage, condition=condition)
    #
    #     return competition

    def create(self, validated_data):
        # print('----------внутри create---------')
        # print(validated_data)

        stages_data = validated_data.pop('stages', [])
        # print('stages_data------', stages_data)
        if len(stages_data) > 1:
            validated_data['many_stages'] = True
        competition = Competition.objects.create(**validated_data)

        for stage_data in stages_data:
            # print('stage_data------', stage_data)
            conditions_data = stage_data.pop('condition_ids', [])
            criteria_data = stage_data.pop('criteria', [])
            # print('conditions_data------', conditions_data)
            stage = CompetitionStage.objects.create(competition=competition, **stage_data)

            for condition_id in conditions_data:
                # print('condition_id------', condition_id)
                condition = Condition.objects.get(id=condition_id)
                CompetitionStageCondition.objects.create(competition_stage=stage, condition=condition)

            if competition.voting_system == 'ЗП':
                EvaluationCriterion.objects.create(competition_stage=stage, name='ЗП', description='-', max_evaluation=1)
            else:
                for criterion_data in criteria_data:
                    EvaluationCriterion.objects.create(competition_stage=stage, **criterion_data)

        return competition

    def update(self, instance, validated_data):
        stages_data = validated_data.pop('stages', None)

        instance = super().update(instance, validated_data)

        if stages_data is not None:
            self._update_stages(instance, stages_data)

        return instance

    def _update_stages(self, competition, stages_data):
        existing_stages = {stage.id: stage for stage in competition.stages.all()}

        for stage_data in stages_data:
            stage_id = stage_data.get('id')

            if stage_id and stage_id in existing_stages:
                stage = existing_stages[stage_id]
                self._update_single_stage(stage, stage_data)
                del existing_stages[stage_id]
            else:
                self._create_stage(competition, stage_data)

        for stage_id in existing_stages:
            existing_stages[stage_id].delete()

    def _update_single_stage(self, stage, stage_data):
        condition_ids = stage_data.pop('condition_ids', None)
        criteria_data = stage_data.pop('criteria', None)

        for attr, value in stage_data.items():
            setattr(stage, attr, value)
        stage.save()

        if condition_ids is not None:
            self._update_stage_conditions(stage, condition_ids)

        if criteria_data is not None:
            self._update_stage_criteria(stage, criteria_data)

    def _update_stage_conditions(self, stage, condition_ids):
        current_conditions = set(stage.conditions.values_list('id', flat=True))
        new_conditions = set(condition_ids)

        to_remove = current_conditions - new_conditions
        if to_remove:
            CompetitionStageCondition.objects.filter(
                competition_stage=stage,
                condition_id__in=to_remove
            ).delete()

        to_add = new_conditions - current_conditions
        for condition_id in to_add:
            CompetitionStageCondition.objects.get_or_create(
                competition_stage=stage,
                condition_id=condition_id
            )

    def _update_stage_criteria(self, stage, criteria_data):
        current_criteria = {c.id: c for c in stage.criteria.all()}

        for criterion_data in criteria_data:
            if 'id' in criterion_data and criterion_data['id'] in current_criteria:
                criterion = current_criteria[criterion_data['id']]
                for attr, value in criterion_data.items():
                    setattr(criterion, attr, value)
                criterion.save()
            else:
                EvaluationCriterion.objects.create(competition_stage=stage, **criterion_data)

        new_criterion_ids = {c.get('id') for c in criteria_data if c.get('id')}
        to_remove = set(current_criteria.keys()) - new_criterion_ids
        if to_remove:
            EvaluationCriterion.objects.filter(id__in=to_remove).delete()

    def _create_stage(self, competition, stage_data):
        condition_ids = stage_data.pop('condition_ids', [])
        criteria_data = stage_data.pop('criteria', [])

        stage = CompetitionStage.objects.create(competition=competition, **stage_data)

        for condition_id in condition_ids:
            CompetitionStageCondition.objects.create(
                competition_stage=stage,
                condition_id=condition_id
            )

        for criterion_data in criteria_data:
            EvaluationCriterion.objects.create(
                competition_stage=stage,
                **criterion_data
            )


class FollowingCompetitionSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField()
    # required=False)

    # class Meta:
    #     model = FollowingCompetition
    #     fields = '__all__'

    # user = serializers.PrimaryKeyRelatedField(
    #     queryset=get_user_model().objects.all(),
    #     default=serializers.CurrentUserDefault()
    # )

    class Meta:
        model = FollowingCompetition
        fields = '__all__'
        extra_kwargs = {
            'user': {'required': False}
        }



#------------------------------------------------------------------------------------

# Participant, LevOfCriticism, Work, Image, ViewedWork


class ParticipantSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    user_avatar = serializers.ImageField(source='user.avatar', read_only=True)

    class Meta:
        model = Participant
        fields = '__all__'
        extra_kwargs = {
            'user': {'required': False},
            'competition': {'read_only': True}
        }


class LevOfCriticismSerializer(serializers.ModelSerializer):
    class Meta:
        model = LevOfCriticism
        fields = '__all__'


class ImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Image
        fields = ['id', 'file']
        extra_kwargs = {
            'file': {'use_url': True}
            # 'work': {'read_only': True}
        }


class WorkSerializer(serializers.ModelSerializer):
    participant = ParticipantSerializer(read_only=True)
    lev_of_criticism = LevOfCriticismSerializer(read_only=True)
    images = ImageSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    evaluations = serializers.SerializerMethodField()

    lev_of_criticism_id = serializers.PrimaryKeyRelatedField(
        queryset=LevOfCriticism.objects.all(),
        source='lev_of_criticism',
        write_only=True,
        required=False
    )

    class Meta:
        model = Work
        fields = '__all__'
        extra_kwargs = {
            # 'competition_stage': {'write_only': True},
            'lev_of_criticism': {'write_only': True},
            'status': {'read_only': True}
        }
        depth = 1

    def get_evaluations(self, obj):
        evaluations = Evaluation.objects.filter(
            work=obj,
        ).select_related('evaluation_criterion')

        return EvaluationSerializer(evaluations, many=True).data
    #
    # def validate(self, data):
    #
    #     if not self.context['request'].FILES.getlist('images[]'):
    #         raise serializers.ValidationError("At least one image is required")
    #     return data

    # def create(self, validated_data):
    #     print('----------внутри create / serializer---------')
    #     print(validated_data)
    #     # lev_of_criticism_id = self.request.data.get('lev_of_criticism')
    #     # lev_of_criticism = LevOfCriticism.objects.get(id=lev_of_criticism_id)
    #     # # , lev_of_criticism = lev_of_criticism
    #     # validated_data['lev_of_criticism'] = lev_of_criticism
    #     # print(validated_data)
    #
    #     work = Work.objects.create(**validated_data)
    #     return work


class ViewedWorkSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField()
    # required=False)

    # class Meta:
    #     model = FollowingCompetition
    #     fields = '__all__'

    # user = serializers.PrimaryKeyRelatedField(
    #     queryset=get_user_model().objects.all(),
    #     default=serializers.CurrentUserDefault()
    # )

    class Meta:
        model = ViewedWork
        fields = '__all__'
        extra_kwargs = {
            'user': {'required': False},
            'is_following': {'required': False}
        }


class CommentSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    user_avatar = serializers.ImageField(source='user.avatar', read_only=True)

    class Meta:
        model = Comment
        fields = '__all__'
        extra_kwargs = {
            'user': {'required': False},
            'work': {'read_only': True}
        }

class VoterSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    user_avatar = serializers.ImageField(source='user.avatar', read_only=True)

    class Meta:
        model = Voter
        fields = '__all__'
        extra_kwargs = {
            'user': {'required': False},
            'competition_stage': {'read_only': True}
        }


class ClaimSerializer(serializers.ModelSerializer):
    condition_name = serializers.CharField(source='condition.name', read_only=True)
    class Meta:
        model = Claim
        fields = '__all__'
        extra_kwargs = {
            'user': {'required': False},
            # 'work': {'read_only': True}
        }

class EvaluationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Evaluation
        fields = '__all__'
        extra_kwargs = {
            'voter': {'read_only': True}
        }


class BlockedUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlockedUser
        fields = '__all__'
