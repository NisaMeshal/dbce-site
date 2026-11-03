variable "project_id" {
  description = "Target GCP Project ID for the Database TPC Enablement Platform"
  type        = string
  default     = "demogcct-dataspecialist-279411"
}

variable "region" {
  description = "GCP Region for Cloud Run, Artifact Registry, and Cloud Scheduler (us-west1 to avoid us-central1 capacity constraints)"
  type        = string
  default     = "us-west1"
}

variable "service_name" {
  description = "Cloud Run v2 service name"
  type        = string
  default     = "dbce-tpc-platform"
}

variable "artifact_repo_name" {
  description = "Artifact Registry Docker repository name"
  type        = string
  default     = "dbce-site-repo"
}

variable "image_tag" {
  description = "Docker image tag to deploy to Cloud Run"
  type        = string
  default     = "latest"
}

variable "allowed_google_domain" {
  description = "Workspace domain restricted to invoke the Cloud Run service (Googlers only)"
  type        = string
  default     = "google.com"
}
