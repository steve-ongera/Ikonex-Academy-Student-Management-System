from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class ClassStream(models.Model):
    name = models.CharField(max_length=50, unique=True)  # e.g. "Form 1A"
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class Subject(models.Model):
    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(blank=True)
    streams = models.ManyToManyField(ClassStream, through='StreamSubject', related_name='subjects')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.code} - {self.name}"


class StreamSubject(models.Model):
    stream = models.ForeignKey(ClassStream, on_delete=models.CASCADE)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('stream', 'subject')

    def __str__(self):
        return f"{self.stream} - {self.subject}"


class Student(models.Model):
    GENDER_CHOICES = [('M', 'Male'), ('F', 'Female'), ('O', 'Other')]

    admission_number = models.CharField(max_length=20, unique=True)
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50)
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES)
    date_of_birth = models.DateField(null=True, blank=True)
    stream = models.ForeignKey(ClassStream, on_delete=models.PROTECT, related_name='students')
    guardian_name = models.CharField(max_length=100, blank=True)
    guardian_phone = models.CharField(max_length=20, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['stream', 'last_name', 'first_name']

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"

    def __str__(self):
        return f"{self.admission_number} - {self.full_name}"


class GradingScale(models.Model):
    name = models.CharField(max_length=10)   # e.g. "A", "B+"
    min_score = models.DecimalField(max_digits=5, decimal_places=2)
    max_score = models.DecimalField(max_digits=5, decimal_places=2)
    points = models.IntegerField(default=0)
    remarks = models.CharField(max_length=50, blank=True)

    class Meta:
        ordering = ['-min_score']

    def __str__(self):
        return f"{self.name} ({self.min_score}-{self.max_score})"


class ExamType(models.Model):
    name = models.CharField(max_length=50, unique=True)  # e.g. "Term 1 Exam", "CAT 1"
    weight = models.DecimalField(
        max_digits=5, decimal_places=2,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="Weight as percentage of total score"
    )
    max_score = models.DecimalField(max_digits=5, decimal_places=2, default=100)
    academic_year = models.CharField(max_length=9)  # e.g. "2025/2026"
    term = models.IntegerField(choices=[(1, 'Term 1'), (2, 'Term 2'), (3, 'Term 3')])

    class Meta:
        ordering = ['academic_year', 'term', 'name']

    def __str__(self):
        return f"{self.name} ({self.academic_year} T{self.term})"


class Score(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='scores')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='scores')
    exam_type = models.ForeignKey(ExamType, on_delete=models.CASCADE, related_name='scores')
    score = models.DecimalField(
        max_digits=5, decimal_places=2,
        validators=[MinValueValidator(0)]
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('student', 'subject', 'exam_type')
        ordering = ['student', 'subject']

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.exam_type and self.score > self.exam_type.max_score:
            raise ValidationError(
                f"Score cannot exceed maximum score of {self.exam_type.max_score}"
            )

    def __str__(self):
        return f"{self.student} | {self.subject} | {self.exam_type}: {self.score}"
