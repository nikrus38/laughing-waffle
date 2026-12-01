from django.urls import path

from . import assistant_views, consent_views, partner_views, views

urlpatterns = [
    path("auth/register/", views.register, name="api-register"),
    path("auth/login/", views.login_view, name="api-login"),
    path("auth/logout/", views.logout_view, name="api-logout"),
    path("me/", views.me, name="api-me"),
    path("bootstrap/", views.bootstrap, name="api-bootstrap"),
    path("tasks/", views.tasks, name="api-tasks"),
    path("tasks/<str:code>/apply/", views.apply_to_task, name="api-task-apply"),
    path("modules/<str:code>/complete/", views.complete_module, name="api-module-complete"),
    path("ledger/", views.ledger_list, name="api-ledger"),
    path("ledger/award/", views.ledger_award, name="api-ledger-award"),
    path("ledger/verify/", views.ledger_verify, name="api-ledger-verify"),
    path("ethics/", views.ethics, name="api-ethics"),
    path("diagnostics/barriers/", views.barriers, name="api-barriers"),
    path("diagnostics/forecast/", views.forecast, name="api-forecast"),
    path("decompose/", views.decompose_task, name="api-decompose"),
    path("demo/reset/", views.demo_reset, name="api-demo-reset"),
    path("csrf/", views.csrf, name="api-csrf"),
    path("health/", views.health, name="api-health"),
    path("status/", views.service_status, name="api-status"),
    path("assistant/", assistant_views.chat, name="api-assistant"),
    path("consent/", consent_views.consent, name="api-consent"),
    path("partner/overview/", partner_views.overview, name="api-partner-overview"),
    path("partner/tasks/", partner_views.tasks, name="api-partner-tasks"),
    path("partner/tasks/<str:code>/", partner_views.task_detail, name="api-partner-task"),
    path("partner/tasks/<str:code>/status/", partner_views.task_status, name="api-partner-task-status"),
    path("partner/applications/", partner_views.applications, name="api-partner-applications"),
    path(
        "partner/applications/<int:application_id>/",
        partner_views.application_detail,
        name="api-partner-application",
    ),
]
