from rest_framework import serializers
from .models import ClassStream, Subject, StreamSubject, Student, GradingScale, ExamType, Score
from django.db.models import Avg, Sum


class ClassStreamSerializer(serializers.ModelSerializer):
    student_count = serializers.SerializerMethodField()
    subject_count = serializers.SerializerMethodField()

    class Meta:
        model = ClassStream
        fields = ['id', 'name', 'description', 'student_count', 'subject_count', 'created_at']

    def get_student_count(self, obj):
        return obj.students.count()

    def get_subject_count(self, obj):
        return obj.subjects.count()


class SubjectSerializer(serializers.ModelSerializer):
    stream_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=ClassStream.objects.all(), source='streams', write_only=True, required=False
    )
    streams = ClassStreamSerializer(many=True, read_only=True)

    class Meta:
        model = Subject
        fields = ['id', 'name', 'code', 'description', 'streams', 'stream_ids', 'created_at']

    def create(self, validated_data):
        streams = validated_data.pop('streams', [])
        subject = Subject.objects.create(**validated_data)
        for stream in streams:
            StreamSubject.objects.create(stream=stream, subject=subject)
        return subject

    def update(self, instance, validated_data):
        streams = validated_data.pop('streams', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if streams is not None:
            StreamSubject.objects.filter(subject=instance).delete()
            for stream in streams:
                StreamSubject.objects.create(stream=stream, subject=instance)
        return instance


class StudentSerializer(serializers.ModelSerializer):
    stream_name = serializers.CharField(source='stream.name', read_only=True)
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = Student
        fields = [
            'id', 'admission_number', 'first_name', 'last_name', 'full_name',
            'gender', 'date_of_birth', 'stream', 'stream_name',
            'guardian_name', 'guardian_phone', 'created_at'
        ]


class GradingScaleSerializer(serializers.ModelSerializer):
    class Meta:
        model = GradingScale
        fields = '__all__'


class ExamTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExamType
        fields = '__all__'


class ScoreSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    exam_type_name = serializers.CharField(source='exam_type.name', read_only=True)
    max_score = serializers.DecimalField(source='exam_type.max_score', max_digits=5, decimal_places=2, read_only=True)

    class Meta:
        model = Score
        fields = [
            'id', 'student', 'student_name', 'subject', 'subject_name',
            'exam_type', 'exam_type_name', 'score', 'max_score', 'created_at'
        ]

    def validate(self, data):
        exam_type = data.get('exam_type') or (self.instance.exam_type if self.instance else None)
        score = data.get('score') or (self.instance.score if self.instance else None)
        if exam_type and score and score > exam_type.max_score:
            raise serializers.ValidationError(
                f"Score {score} exceeds maximum allowed score of {exam_type.max_score}"
            )
        return data


# ── Results / Reporting Serializers ──────────────────────────────────────────

class StudentResultSerializer(serializers.ModelSerializer):
    """Full result breakdown for one student across all subjects."""
    scores = serializers.SerializerMethodField()
    total_marks = serializers.SerializerMethodField()
    average_score = serializers.SerializerMethodField()
    grade = serializers.SerializerMethodField()
    class_position = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = [
            'id', 'admission_number', 'full_name', 'stream',
            'scores', 'total_marks', 'average_score', 'grade', 'class_position'
        ]

    def _get_exam_type(self):
        return self.context.get('exam_type')

    def get_scores(self, obj):
        exam_type = self._get_exam_type()
        qs = obj.scores.select_related('subject', 'exam_type')
        if exam_type:
            qs = qs.filter(exam_type=exam_type)
        return [
            {
                'subject': s.subject.name,
                'subject_code': s.subject.code,
                'score': float(s.score),
                'max_score': float(s.exam_type.max_score),
                'percentage': round(float(s.score) / float(s.exam_type.max_score) * 100, 2),
            }
            for s in qs
        ]

    def get_total_marks(self, obj):
        exam_type = self._get_exam_type()
        qs = obj.scores.all()
        if exam_type:
            qs = qs.filter(exam_type=exam_type)
        return float(qs.aggregate(t=Sum('score'))['t'] or 0)

    def get_average_score(self, obj):
        exam_type = self._get_exam_type()
        qs = obj.scores.all()
        if exam_type:
            qs = qs.filter(exam_type=exam_type)
        avg = qs.aggregate(a=Avg('score'))['a']
        return round(float(avg), 2) if avg else 0

    def get_grade(self, obj):
        avg = self.get_average_score(obj)
        grade = GradingScale.objects.filter(min_score__lte=avg, max_score__gte=avg).first()
        return grade.name if grade else 'N/A'

    def get_class_position(self, obj):
        # Position is injected by the view via context
        positions = self.context.get('positions', {})
        return positions.get(obj.id, '-')
