from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from academy.views import (
    ClassStreamViewSet, SubjectViewSet, StudentViewSet,
    GradingScaleViewSet, ExamTypeViewSet, ScoreViewSet
)

router = DefaultRouter()
router.register(r'streams', ClassStreamViewSet)
router.register(r'subjects', SubjectViewSet)
router.register(r'students', StudentViewSet)
router.register(r'grading-scales', GradingScaleViewSet)
router.register(r'exam-types', ExamTypeViewSet)
router.register(r'scores', ScoreViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
]
