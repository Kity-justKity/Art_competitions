from datetime import date

from django.db import models
from django.core.validators import MinValueValidator
# from django.contrib.auth.models import User
# from account.models import User


from django.contrib.auth import get_user_model
from django.utils.crypto import get_random_string

User = get_user_model()


# from django.conf import settings
# User = settings.AUTH_USER_MODEL


class Competition(models.Model):
    name = models.CharField(max_length=200, help_text='Введите ')
    description = models.CharField(max_length=700, help_text='Введите ')

    creator = models.ForeignKey(User, on_delete=models.PROTECT)

    ALLOWED_VIEWER_VOTER_TYPE_CHOICES = {
        'ВП': 'Все посетители сайта',
        'АП': 'Авторизованные пользователи',
        'УК': 'Участники конкурса',
        'ДС': 'Доступ по ссылке',
    }
    allowed_viewer_type = models.CharField(max_length=2, choices=ALLOWED_VIEWER_VOTER_TYPE_CHOICES, help_text='')
    allowed_voter_type = models.CharField(max_length=2, choices=ALLOWED_VIEWER_VOTER_TYPE_CHOICES, help_text='')

    ALLOWED_PARTICIPANT_TYPE_CHOICES = {
        'АП': 'Авторизованные пользователи',
        'ДС': 'Доступ по ссылке',
    }
    allowed_participant_type = models.CharField(max_length=2, choices=ALLOWED_PARTICIPANT_TYPE_CHOICES, help_text='')

    prohibit_multiple_participation = models.BooleanField(help_text='Запретить участие с несколькими работами', default=False, blank=True)

    VOTING_SYSTEM_CHOICES = {
        'ЗП': 'Система за/против',
        'БС': 'Балльная система',
    }
    voting_system = models.CharField(max_length=2, choices=VOTING_SYSTEM_CHOICES, help_text='')
    min_votes = models.PositiveIntegerField(null=True, blank=True, help_text='', validators=[MinValueValidator(1)], default=1)
    # min_votes только для системы за/против

    WINNER_DETERMINATION_SYSTEM_CHOICES = {
        'ПР': 'Перейти порог',
        'НБ': 'Набрать наивысший балл',
    }
    winner_determination_system = models.CharField(max_length=2, choices=WINNER_DETERMINATION_SYSTEM_CHOICES, help_text='')
    number_of_winners = models.PositiveIntegerField(null=True, blank=True, help_text='', validators=[MinValueValidator(1)], default=1)
    # number_of_winners только для системы набрать наивысший балл

    # для балльной системы и системы порога
    # threshold = models.PositiveIntegerField(null=True, blank=True, help_text='Общее кол-во баллов, которое необходимо набрать для победы')

    # anonymous_voting = models.BooleanField(help_text='Анонимное голосование (не показывать зрителям, кто проголосовал)', default=False, blank=True)
    show_current_evaluation = models.BooleanField(help_text='Показывать зрителям текущие оценки', default=True, blank=True)

    DISPLAY_VOTING_RESULTS_CHOICES = {
        'ВУ': 'Всех участников',
        'ТП': 'Только победителей',
        'НН': 'Никого',
    }
    # display_voting_results = models.CharField(max_length=2, choices=DISPLAY_VOTING_RESULTS_CHOICES,
    #                                           help_text='Оценки чьих работ видны при подведении итогов голосования')

    many_stages = models.BooleanField(default=False, blank=True)


    view_token = models.CharField(max_length=32, blank=True, null=True)
    participate_token = models.CharField(max_length=32, blank=True, null=True)
    vote_token = models.CharField(max_length=32, blank=True, null=True)

    # def generate_token(self, access_type):
    #     token = get_random_string(32)
    #     if access_type == 'view':
    #         self.view_token = token
    #     elif access_type == 'participate':
    #         self.participate_token = token
    #     elif access_type == 'vote':
    #         self.vote_token = token
    #     self.save()
    #     return token
    #
    #
    # def save(self, *args, **kwargs):
    #
    #     if self.allowed_viewer_type == 'ДС' and not self.view_token:
    #         self.view_token = get_random_string(32)
    #     if self.allowed_participant_type == 'ДС' and not self.participate_token:
    #         self.participate_token = get_random_string(32)
    #     if self.allowed_voter_type == 'ДС' and not self.vote_token:
    #         self.vote_token = get_random_string(32)
    #     super().save(*args, **kwargs)


    def __str__(self):
        return self.name


