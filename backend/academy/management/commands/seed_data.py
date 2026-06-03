from django.core.management.base import BaseCommand
from django.db import transaction
from academy.models import (
    ClassStream, Subject, StreamSubject,
    Student, GradingScale, ExamType, Score
)
import random
from decimal import Decimal


FIRST_NAMES = [
    "Amani", "Brian", "Cynthia", "David", "Esther", "Felix", "Grace", "Hassan",
    "Ivy", "James", "Kevin", "Lydia", "Michael", "Nancy", "Oscar", "Pauline",
    "Quincy", "Ruth", "Samuel", "Tabitha", "Umar", "Violet", "Wanjiru", "Xavier",
    "Yvonne", "Zachary", "Aisha", "Benedict", "Charity", "Dennis",
]

LAST_NAMES = [
    "Odhiambo", "Kamau", "Waweru", "Otieno", "Mwangi", "Njoroge", "Kimani",
    "Ochieng", "Mutua", "Kariuki", "Auma", "Wekesa", "Chebet", "Rotich",
    "Koech", "Kiptoo", "Langat", "Kipchoge", "Ndirangu", "Gicheru",
]

GENDERS = ["M", "F"]

STREAMS_DATA = [
    {"name": "Form 1A", "description": "Form One Stream A"},
    {"name": "Form 1B", "description": "Form One Stream B"},
    {"name": "Form 2A", "description": "Form Two Stream A"},
    {"name": "Form 2B", "description": "Form Two Stream B"},
    {"name": "Form 3A", "description": "Form Three Stream A"},
    {"name": "Form 4A", "description": "Form Four Stream A"},
]

SUBJECTS_DATA = [
    {"name": "Mathematics", "code": "MATH"},
    {"name": "English Language", "code": "ENG"},
    {"name": "Kiswahili", "code": "KSW"},
    {"name": "Biology", "code": "BIO"},
    {"name": "Chemistry", "code": "CHEM"},
    {"name": "Physics", "code": "PHY"},
    {"name": "History & Government", "code": "HIST"},
    {"name": "Geography", "code": "GEO"},
    {"name": "Computer Studies", "code": "COMP"},
    {"name": "Business Studies", "code": "BST"},
]

GRADING_SCALES = [
    ("A",  80, 100, 12, "Excellent"),
    ("A-", 75,  79, 11, "Very Good"),
    ("B+", 70,  74, 10, "Good"),
    ("B",  65,  69,  9, "Fairly Good"),
    ("B-", 60,  64,  8, "Above Average"),
    ("C+", 55,  59,  7, "Average"),
    ("C",  50,  54,  6, "Below Average"),
    ("C-", 45,  49,  5, "Weak Pass"),
    ("D+", 40,  44,  4, "Poor"),
    ("D",  35,  39,  3, "Very Poor"),
    ("D-", 30,  34,  2, "Fail"),
    ("E",   0,  29,  1, "Very Poor Fail"),
]

EXAM_TYPES_DATA = [
    {"name": "CAT 1",            "weight": Decimal("10"), "max_score": Decimal("30"),  "academic_year": "2025/2026", "term": 1},
    {"name": "CAT 2",            "weight": Decimal("10"), "max_score": Decimal("30"),  "academic_year": "2025/2026", "term": 1},
    {"name": "Term 1 End Exam",  "weight": Decimal("80"), "max_score": Decimal("100"), "academic_year": "2025/2026", "term": 1},
    {"name": "CAT 3",            "weight": Decimal("10"), "max_score": Decimal("30"),  "academic_year": "2025/2026", "term": 2},
    {"name": "CAT 4",            "weight": Decimal("10"), "max_score": Decimal("30"),  "academic_year": "2025/2026", "term": 2},
    {"name": "Term 2 End Exam",  "weight": Decimal("80"), "max_score": Decimal("100"), "academic_year": "2025/2026", "term": 2},
]


