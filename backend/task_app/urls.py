from django.urls import path
from .views import AllTasks, AnTask, TaskProgress, TaskReview

urlpatterns = [
    path("", AllTasks.as_view(), name="all_tasks"),
    path("<int:task_id>/", AnTask.as_view(), name="an_task"),
    path("<int:task_id>/progress/", TaskProgress.as_view(), name="task_progress"),
    path("<int:task_id>/review/", TaskReview.as_view(), name="task_review"),
]