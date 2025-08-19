import numpy as np
from datetime import datetime, timedelta
from django.utils import timezone
from django.db.models import Count, F
from .models import Work, Evaluation, Claim, Condition, CompetitionStage, EvaluationCriterion, Voter
from collections import defaultdict
import random


class VoteFraudDetector:
    def __init__(self, time_interval_minutes=30, z_threshold=1.65, extreme_z_threshold=2.58):
        self.time_interval = timedelta(minutes=time_interval_minutes)
        self.z_threshold = z_threshold
        self.extreme_z_threshold = extreme_z_threshold
        self.fraud_condition_id = 1

    def detect_fraud(self, competition_stage_id):
        stage = CompetitionStage.objects.get(pk=competition_stage_id)
        works = Work.objects.filter(competition_stage=stage, status='О')

        for work in works:
            evaluations = Evaluation.objects.filter(
                work=work
            ).order_by('datetime')

            if not evaluations.exists():
                continue


            time_intervals = self._create_time_intervals(evaluations)
            vote_counts = self._count_votes_per_interval(evaluations, time_intervals)


            intervals = sorted(vote_counts.keys())
            votes = [vote_counts[t] for t in intervals]

            if len(votes) < 3:
                continue

            mean = np.mean(votes)
            std = np.std(votes)

            if std == 0:
                std = 0.001

            suspicious_intervals = []
            for i, interval in enumerate(intervals):
                z_score = (votes[i] - mean) / std

                if abs(z_score) > self.z_threshold:

                    is_fraud = self._check_additional_signs(
                        evaluations,
                        interval,
                        interval + self.time_interval,
                        votes[i]
                    )

                    if is_fraud:
                        suspicious_intervals.append({
                            'interval': interval,
                            'votes': votes[i],
                            'z_score': z_score,
                            'is_extreme': abs(z_score) > self.extreme_z_threshold
                        })


            if suspicious_intervals:
                self._create_fraud_claim(work, stage, suspicious_intervals)

    def _create_time_intervals(self, evaluations):

        first_vote = evaluations.first().datetime
        last_vote = evaluations.last().datetime

        current = first_vote.replace(
            minute=(first_vote.minute // 30) * 30,
            second=0,
            microsecond=0
        )

        intervals = []
        while current <= last_vote:
            intervals.append(current)
            current += self.time_interval

        return intervals

    def _count_votes_per_interval(self, evaluations, intervals):

        vote_counts = defaultdict(int)

        for eval in evaluations:
            for i in range(len(intervals) - 1):
                if intervals[i] <= eval.datetime < intervals[i + 1]:
                    vote_counts[intervals[i]] += 1
                    break
            else:
                if eval.datetime >= intervals[-1]:
                    vote_counts[intervals[-1]] += 1

        return vote_counts

    def _check_additional_signs(self, evaluations, start, end, vote_count):

        interval_votes = evaluations.filter(datetime__gte=start, datetime__lt=end)

        voter_stats = interval_votes.values('voter').annotate(count=Count('voter'))
        if voter_stats.filter(count__gt=1).exists():
            return True

        time_counts = interval_votes.annotate(
            minute_time=F('datetime__minute')
        ).values('minute_time').annotate(count=Count('id'))

        if time_counts.filter(count__gt=3).exists():
            return True


        return vote_count > 5

    def _create_fraud_claim(self, work, stage, suspicious_intervals):
        extreme_fraud = any(i['is_extreme'] for i in suspicious_intervals)

        description = "Обнаружен возможный вброс голосов. Подозрительные интервалы:\n"
        for interval in suspicious_intervals:
            description += (
                f"{interval['interval']}: {interval['votes']} голосов "
                f"(z-оценка: {interval['z_score']:.2f})\n"
            )

        Claim.objects.create(
            considered_as='Ж',
            work=work,
            condition_id=self.fraud_condition_id,
            status='Р',
            description=description
        )


        work.status = 'Р'
        work.save()

        if extreme_fraud:
            work.status = 'Д'
            work.save()
            Claim.objects.filter(work=work).update(status='Д')


class VoteFraudSimulator:


    @staticmethod
    def simulate_fraud(work_id, num_fake_votes=20):

        work = Work.objects.get(pk=work_id)
        criteria = EvaluationCriterion.objects.filter(competition_stage=work.competition_stage)

        if not criteria.exists():
            raise ValueError("Для работы не определены критерии оценки")


        fake_voters = []
        for i in range(3):
            voter = Voter.objects.create(
                competition_stage=work.competition_stage,
                session_key=f'fake_bot_{i}_{datetime.now().timestamp()}',
                votes=0,
                accepted=True
            )
            fake_voters.append(voter)


        now = timezone.now()
        start_time = now - timedelta(minutes=5)

        for i in range(num_fake_votes):
            voter = random.choice(fake_voters)

            criterion = random.choice(criteria)

            max_score = criterion.max_evaluation

            vote_time = start_time + timedelta(
                seconds=random.randint(0, 300)
            )

            Evaluation.objects.create(
                evaluation_criterion=criterion,
                work=work,
                voter=voter,
                evaluation=max_score,
                datetime=vote_time
            )

        return f"Создано {num_fake_votes} фальшивых оценок для работы {work_id}"


if __name__ == "__main__":

    print(VoteFraudSimulator.simulate_fraud(work_id=1))


    detector = VoteFraudDetector()
    detector.detect_fraud(competition_stage_id=1)