class Command(BaseCommand):
    help = "Seeds the database with sample data for development and demo purposes."

    def add_arguments(self, parser):
        parser.add_argument(
            "--students-per-stream",
            type=int,
            default=10,
            help="Number of students to create per stream (default: 10)",
        )
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Clear existing data before seeding",
        )

    def handle(self, *args, **options):
        if options["clear"]:
            self.stdout.write(self.style.WARNING("Clearing existing data..."))
            Score.objects.all().delete()
            Student.objects.all().delete()
            StreamSubject.objects.all().delete()
            Subject.objects.all().delete()
            ClassStream.objects.all().delete()
            ExamType.objects.all().delete()
            GradingScale.objects.all().delete()
            self.stdout.write(self.style.SUCCESS("Cleared.\n"))

        with transaction.atomic():
            self._seed_grading_scales()
            streams = self._seed_streams()
            subjects = self._seed_subjects()
            self._assign_subjects_to_streams(streams, subjects)
            exam_types = self._seed_exam_types()
            students = self._seed_students(streams, options["students_per_stream"])
            self._seed_scores(students, subjects, exam_types)

        self.stdout.write(self.style.SUCCESS("\n✅  Seeding complete!"))
        self.stdout.write(f"   Streams:      {ClassStream.objects.count()}")
        self.stdout.write(f"   Subjects:     {Subject.objects.count()}")
        self.stdout.write(f"   Exam Types:   {ExamType.objects.count()}")
        self.stdout.write(f"   Students:     {Student.objects.count()}")
        self.stdout.write(f"   Scores:       {Score.objects.count()}")
        self.stdout.write(f"   Grading Scales: {GradingScale.objects.count()}")

    # ── Seeders ───────────────────────────────────────────────────────────────

    def _seed_grading_scales(self):
        self.stdout.write("Seeding grading scales...")
        for name, mn, mx, pts, rem in GRADING_SCALES:
            GradingScale.objects.get_or_create(
                name=name,
                defaults=dict(min_score=mn, max_score=mx, points=pts, remarks=rem),
            )
        self.stdout.write(self.style.SUCCESS(f"  {GradingScale.objects.count()} grading scales ready."))

    def _seed_streams(self):
        self.stdout.write("Seeding class streams...")
        streams = []
        for data in STREAMS_DATA:
            stream, created = ClassStream.objects.get_or_create(
                name=data["name"], defaults={"description": data["description"]}
            )
            streams.append(stream)
            if created:
                self.stdout.write(f"  Created stream: {stream.name}")
        return streams

    def _seed_subjects(self):
        self.stdout.write("Seeding subjects...")
        subjects = []
        for data in SUBJECTS_DATA:
            subject, created = Subject.objects.get_or_create(
                code=data["code"], defaults={"name": data["name"]}
            )
            subjects.append(subject)
            if created:
                self.stdout.write(f"  Created subject: {subject.name}")
        return subjects

    def _assign_subjects_to_streams(self, streams, subjects):
        self.stdout.write("Assigning subjects to streams...")
        # All streams get core subjects; upper forms get additional ones
        core = subjects[:7]   # MATH, ENG, KSW, BIO, CHEM, PHY, HIST
        extra = subjects[7:]  # GEO, COMP, BST

        for stream in streams:
            assigned = core if "Form 1" in stream.name or "Form 2" in stream.name else subjects
            for subject in assigned:
                StreamSubject.objects.get_or_create(stream=stream, subject=subject)
            # Optionally add 1-2 extra subjects for variety
            for subject in random.sample(extra, k=min(2, len(extra))):
                StreamSubject.objects.get_or_create(stream=stream, subject=subject)

        self.stdout.write(self.style.SUCCESS("  Subjects assigned."))

    def _seed_exam_types(self):
        self.stdout.write("Seeding exam types...")
        exam_types = []
        for data in EXAM_TYPES_DATA:
            et, created = ExamType.objects.get_or_create(
                name=data["name"],
                academic_year=data["academic_year"],
                term=data["term"],
                defaults={"weight": data["weight"], "max_score": data["max_score"]},
            )
            exam_types.append(et)
            if created:
                self.stdout.write(f"  Created exam type: {et.name}")
        return exam_types

    def _seed_students(self, streams, per_stream):
        self.stdout.write(f"Seeding {per_stream} students per stream...")
        students = []
        adm_counter = 1000

        for stream in streams:
            form_num = stream.name.split()[1][0]  # "1" from "Form 1A"
            stream_letter = stream.name[-1]        # "A" from "Form 1A"

            for i in range(per_stream):
                adm_counter += 1
                adm_no = f"IKA{adm_counter:04d}"
                first = random.choice(FIRST_NAMES)
                last = random.choice(LAST_NAMES)
                gender = random.choice(GENDERS)

                student, created = Student.objects.get_or_create(
                    admission_number=adm_no,
                    defaults={
                        "first_name": first,
                        "last_name": last,
                        "gender": gender,
                        "stream": stream,
                        "guardian_name": f"{random.choice(FIRST_NAMES)} {last}",
                        "guardian_phone": f"+2547{random.randint(10000000, 99999999)}",
                    },
                )
                if created:
                    students.append(student)

        self.stdout.write(self.style.SUCCESS(f"  {len(students)} students created."))
        return students

    def _seed_scores(self, students, subjects, exam_types):
        self.stdout.write("Seeding scores...")
        scores_created = 0

        for student in students:
            # Only score subjects assigned to the student's stream
            stream_subjects = list(
                Subject.objects.filter(streams=student.stream)
            )

            for exam_type in exam_types:
                for subject in stream_subjects:
                    # Realistic score distribution: skew toward middle range
                    max_s = float(exam_type.max_score)
                    mean = max_s * random.uniform(0.45, 0.80)
                    std = max_s * 0.15
                    raw = random.gauss(mean, std)
                    score_val = round(max(0, min(max_s, raw)), 1)

                    _, created = Score.objects.get_or_create(
                        student=student,
                        subject=subject,
                        exam_type=exam_type,
                        defaults={"score": Decimal(str(score_val))},
                    )
                    if created:
                        scores_created += 1

        self.stdout.write(self.style.SUCCESS(f"  {scores_created} scores recorded."))