# Daily Cloud Scheduler job in us-west1 that triggers POST /api/scan-daily
# to scan the day's Google Cloud articles for database content and post them to the site.
resource "google_cloud_scheduler_job" "daily_database_article_scan" {
  project          = var.project_id
  name             = "${var.service_name}-daily-article-scan"
  description      = "Daily cron job scanning Google Cloud articles for database updates and publishing to the Database TPC site"
  schedule         = "0 14 * * *" # 14:00 UTC (7:00 AM PT) every day
  time_zone        = "America/Los_Angeles"
  region           = var.region
  attempt_deadline = "60s"

  http_target {
    http_method = "POST"
    uri         = "${google_cloud_run_v2_service.dbce_platform.uri}/api/scan-daily"

    oidc_token {
      service_account_email = google_service_account.scheduler_invoker.email
      audience              = google_cloud_run_v2_service.dbce_platform.uri
    }
  }

  depends_on = [
    google_project_service.enabled_apis,
    google_cloud_run_v2_service_iam_member.scheduler_can_invoke,
  ]
}
