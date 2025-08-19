import secrets

from django.db import transaction
from django.db.models.functions import Coalesce
from django.shortcuts import render, get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.generics import ListAPIView
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import viewsets, status

from .models import Competition, Condition, CompetitionStage, \
    FollowingCompetition, Work, ViewedWork, Comment, LevOfCriticism, Image, Participant, Voter, Claim, \
    EvaluationCriterion, Evaluation
from .permissions import IsCompetitionCreator
from .serializers import CompetitionSerializer, ConditionSerializer, FollowingCompetitionSerializer, WorkSerializer, \
    ViewedWorkSerializer, CommentSerializer, LevOfCriticismSerializer, VoterSerializer, ClaimSerializer, \
    CompetitionStageSerializer, EvaluationSerializer

from django.db.models import Q, Sum
from django.utils import timezone

from rest_framework.permissions import IsAuthenticated

import json


class CompetitionViewSet(viewsets.ModelViewSet):
    # permission_classes = [IsAuthenticatedOrReadOnly]
    queryset = Competition.objects.all()
    serializer_class = CompetitionSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        queryset = queryset.exclude(allowed_viewer_type='ДС')

        q_params = self.request.query_params
        # filters = params.get('filters')
        # print("параметры: ", q_params)


        params = {}
        for key in q_params.keys():
            if '[]' in key:
                params[key.replace('[]', '')] = q_params.getlist(key)
            elif '[' in key and ']' in key:
                prefix, field = key.split('[', 1)
                field = field.rstrip(']')
                if prefix not in params:
                    params[prefix] = {}
                params[prefix][field] = q_params.get(key)
            else:
                params[key] = q_params.get(key)

        # print("параметры в виде словаря: ", params)


        filter_mapping = {
            'start_of_submission_applications': 'stages__start_of_submission_applications__gte',
            'end_of_submission_applications': 'stages__end_of_submission_applications__lte',
            'start_of_voting': 'stages__start_of_voting__gte',
            'end_of_voting': 'stages__end_of_voting__lte',

        }

        if 'filters' in params.keys():
            today = timezone.now().date()
            q_objects = Q()

            for key, value in params['filters'].items():
                if value:
                    key_filter = filter_mapping.get(key, key)
                    if value == 'on':
                        value = True

                    if key == 'current_stage':
                        if value == 'С':
                            q_objects &= Q(stages__start_of_submission_applications__gt=today)
                        elif value == 'П':
                            q_objects &= Q(stages__start_of_submission_applications__lte=today,
                                           stages__end_of_submission_applications__gte=today)
                        elif value == 'Г':
                            q_objects &= Q(stages__start_of_voting__lte=today,
                                           stages__end_of_voting__gte=today)
                        elif value == 'З':
                            q_objects &= Q(stages__end_of_voting__lt=today)
                    else:
                        q_objects &= Q(**{key_filter: value})
            # print(q_objects)
            if q_objects:
                queryset = queryset.filter(q_objects)

        if 'conditions' in params.keys():
            queryset = queryset.filter(stages__competitionstagecondition__condition__in=params['conditions'])

        if 'search' in params.keys():
            search_cond = Q()
            for term in params['search']:
                search_cond |= Q(name__icontains=term) | Q(description__icontains=term)
            queryset = queryset.filter(search_cond).distinct()


        return queryset.distinct()


    def create(self, request, *args, **kwargs):
        # print('----------request.data---------', request.data)
        serializer = self.get_serializer(data=request.data)

        if not serializer.is_valid():
            # print('-----not is valid')
            print(serializer.errors)
        else:
            serializer.save(creator=self.request.user)
            # print('-----is valid')

        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        today = timezone.now().date()
        has_started_stages = instance.stages.filter(
            start_of_submission_applications__lte=today
        ).exists()

        if has_started_stages:
            restricted_fields = [
                'name', 'description', 'allowed_viewer_type', 'allowed_voter_type',
                'allowed_participant_type', 'prohibit_multiple_participation',
                'voting_system', 'winner_determination_system'
            ]
            changed_restricted = [
                field for field in restricted_fields
                if field in request.data
            ]

            if changed_restricted:
                return Response(
                    {"error": f"Нельзя изменять эти поля после начала этапов: {', '.join(changed_restricted)}"},
                    status=status.HTTP_400_BAD_REQUEST
                )

        serializer.save()
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def bookmark(self, request):
        user = request.user

        if not user:
            return Response(
                {"error": "user is unauthorized"},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            # print('---------------user----', user)
            instances = FollowingCompetition.objects.filter(user_id=user.id)
            # print('instances', instances)
            competition_ids = instances.values_list('competition_id', flat=True)

            competitions = Competition.objects.filter(id__in=competition_ids)
            serializer = self.get_serializer(competitions, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def created(self, request):
        user = request.user

        if not user:
            return Response(
                {"error": "user is unauthorized"},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            competitions = Competition.objects.filter(creator_id=user.id)
            serializer = self.get_serializer(competitions, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def participating(self, request):
        user = request.user

        if not user:
            return Response(
                {"error": "user is unauthorized"},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            # print('---------------user----', user)
            instances = Participant.objects.filter(user_id=user.id)
            # print('instances', instances)
            competition_ids = instances.values_list('competition_id', flat=True)

            competitions = Competition.objects.filter(id__in=competition_ids)
            serializer = self.get_serializer(competitions, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    # def perform_create(self, serializer):
    #     print('---------perform_create----------')
    #     serializer.save(creator=self.request.user)

    @action(detail=False, methods=['post'])
    def check_token(self, request):
        # token_type = request.query_params.get('type')
        # token = request.query_params.get('type')
        token_type = request.data.get('type')
        token = request.data.get('token')
        competition_id = request.data.get('comp')
        # if not token:
        #     return Response(
        #         {"error": "user is unauthorized"},
        #         status=status.HTTP_401_UNAUTHORIZED
        #     )

        try:
            # print('---------------user----', user)
            # instances = FollowingCompetition.objects.filter(user_id=user.id)
            # print('instances', instances)
            # competition_ids = instances.values_list('competition_id', flat=True)

            competition = Competition.objects.get(id=competition_id)
            comp_token = getattr(competition, token_type)
            response = token == comp_token

            return Response(
                {"right": response},
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated, IsCompetitionCreator])
    def regenerate_token(self, request, pk=None):
        competition = self.get_object()
        token_type = request.data.get('token_type')

        if token_type not in ['view', 'participate', 'vote']:
            return Response({'error': 'Invalid token type'}, status=status.HTTP_400_BAD_REQUEST)

        new_token = secrets.token_urlsafe(16)

        if token_type == 'view':
            competition.view_token = new_token
        elif token_type == 'participate':
            competition.participate_token = new_token
        elif token_type == 'vote':
            competition.vote_token = new_token

        competition.save()
        return Response({'token': new_token}, status=status.HTTP_200_OK)


class CompetitionStageViewSet(viewsets.ModelViewSet):
    queryset = CompetitionStage.objects.all()
    serializer_class = CompetitionStageSerializer

    @action(detail=True, methods=['post'])
    def complete_voting(self, request, pk=None):
        try:
            stage = self.get_object()
            competition = stage.competition

            if timezone.now().date() < stage.end_of_voting:
                return Response(
                    {"error": "Voting period is not over yet"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if stage.finished:
                # print('------уже закончилось')
                return Response(
                    {"error": "Voting already completed"},
                    status=status.HTTP_200_OK
                )
            # print('------устонавливаем флажки поюедителй')
            with transaction.atomic():
                if competition.winner_determination_system == 'НБ':
                    # print('------систмеа НБ')
                    self._determine_winners_by_score(stage, competition)
                elif competition.winner_determination_system == 'ПР':
                    self._determine_winners_by_threshold(stage, competition)

                stage.finished = True
                stage.save()

            return Response(
                {"message": "Winners determined successfully"},
                status=status.HTTP_200_OK
            )

        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def _determine_winners_by_score(self, stage, competition):
        votes_filter = Q(evaluation__voter__accepted=True)
        winner_ids = list(
            Work.objects.filter(competition_stage=stage)
            .annotate(total_score=Coalesce(
                Sum('evaluation__evaluation', filter=votes_filter),
                0
            ))
            .order_by('-total_score')
            .values_list('id', flat=True)
        )

        if not winner_ids:
            return 0

        winner_count = competition.number_of_winners

        if len(winner_ids) < winner_count:
            threshold_id = winner_ids[len(winner_ids)-1]
        else:
            threshold_id = winner_ids[winner_count-1]
        # print('------threshold_id', threshold_id)
        threshold_score = Evaluation.objects.filter(work_id=threshold_id, voter__accepted=True).count()

        # print('------threshold_score', threshold_score)

        winner_ids = list(
            Work.objects.filter(competition_stage=stage)
            .annotate(total_score=Coalesce(
                Sum('evaluation__evaluation', filter=votes_filter),
                0
            ))
            .filter(total_score__gte=threshold_score)
            .values_list('id', flat=True)
        )
        # print('------кол-во победителей реальных', len(winner_ids))
        # print('------сами победители', winner_ids)

        with transaction.atomic():
            Work.objects.filter(competition_stage=stage).update(winner=False)
            # print('---сбросили флаги---')
            Work.objects.filter(id__in=winner_ids).update(winner=True)

        return len(winner_ids)

    def _determine_winners_by_threshold(self, stage, competition):
        criteria = EvaluationCriterion.objects.filter(competition_stage=stage)

        Work.objects.filter(competition_stage=stage).update(winner=False)

        for criterion in criteria:
            if criterion.threshold is not None:
                winning_works = Work.objects.filter(
                    competition_stage=stage,
                    evaluation__evaluation_criterion=criterion,
                    evaluation__evaluation__gte=criterion.threshold
                ).distinct()

                winning_works.update(winner=True)

        return Work.objects.filter(competition_stage=stage, winner=True).count()



class ConditionViewSet(viewsets.ModelViewSet):
    queryset = Condition.objects.all()
    serializer_class = ConditionSerializer

    @action(detail=False, methods=['get'])
    def rules(self, request):
        try:
            rules_data = Condition.objects.filter(condition_type__name='Правило')
            # print(rules_data)
            serializer = self.get_serializer(rules_data, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class FollowingCompetitionViewSet(viewsets.ModelViewSet):
    queryset = FollowingCompetition.objects.all()
    serializer_class = FollowingCompetitionSerializer

    def get_queryset(self):
        return self.queryset.filter(user=self.request.user)

    @action(detail=False, methods=['get'])
    def check(self, request):
        competition_id = request.query_params.get('competition')
        if not competition_id:
            return Response(
                {"error": "competition parameter is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        exists = FollowingCompetition.objects.filter(
                competition_id=competition_id,
                user=request.user
        ).exists()

        return Response({"exists": exists})

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['delete'])
    def remove(self, request):
        print(request)
        competition_id = request.data.get('competition')
        # user_id = request.user.id
        if not competition_id:
            return Response(
                {"error": "competition parameter is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            instance = FollowingCompetition.objects.get(
                competition_id=competition_id,
                user=request.user
            )
            instance.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except FollowingCompetition.DoesNotExist:
            return Response(
                {"error": "Bookmark not found"},
                status=status.HTTP_404_NOT_FOUND
            )


#------------------------------------------------------------------------------------

# Participant, LevOfCriticism, Work, Image

class WorkViewSet(viewsets.ModelViewSet):
    queryset = Work.objects.all()
    serializer_class = WorkSerializer
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        queryset = super().get_queryset()
        print('-----WorkViewSet-----')
        competition_id = self.request.query_params.get('competition', None)
        if competition_id:
            print(competition_id)
            queryset = Work.objects.filter(competition_stage__competition_id=competition_id)

        return queryset

    def create(self, request, *args, **kwargs):
        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            self.perform_create(serializer)

            # images = request.FILES.getlist('images[]')

            work = serializer.instance

            # print('---images---', request.FILES)
            # for image in images:
            #     Image.objects.create(work=work, file=image)

            for file_key in request.FILES.keys():
                if file_key.startswith('images['):
                    files = request.FILES.getlist(file_key)
                    for file in files:
                        Image.objects.create(work=work, file=file)

            headers = self.get_success_headers(serializer.data)
            return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def perform_create(self, serializer):
        user = self.request.user
        competition_id = self.request.data.get('competition')
        competition_stage_id = self.request.data.get('competition_stage')

        if not competition_id:
            raise ValidationError("Competition ID is required")
        if not competition_stage_id:
            raise ValidationError("Competition stage ID is required")

        competition = get_object_or_404(Competition, id=competition_id)
        competition_stage = get_object_or_404(CompetitionStage, id=competition_stage_id)
        lev_of_criticism = get_object_or_404(LevOfCriticism, id=self.request.data.get('lev_of_criticism'))

        participant, created = Participant.objects.get_or_create(
            user=user,
            competition=competition,
            defaults={'user': user, 'competition': competition}
        )

        if competition.prohibit_multiple_participation and Work.objects.filter(
                participant=participant,
                competition_stage__competition=competition
        ).exists():
            raise ValidationError("Multiple participations are not allowed in this competition")

        serializer.save(
            participant=participant,
            competition_stage=competition_stage,
            lev_of_criticism=lev_of_criticism,
            status='Р'
        )

    def update(self, request, *args, **kwargs):
        print('------update----')
        work = self.get_object()
        user = request.user
        is_author = work.participant.user == user
        print('------is_author----', is_author)

        if is_author:
            return self.update_full_work(request, work)
        else:
            return self.update_work_status(request, work)

    def update_full_work(self, request, work):
        new_status = request.data.get('status')
        print('------new_status----', new_status)
        if not new_status:
            return Response(
                {'error': 'Требуется указать статус'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if new_status not in dict(Work.STATUS_CHOICES).keys():
            return Response(
                {'error': 'Недопустимый статус'},
                status=status.HTTP_400_BAD_REQUEST
            )

        work.status = new_status
        work.save()

        serializer = self.get_serializer(work, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        try:
            self.perform_update(serializer)

            if request.FILES:
                print('request.FILES', request.FILES)
                work.images.all().delete()

                for file_key in request.FILES.keys():
                    if file_key.startswith('images['):
                        files = request.FILES.getlist(file_key)
                        for file in files:
                            Image.objects.create(work=work, file=file)


            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def update_work_status(self, request, work):

        new_status = request.data.get('status')
        print('------new_status----', new_status)
        if not new_status:
            return Response(
                {'error': 'Требуется указать статус'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if new_status not in dict(Work.STATUS_CHOICES).keys():
            return Response(
                {'error': 'Недопустимый статус'},
                status=status.HTTP_400_BAD_REQUEST
            )

        work.status = new_status
        work.save()

        serializer = self.get_serializer(work)
        return Response(serializer.data)

    def perform_update(self, serializer):
        allowed_fields = ['name', 'description', 'lev_of_criticism', 'status']
        print(serializer.validated_data.items())
        update_data = {k: v for k, v in serializer.validated_data.items() if k in allowed_fields}
        serializer.save(**update_data)

    # @action(detail=False, methods=['get'])
    # def count_evol(self, request):
    #     work_id = request.query_params.get('work')
    #     if not work_id:
    #         return Response(
    #             {"error": "work parameter is required"},
    #             status=status.HTTP_400_BAD_REQUEST
    #         )
    #
    #     try:
    #         print('work_id=', work_id)
    #         print('request.user=', request.user)
    #         instance = Work.objects.get(id=work_id)
    #
    #         return Response({"count": True})
    #     except Work.DoesNotExist:
    #         return Response(
    #             # {"is_viewed": False,
    #             #  "is_following": False}
    #             status=status.HTTP_404_NOT_FOUND
    #         )
    #     except Exception as e:
    #         return Response(
    #             {"error": str(e)},
    #             status=status.HTTP_500_INTERNAL_SERVER_ERROR
    #         )

    @action(detail=False, methods=['get'])
    def count_evol(self, request):
        work_id = request.query_params.get('work')
        if not work_id:
            return Response(
                {"error": "work parameter is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            work = Work.objects.get(id=work_id)
            # print('work_id=', work_id)
            # print('work=', work)
            stage = work.competition_stage

            evaluations_count = Evaluation.objects.filter(
                work=work,
                voter__accepted=True
            ).count()

            # print('evaluations_count=', evaluations_count)

            # total_accepted_voters = Voter.objects.filter(
            #     competition_stage=stage,
            #     accepted=True
            # ).count()
            #
            # evaluations_sum = Evaluation.objects.filter(
            #     work=work,
            #     voter__accepted=True
            # ).aggregate(total=Sum('evaluation'))['total'] or 0

            return Response({
                'work_id': work.id,
                # 'work_name': work.name,
                'total_votes': evaluations_count,
                # 'total_score': evaluations_sum,
                # 'total_accepted_voters': total_accepted_voters,
                # 'percentage': (evaluations_count / total_accepted_voters * 100) if total_accepted_voters > 0 else 0
            }, status=status.HTTP_200_OK)

        except Work.DoesNotExist:
            return Response(
                {"error": "Work not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def check_evaluated(self, request):
        work_id = request.query_params.get('work')
        if not work_id:
            return Response(
                {"error": "work parameter is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # print('work_id=', work_id)
            # print('----request.user=', request.user)
            work = Work.objects.get(id=work_id)
            # print('------work=', work)
            stage = work.competition_stage

            if request.user.is_authenticated:
                voter = Voter.objects.get(
                    competition_stage=stage,
                    user=request.user
                )
            else:
                # print('----анонимный юзер----')
                session_key = request.session.session_key
                # print('----session_key----', session_key)
                if not session_key:
                    request.session.create()
                    session_key = request.session.session_key

                voter = Voter.objects.get(
                    competition_stage=stage,
                    session_key=session_key
                )

                if not voter:
                    return Response({"is_evaluated": False},
                                    status=status.HTTP_200_OK)

            # print('------voter=', voter)

            is_evaluated = Evaluation.objects.filter(
                work=work,
                voter=voter
            ).exists()

            # print('==================', is_evaluated)
            return Response({"is_evaluated": is_evaluated},
                            status=status.HTTP_200_OK)
        except Work.DoesNotExist:
            return Response(
                {"error": "Work not found"},
                status=status.HTTP_404_NOT_FOUND)
        except Voter.DoesNotExist:
            return Response({
                'is_evaluated': False,
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['get'])
    def get_win(self, request):
        stage_id = request.query_params.get('stage')
        if not stage_id:
            return Response(
                {"error": "stage parameter is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            works = Work.objects.filter(competition_stage_id=stage_id)

            serializer = WorkSerializer(works, many=True)
            return Response(serializer.data)

        except CompetitionStage.DoesNotExist:
            return Response(
                {"error": "Competition stage not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ViewedWorkViewSet(viewsets.ModelViewSet):
    queryset = ViewedWork.objects.all()
    serializer_class = ViewedWorkSerializer

    def get_queryset(self):
        return self.queryset.filter(user=self.request.user)

    @action(detail=False, methods=['get'])
    def check(self, request):
        work_id = request.query_params.get('work')
        if not work_id:
            return Response(
                {"error": "work parameter is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # print('work_id=', work_id)
            # print('request.user=', request.user)
            instance = ViewedWork.objects.get(
                work_id=work_id,
                user=request.user
            )
            return Response({"is_viewed": True,
                             "is_following": instance.is_following})
        except ViewedWork.DoesNotExist:
            return Response(
                {"is_viewed": False,
                 "is_following": False}
                # status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['patch'])
    def following(self, request):
        # print(request)
        work_id = request.data.get('work')
        if not work_id:
            return Response(
                {"error": "work parameter is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            instance = ViewedWork.objects.get(
                work_id=work_id,
                user=request.user
            )
            instance.is_following = True
            instance.save()
            return Response({"is_following": instance.is_following})
        except ViewedWork.DoesNotExist:
            return Response(
                {"error": "Bookmark not found"},
                status=status.HTTP_404_NOT_FOUND
            )

    @action(detail=False, methods=['delete'])
    def remove(self, request):
        # print(request)
        work_id = request.data.get('work')
        if not work_id:
            return Response(
                {"error": "work parameter is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            instance = ViewedWork.objects.get(
                work_id=work_id,
                user=request.user
            )
            instance.is_following = False
            instance.save()
            return Response({"is_following": instance.is_following})
        except ViewedWork.DoesNotExist:
            return Response(
                {"error": "Bookmark not found"},
                status=status.HTTP_404_NOT_FOUND
            )

class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer

    def get_queryset(self):
        # print('-----CommentViewSet-----')
        queryset = super().get_queryset()
        work_id = self.request.query_params.get('work')
        if work_id:
            # print('берем все')
            queryset = queryset.filter(work_id=work_id)
        else:
            print('берем одну')

        return queryset


    # def create(self, request, *args, **kwargs):
    #     print('----------request.data---------', request.data)
    #     serializer = self.get_serializer(data=request.data)
    #
    #     if not serializer.is_valid():
    #         print('-----not is valid')
    #         print(serializer.errors)
    #     else:
    #         serializer.save(creator=self.request.user)
    #         print('-----is valid')
    #
    #     headers = self.get_success_headers(serializer.data)
    #     return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def perform_create(self, serializer):
        # work = self.request.data['work']
        work_id = self.request.data.get('work')
        work = Work.objects.get(id=work_id)
        serializer.save(work=work, user=self.request.user)



class LevOfCriticismListView(ListAPIView):
    queryset = LevOfCriticism.objects.all()
    serializer_class = LevOfCriticismSerializer


from django.conf import settings
from urllib.parse import urlencode
from urllib.request import urlopen


class VoterViewSet(viewsets.ModelViewSet):
    queryset = Voter.objects.all()
    serializer_class = VoterSerializer

    def get_queryset(self):
        return self.queryset.filter(user=self.request.user)

    def _create_session(self, request):
        if not request.session.session_key:
            request.session.create()
        return request.session.session_key

    def _verify_captcha(self, token):
        if not token:
            return False

        if settings.DEBUG and settings.RECAPTCHA_PUBLIC_KEY == '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI':
            return True

        data = urlencode({
            'secret': settings.RECAPTCHA_PRIVATE_KEY,
            'response': token
        }).encode()

        try:
            request = urlopen('https://www.google.com/recaptcha/api/siteverify', data)
            result = json.loads(request.read().decode())
            return result.get('success', False) and result.get('score', 0) >= settings.RECAPTCHA_REQUIRED_SCORE
        except Exception:
            return False

    @action(detail=False, methods=['post'])
    @csrf_exempt
    def evaluate(self, request):
        work_id = request.data.get('work')
        # print('----оцениваем----')
        if not work_id:
            return Response(
                {"error": "work parameter is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            work = Work.objects.get(id=work_id)
            stage = work.competition_stage
            # competition = stage.competition
            min_votes = stage.competition.min_votes

            with transaction.atomic():

                # if not request.user.is_authenticated:
                #     if not self._verify_captcha(request.data.get('captcha_token')):
                #         return Response({"error": "Invalid CAPTCHA"}, status=status.HTTP_400_BAD_REQUEST)
                #
                #     print('----анонимный юзер----')
                #     voter, created = Voter.objects.get_or_create(
                #         competition_stage=stage,
                #         session_key=request.session.session_key or self._create_session(request)
                #     )
                if not request.user.is_authenticated:
                    print('----анонимный юзер----')
                    session_key = request.session.session_key
                    print('----session_key----', session_key)
                    if not session_key:
                        request.session.create()
                        session_key = request.session.session_key

                    voter, created = Voter.objects.get_or_create(
                        competition_stage=stage,
                        session_key=session_key
                    )

                    if created:
                        print('----нет оценок у этого юзера----')
                        captcha = request.data.get('captcha_token')
                        print('----captcha----')
                        if not self._verify_captcha(captcha):
                            return Response({"error": "Invalid CAPTCHA"}, status=status.HTTP_400_BAD_REQUEST)
                else:
                    voter, created = Voter.objects.get_or_create(
                        competition_stage=stage,
                        user=request.user
                    )

                criterion = EvaluationCriterion.objects.get(
                    competition_stage=stage,
                    name='ЗП'
                )

                evaluation = Evaluation.objects.filter(
                    evaluation_criterion=criterion,
                    work=work,
                    voter=voter
                ).first()

                if evaluation:
                    evaluation.delete()
                    voter.votes = max(0, voter.votes - 1)
                    vote_change = -1
                else:
                    print('---создается оценка----')
                    Evaluation.objects.create(
                        evaluation_criterion=criterion,
                        work=work,
                        voter=voter,
                        evaluation=1
                    )
                    voter.votes += 1
                    vote_change = 1

                if voter.votes >= min_votes:
                    if not voter.accepted:
                        voter.accepted = True
                        response_data = {
                            'change': True,
                            'accepted': True,
                            'message': 'Ваши голоса засчитаны',
                            'votes_remaining': 0,
                            'vote_change': vote_change
                        }
                    else:
                        response_data = {
                            'change': False,
                            'accepted': True,
                            'message': '',
                            'votes_remaining': 0,
                            'vote_change': vote_change
                        }
                else:
                    if voter.accepted:
                        voter.accepted = False
                        response_data = {
                            'change': True,
                            'accepted': False,
                            'message': f'Ваши голоса не засчитаны, осталось оценить работ: {min_votes - voter.votes}',
                            'votes_remaining': min_votes - voter.votes,
                            'vote_change': vote_change
                        }
                    else:
                        response_data = {
                            'change': False,
                            'accepted': False,
                            'message': f'Осталось оценить работ: {min_votes - voter.votes}',
                            'votes_remaining': min_votes - voter.votes,
                            'vote_change': vote_change
                        }

                voter.save()

                return Response(response_data, status=status.HTTP_200_OK)

        except Work.DoesNotExist:
            return Response(
                {"error": "Work not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        except EvaluationCriterion.DoesNotExist:
            return Response(
                {"error": "Evaluation criterion not found for this stage"},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['post'])
    @csrf_exempt
    def evaluate_two(self, request):
        print('----оцениваем----')
        data = request.data
        if not isinstance(data, list):
            data = [data]
        stage_id = request.data[0].get('stage_id')
        stage = CompetitionStage.objects.get(id=stage_id)
        serializer = EvaluationSerializer(data=data, many=True)
        if serializer.is_valid():
            try:
                if not request.user.is_authenticated:
                    print('----анонимный юзер----')
                    session_key = request.session.session_key
                    print('----session_key----', session_key)
                    if not session_key:
                        request.session.create()
                        session_key = request.session.session_key

                    voter, created = Voter.objects.get_or_create(
                        competition_stage=stage,
                        session_key=session_key,
                        defaults={'accepted': True}
                    )
                    if created:
                        print('----нет оценок у этого юзера----')
                        captcha = request.data.get('captcha_token')
                        print('----captcha----')
                        if not self._verify_captcha(captcha):
                            return Response({"error": "Invalid CAPTCHA"}, status=status.HTTP_400_BAD_REQUEST)
                else:
                    voter, created = Voter.objects.get_or_create(
                        competition_stage=stage,
                        user=request.user,
                        defaults={'accepted': True}
                    )

                for item in serializer.validated_data:
                    work_id = item['work'].id
                    criterion_id = item['evaluation_criterion'].id

                    evaluation, created = Evaluation.objects.update_or_create(
                        evaluation_criterion_id=criterion_id,
                        work_id=work_id,
                        voter=voter,
                        defaults={'evaluation': item['evaluation']}
                    )



                return Response(
                    {'success': 'Оценки успешно сохранены'},
                    status=status.HTTP_201_CREATED
                )

            except Exception as e:
                return Response(
                    {"error": str(e)},
                    status=status.HTTP_400_BAD_REQUEST
                )
            except Exception as e:
                return Response(
                    {"error": str(e)},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )

    @action(detail=False, methods=['get'])
    def get_evaluations(self, request):
        print('----------get_evaluations----------')
        stage_id = request.query_params.get('stageId')
        if not stage_id:
            return Response(
                {'error': 'Не указан stage_id'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            stage = CompetitionStage.objects.get(id=stage_id)
            print('----------stage----------', stage)

            if request.user.is_authenticated:
                voter = Voter.objects.get(
                    competition_stage=stage,
                    user=request.user
                )
            else:
                print('----анонимный юзер----')
                session_key = request.session.session_key
                # print('----session_key----', session_key)
                if not session_key:
                    request.session.create()
                    session_key = request.session.session_key

                voter = Voter.objects.get(
                    competition_stage=stage,
                    session_key=session_key
                )

            print('----------voter----------', voter)
            if not voter:
                return Response(
                    {'error': 'Вы не можете просматривать оценки'},
                    status=status.HTTP_403_FORBIDDEN
                )

            evaluations = Evaluation.objects.filter(
                # work__competition_stage=stage,
                voter=voter
            ).values('work', 'evaluation_criterion', 'evaluation')

            return Response(evaluations)
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ClaimViewSet(viewsets.ModelViewSet):
    queryset = Claim.objects.all()
    serializer_class = ClaimSerializer

    def get_queryset(self):
        print('-----ClaimViewSet-----')
        queryset = super().get_queryset()
        work_id = self.request.query_params.get('work')
        if work_id:
            print('-----work_id-----', work_id)
            queryset = queryset.filter(work_id=work_id)

        return queryset

    @action(detail=False, methods=['patch'])
    def change(self, request):
        print('request.data', request.data)
        data = request.data.get('params', request.data)

        work_id = data.get('work')

        status_r = data.get('status')
        print('status_r', status_r)
        if not work_id:
            return Response(
                {"error": "work parameter is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            instances = Claim.objects.filter(work_id=work_id)
            print('instances', instances)
            for instance in instances:
                print('instance', instance)
                instance.status = status_r
                instance.save()
            return Response(status=status.HTTP_200_OK)
        except Claim.DoesNotExist:
            return Response(
                {"error": "Bookmark not found"},
                status=status.HTTP_404_NOT_FOUND
            )


