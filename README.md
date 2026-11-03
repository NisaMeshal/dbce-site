# Google Cloud Database TPC & NorthAm Cloud Databases Platform (`dbce-site`)

A modern **React + TypeScript** Technical Practice Community (TPC) platform reimagining **[go/northam-databases](https://sites.google.com/google.com/cloud-ce-db/home)** with automated daily database article scanning, live updates harvested from **[Cloud Updates 📢](https://chat.google.com/app/chat/AAAA0P660jI)** (`spaces/AAAA0P660jI`), interactive migration path finding, Golden Decks & `go/demos`, a searchable Product Manager (PM) & Hotline directory, and CEPF L200–L400 certification tracking.

---

## Key Features

1. **All 9 Google Cloud Database Pillars**:
   - **AlloyDB & AlloyDB Omni** (AlloyDB AI, ScaNN, Hybrid Search BM25 + RRF, Omni Web UI)
   - **Cloud SQL** (PostgreSQL, MySQL, SQL Server, Enterprise Plus, Blue-Green Deployments)
   - **Cloud Spanner** (Spanner Graph, Spanner Omni, Queues, Columnar Engine)
   - **Cloud Bigtable** (In-Memory Tier, Tiered Storage)
   - **Firestore** (MongoDB Compatibility, Advanced Query Engine)
   - **Memorystore** (Memorystore for Valkey 9.1, Redis Cluster)
   - **DMS & Datastream** (Gemini-assisted PL/SQL & T-SQL to PostgreSQL code conversion)
   - **Oracle@Google Cloud & BMS** (Exadata, Autonomous Database)
   - **AI & Agentic Databases** (Remote MCP Server, Database Center, QueryData, DB Operations Agents)
2. **Daily Automated Database Article Scanner (`POST /api/scan-daily`)**:
   - Scans the day's Google Cloud Blog RSS feeds, runs a multi-rule **Database Relevance Classifier**, tags matching database products, and publishes them automatically to the site.
   - Triggered daily at 7:00 AM PT via **Cloud Scheduler** and available on-demand in the UI header.
3. **Interactive Migration & Assessment Hub (`go/northam-databases/tools`)**:
   - Filter by customer source engine (*Oracle, SQL Server, PostgreSQL, MySQL, MongoDB, Cassandra*) to choose between **DMA**, **Migration Center**, **Spanner Migration Tool (SMT)**, **Firestore Migration Assessment Suite**, and **DMS with Gemini**, plus validated Migration Workshop Partners (*66degrees, Pythian, Quantiphi, Searce, Bitstrapped, Zencore, EPAM*).
4. **PM Directory, Product Hotlines & TPC Community (`go/northam-databases/resources`)**:
   - Searchable directory of 30+ Database PMs, direct field hotlines (`g/cloud-sql-hotline`, `g/cloud-spanner-hotline`, `g/cloud-memorystore-hotline`, `g/cloud-firestore-hotline`), TPC Co-Captains, Q3 '26 Expert Contributors, and **PCDBE / CEPF L200–L400** requirements.

---

## Infrastructure as Code (Terraform) & Cloud Run (`us-west1`)

All cloud resources in GCP Project **`demogcct-dataspecialist-279411`** are managed declaratively in [`terraform/`](./terraform):

- **Region**: `us-west1` (avoiding `us-central1` capacity constraints)
- **Resources Provisioned**:
  - `google_artifact_registry_repository.repo` (`us-west1-docker.pkg.dev/demogcct-dataspecialist-279411/dbce-site-repo`)
  - `google_cloud_run_v2_service.dbce_platform` (`dbce-tpc-platform` in `us-west1`)
  - `google_cloud_run_v2_service_iam_member.googlers_only_invoker` — Restricts `roles/run.invoker` strictly to **`domain:google.com`** (Googlers Only; `allUsers` is never granted).
  - `google_cloud_scheduler_job.daily_database_article_scan` — Daily cron job invoking `POST /api/scan-daily` with OIDC authentication.

### How GitHub $\rightarrow$ Cloud Build / GitHub Actions Works
Whenever you push commits to `https://github.com/NisaMeshal/dbce-site.git`:
1. **Option A: Google Cloud Build Trigger ([`cloudbuild.yaml`](./cloudbuild.yaml))**:
   - Connect your `NisaMeshal/dbce-site` GitHub repo to Cloud Build in project `demogcct-dataspecialist-279411`.
   - Every push automatically builds the Docker image, pushes it to Artifact Registry (`us-west1`), and runs `terraform apply` to update the Cloud Run service and Cloud Scheduler job.
2. **Option B: GitHub Actions ([`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml))**:
   - Uses Workload Identity Federation (`GCP_WORKLOAD_IDENTITY_PROVIDER` and `GCP_SERVICE_ACCOUNT` secrets) to build, push, and run `terraform apply` on every push to `main`.

### Manual One-Time Deployment (Once You Have GCP Project Access)
```bash
# 1. Authenticate to GCP
gcloud auth login
gcloud config set project demogcct-dataspecialist-279411

# 2. Submit build & Terraform deployment via Cloud Build in us-west1
gcloud builds submit --config=cloudbuild.yaml --project=demogcct-dataspecialist-279411
```