class ConditionType(models.Model):
    name = models.CharField(max_length=150, help_text='Введите ')
    description = models.CharField(max_length=600, help_text='Введите ')

    def __str__(self):
        return self.name


class Condition(models.Model):
    condition_type = models.ForeignKey(ConditionType, on_delete=models.CASCADE)
    name = models.CharField(max_length=150, help_text='Введите ')
    description = models.CharField(max_length=600, help_text='Введите ')

    def __str__(self):
        return str(self.condition_type) + "_" + str(self.name)


class CompetitionStage(models.Model):
    competition = models.ForeignKey(Competition, on_delete=models.CASCADE, related_name='stages')
    name = models.CharField(max_length=150, help_text='Введите ')
    # description = models.CharField(max_length=600, help_text='Введите ')
    start_of_submission_applications = models.DateField(help_text='')
    end_of_submission_applications = models.DateField(help_text='')
    # start_of_viewing_works = models.DateTimeField(help_text='')
    start_of_voting = models.DateField(help_text='') # по сути оно же end_of_submission_applications
    end_of_voting = models.DateField(help_text='')
    finished = models.BooleanField(default=False)

    def __str__(self):
        return str(self.competition) + " - " + str(self.name)


class CompetitionStageCondition(models.Model):
    competition_stage = models.ForeignKey(CompetitionStage, on_delete=models.CASCADE)
    condition = models.ForeignKey(Condition, on_delete=models.CASCADE)


    def __str__(self):
        return str(self.competition_stage) + " - " + str(self.condition)


