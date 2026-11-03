output "cloud_run_service_url" {
  description = "URL of the deployed Database TPC Enablement Platform on Cloud Run (us-west1)"
  value       = google_cloud_run_v2_service.dbce_platform.uri
}

output "artifact_registry_repository" {
  description = "Artifact Registry Docker repository path in us-west1"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.repo.repository_id}"
}

output "daily_scanner_job_name" {
  description = "Cloud Scheduler job name for daily database article scanning"
  value       = google_cloud_scheduler_job.daily_database_article_scan.name
}
