# Restrict Cloud Run access strictly to Googlers (domain:google.com)
# Note: allUsers and allAuthenticatedUsers are NEVER granted.
resource "google_cloud_run_v2_service_iam_member" "googlers_only_invoker" {
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_service.dbce_platform.name
  role     = "roles/run.invoker"
  member   = "domain:${var.allowed_google_domain}"
}

# Dedicated Service Account for Cloud Scheduler to trigger the daily database article scan
resource "google_service_account" "scheduler_invoker" {
  project      = var.project_id
  account_id   = "${var.service_name}-sched-sa"
  display_name = "Database TPC Daily Scanner Scheduler SA"
}

resource "google_cloud_run_v2_service_iam_member" "scheduler_can_invoke" {
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_service.dbce_platform.name
  role     = "roles/run.invoker"
  member   = "serviceAccount:${google_service_account.scheduler_invoker.email}"
}
