from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Avg, Sum, Count
from django.http import HttpResponse

from .models import ClassStream, Subject, StreamSubject, Student, GradingScale, ExamType, Score
from .serializers import (
    ClassStreamSerializer, SubjectSerializer, StudentSerializer,
    GradingScaleSerializer, ExamTypeSerializer, ScoreSerializer,
    StudentResultSerializer
)
from .utils.pdf_generator import generate_report_card_pdf, generate_class_report_pdf


class ClassStreamViewSet(viewsets.ModelViewSet):
    queryset = ClassStream.objects.all()
    serializer_class = ClassStreamSerializer

    @action(detail=True, methods=['get'])
    def students(self, request, pk=None):
        stream = self.get_object()
        students = stream.students.all()
        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def subjects(self, request, pk=None):
        stream = self.get_object()
        subjects = stream.subjects.all()
        serializer = SubjectSerializer(subjects, many=True)
        return Response(serializer.data)


class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.prefetch_related('streams').all()
    serializer_class = SubjectSerializer


class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.select_related('stream').all()
    serializer_class = StudentSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        stream_id = self.request.query_params.get('stream')
        if stream_id:
            qs = qs.filter(stream_id=stream_id)
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(
                first_name__icontains=search
            ) | qs.filter(
                last_name__icontains=search
            ) | qs.filter(
                admission_number__icontains=search
            )
        return qs

    @action(detail=True, methods=['get'])
    def results(self, request, pk=None):
        student = self.get_object()
        exam_type_id = request.query_params.get('exam_type')
        exam_type = None
        if exam_type_id:
            exam_type = ExamType.objects.filter(id=exam_type_id).first()

        # Calculate class positions
        positions = self._calculate_positions(student.stream, exam_type)
        context = {'exam_type': exam_type, 'positions': positions, 'request': request}
        serializer = StudentResultSerializer(student, context=context)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def report_card(self, request, pk=None):
        student = self.get_object()
        exam_type_id = request.query_params.get('exam_type')
        exam_type = ExamType.objects.filter(id=exam_type_id).first() if exam_type_id else None
        positions = self._calculate_positions(student.stream, exam_type)
        pdf_buffer = generate_report_card_pdf(student, exam_type, positions)
        response = HttpResponse(pdf_buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="report_card_{student.admission_number}.pdf"'
        return response

    def _calculate_positions(self, stream, exam_type=None):
        students = stream.students.all()
        totals = []
        for s in students:
            qs = s.scores.all()
            if exam_type:
                qs = qs.filter(exam_type=exam_type)
            total = qs.aggregate(t=Sum('score'))['t'] or 0
            totals.append((s.id, float(total)))
        totals.sort(key=lambda x: x[1], reverse=True)
        return {sid: idx + 1 for idx, (sid, _) in enumerate(totals)}


class GradingScaleViewSet(viewsets.ModelViewSet):
    queryset = GradingScale.objects.all()
    serializer_class = GradingScaleSerializer


class ExamTypeViewSet(viewsets.ModelViewSet):
    queryset = ExamType.objects.all()
    serializer_class = ExamTypeSerializer


class ScoreViewSet(viewsets.ModelViewSet):
    queryset = Score.objects.select_related('student', 'subject', 'exam_type').all()
    serializer_class = ScoreSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        student_id = self.request.query_params.get('student')
        subject_id = self.request.query_params.get('subject')
        exam_type_id = self.request.query_params.get('exam_type')
        if student_id:
            qs = qs.filter(student_id=student_id)
        if subject_id:
            qs = qs.filter(subject_id=subject_id)
        if exam_type_id:
            qs = qs.filter(exam_type_id=exam_type_id)
        return qs

    @action(detail=False, methods=['get'])
    def class_performance(self, request):
        stream_id = request.query_params.get('stream')
        subject_id = request.query_params.get('subject')
        exam_type_id = request.query_params.get('exam_type')

        if not all([stream_id, subject_id, exam_type_id]):
            return Response(
                {'error': 'stream, subject, and exam_type query params are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        scores = Score.objects.filter(
            student__stream_id=stream_id,
            subject_id=subject_id,
            exam_type_id=exam_type_id
        ).select_related('student', 'exam_type').order_by('-score')

        data = []
        for idx, s in enumerate(scores, start=1):
            data.append({
                'position': idx,
                'student_id': s.student.id,
                'student_name': s.student.full_name,
                'admission_number': s.student.admission_number,
                'score': float(s.score),
                'max_score': float(s.exam_type.max_score),
                'percentage': round(float(s.score) / float(s.exam_type.max_score) * 100, 2),
            })

        stats = scores.aggregate(avg=Avg('score'), total=Count('id'))
        return Response({
            'results': data,
            'average': round(float(stats['avg'] or 0), 2),
            'total_students': stats['total'],
        })

    @action(detail=False, methods=['get'])
    def class_report_pdf(self, request):
        stream_id = request.query_params.get('stream')
        exam_type_id = request.query_params.get('exam_type')
        if not all([stream_id, exam_type_id]):
            return Response({'error': 'stream and exam_type are required'}, status=400)
        stream = ClassStream.objects.get(id=stream_id)
        exam_type = ExamType.objects.get(id=exam_type_id)
        pdf_buffer = generate_class_report_pdf(stream, exam_type)
        response = HttpResponse(pdf_buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="class_report_{stream.name}.pdf"'
        return response