class Participant(models.Model):
    competition = models.ForeignKey(Competition, on_delete=models.SET_NULL, null=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    winner = models.BooleanField(default=False)

    def __str__(self):
        return str(self.competition) + " - " + str(self.user)


class LevOfCriticism(models.Model):
    name = models.CharField(max_length=100, help_text='Введите ')
    description = models.CharField(max_length=400, help_text='Введите ')

    def __str__(self):
        return str(self.name)


class Work(models.Model):
    participant = models.ForeignKey(Participant, on_delete=models.CASCADE)
    competition_stage = models.ForeignKey(CompetitionStage, on_delete=models.CASCADE)
    name = models.CharField(max_length=150, help_text='Введите ')
    description = models.CharField(max_length=600, help_text='Введите ', null=True, blank=True)

    # LEV_OF_CRITICISM_CHOICES = {
    #     'ВУ': 'Не допсукается критика',
    #     'ТП': 'Допускается конструктивная критика',
    #     'НН': 'Допускается конструктивная критика',
    # }
    lev_of_criticism = models.ForeignKey(LevOfCriticism, on_delete=models.CASCADE)

    STATUS_CHOICES = {
        'Р': 'На рассмотрении',
        'И': 'На исправлении',
        'О': 'Опубликована',
        'Д': 'Дисквалифицирована'
    }
    status = models.CharField(max_length=1, choices=STATUS_CHOICES, default='Р')

    winner = models.BooleanField(default=False)

    datetime = models.DateTimeField(auto_now_add=True)

    is_read = models.BooleanField(default=False)

    def get_status_display(self):
        return self.STATUS_CHOICES.get(self.status, '')

    def __str__(self):
        return str(self.name) + " - " + str(self.participant)


    # is_published = models.BooleanField(help_text='Опубликована ли работа', default=False)


class Image(models.Model):
    work = models.ForeignKey(Work, on_delete=models.CASCADE, related_name='images')
    file = models.ImageField(upload_to='works/')

    def __str__(self):
        return str(self.work)


class Voter(models.Model):
    competition_stage = models.ForeignKey(CompetitionStage, on_delete=models.CASCADE, null=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    session_key = models.CharField(max_length=40, null=True, blank=True)
    votes = models.IntegerField(default=0, validators=[MinValueValidator(0)],)
    accepted = models.BooleanField(default=False)

    # def __str__(self):
    #     return str(self.competition_stage) + " - " + str(self.user)

    def __str__(self):
        if self.user:
            return f"{self.competition_stage} - {self.user}"
        return f"{self.competition_stage} - Anonymous ({self.session_key})"


# class AnonymousVoter(models.Model):
#     competition_stage = models.ForeignKey(CompetitionStage, on_delete=models.CASCADE)
#     session_key = models.CharField(max_length=40)
#     votes = models.IntegerField(default=0)
#     accepted = models.BooleanField(default=False)
#
#     class Meta:
#         unique_together = ('session_key', 'competition_stage')

class EvaluationCriterion(models.Model):
    competition_stage = models.ForeignKey(CompetitionStage, on_delete=models.CASCADE, related_name='criteria')
    name = models.CharField(max_length=100, help_text='Введите ')
    description = models.CharField(max_length=400, help_text='Введите ')
    max_evaluation = models.IntegerField(help_text='', validators=[MinValueValidator(0)], default=1)
    threshold = models.PositiveIntegerField(null=True, blank=True,
                                            help_text='Кол-во баллов (за критерий), которое необходимо набрать для победы')

    def __str__(self):
        return str(self.name) + " - " + str(self.competition_stage)



class Evaluation(models.Model):
    evaluation_criterion = models.ForeignKey(EvaluationCriterion, on_delete=models.CASCADE)
    work = models.ForeignKey(Work, on_delete=models.CASCADE)
    voter = models.ForeignKey(Voter, on_delete=models.SET_NULL, null=True)
    evaluation = models.PositiveIntegerField(help_text='')
    datetime = models.DateTimeField(auto_now=True)
    # is_verified = models.BooleanField(default=False)

    def __str__(self):
        return str(self.work) + " - " + str(self.voter)


class Comment(models.Model):
    work = models.ForeignKey(Work, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    text = models.CharField(max_length=600, help_text='Введите ')
    datetime = models.DateTimeField(auto_now=True)
    is_read = models.BooleanField(default=False)



class FollowingCompetition(models.Model):
    competition = models.ForeignKey(Competition, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)

    def __str__(self):
        return str(self.user) + " - " + str(self.competition)


class ViewedWork(models.Model):
    work = models.ForeignKey(Work, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    is_following = models.BooleanField(help_text='Добавить работу в закладки', default=False)

    class Meta:
        unique_together = ('work', 'user')

    def __str__(self):
        return str(self.user) + " - " + str(self.work)


class BlockedUser(models.Model):
    competition = models.ForeignKey(Competition, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)


# work
# reasons
# status
#
# work/comment
# author_of_complaint
# reason
# status
#
#
# inconsistency
# discrepancy
# DiscrepancyOfConditions

class Claim(models.Model):
    # CONSIDERED_OBJECT_CHOICES = {
    #     'Р': 'Работа',
    #     'К': 'Комментарий',
    # }
    # considered_object = models.CharField(max_length=1, choices=CONSIDERED_OBJECT_CHOICES, help_text='')

    CONSIDERED_AS_CHOICES = {
        'З': 'Заявка',
        'Ж': 'Жалоба',
    }
    considered_as = models.CharField(max_length=1, choices=CONSIDERED_AS_CHOICES, help_text='', null=True, blank=True)

    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True,
                             help_text='Пользователь, оставивший жалобу')
    work = models.ForeignKey(Work, on_delete=models.CASCADE)
    # comment = models.ForeignKey(Comment, on_delete=models.CASCADE, null=True, blank=True)
    condition = models.ForeignKey(Condition, on_delete=models.CASCADE,
                                  help_text='Нарушенное условие')

    STATUS_CHOICES = {
        # 'РЖ': 'Рассмотрение жалобы',
        'Р': 'Рассмотрение исправлений',
        'И': 'На исправлении',
        'Д': 'нельзя исправить / дисквалификация / удаление',
        'О': 'Нарушений нет / исправлено'

    }
    status = models.CharField(max_length=1, choices=STATUS_CHOICES, help_text='')
    is_read = models.BooleanField(default=False)
    description = models.CharField(max_length=600, help_text='Введите ', null=True, blank=True)

    class Meta:
        unique_together = ('work', 'condition')


class ViolatedCondition(models.Model):
    claim = models.ForeignKey(Claim, on_delete=models.CASCADE, help_text='Заявление о нарушении условий')
    condition = models.ForeignKey(Condition, on_delete=models.CASCADE,
                                  help_text='Нарушенное условие')
    description = models.CharField(max_length=400, help_text='Введите ', null=True, blank=True)


class Message(models.Model):
    work = models.ForeignKey(Work, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    text = models.CharField(max_length=600, help_text='Введите ')
    datetime = models.DateTimeField(auto_now=True)
    is_read = models.BooleanField(default=False)


