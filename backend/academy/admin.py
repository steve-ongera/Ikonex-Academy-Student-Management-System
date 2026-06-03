from django.contrib import admin
from .models import ClassStream, Subject, StreamSubject, Student, GradingScale, ExamType, Score

@admin.register(ClassStream)
class ClassStreamAdmin(admin.ModelAdmin):
    list_display = ['name', 'description']
    search_fields = ['name']

@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ['code', 'name']
    search_fields = ['name', 'code']

@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ['admission_number', 'full_name', 'stream', 'gender']
    list_filter = ['stream', 'gender']
    search_fields = ['first_name', 'last_name', 'admission_number']

@admin.register(GradingScale)
class GradingScaleAdmin(admin.ModelAdmin):
    list_display = ['name', 'min_score', 'max_score', 'points', 'remarks']

@admin.register(ExamType)
class ExamTypeAdmin(admin.ModelAdmin):
    list_display = ['name', 'academic_year', 'term', 'weight', 'max_score']

@admin.register(Score)
class ScoreAdmin(admin.ModelAdmin):
    list_display = ['student', 'subject', 'exam_type', 'score']
    list_filter = ['subject', 'exam_type']
    search_fields = ['student__first_name', 'student__last_name', 'student__admission_number']

admin.site.register(StreamSubject)
