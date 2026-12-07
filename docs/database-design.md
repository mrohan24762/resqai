# Database Design & Relational Schema Documentation

The ResQMap database is designed using relational principles with foreign key integrity, indexes on frequently queried fields, and automated audit logging.

## Relational Entity-Relationship Diagram

```
+----------------+          +-----------------------+          +-----------------------+
|     USERS      | 1      * |        REPORTS        | 1      * |    STATUS_HISTORY     |
|----------------|----------|-----------------------|----------|-----------------------|
| id (PK)        |          | id (PK)               |          | id (PK)               |
| full_name      |          | report_id (UK, Index) |          | report_id (FK)        |
| email (UK)     |          | user_id (FK)          |          | changed_by (FK)       |
| phone          |          | description           |          | old_status            |
| password_hash  |          | user_category         |          | new_status            |
| role           |          | predicted_category    |          | note                  |
| created_at     |          | model_score           |          | changed_at            |
| updated_at     |          | latitude, longitude   |          +-----------------------+
+----------------+          | location_text         |
                            | image_path            |          +-----------------------+
                            | extracted_entities    | 1      * |      MODEL_RUNS       |
                            | assistance_needs      |----------|-----------------------|
                            | status                |          | id (PK)               |
                            | priority              |          | report_id (FK)        |
                            | admin_notes           |          | model_version         |
                            | created_at            |          | predicted_label       |
                            +-----------------------+          | model_score           |
                                    | 1                        | created_at            |
                                    |                          +-----------------------+
                                    | *
                        +----------------------------+         +-----------------------+
                        |    DUPLICATE_CANDIDATES    |         |      FACILITIES       |
                        |----------------------------|         |-----------------------|
                        | id (PK)                    |         | id (PK)               |
                        | report_id (FK)             |         | name (Index)          |
                        | candidate_report_id (FK)   |         | category (Index)      |
                        | text_similarity            |         | address               |
                        | distance_km                |         | latitude, longitude   |
                        | time_gap_minutes           |         | source                |
                        | review_status              |         | last_checked_at       |
                        | created_at                 |         +-----------------------+
                        +----------------------------+
```

## Table Specifications

### 1. `users`
- Stores registered citizens, administrators, and simulated emergency authority accounts.
- Password hashes generated with bcrypt.

### 2. `reports`
- Stores incident submissions, coordinates, categories, and AI model predictions.
- Contains JSON structures for extracted entities and boolean flags for assistance needs.

### 3. `facilities`
- Catalogs hospitals, fire stations, police stations, and relief camps.
- Indexed by name and category for fast geospatial lookup.

### 4. `duplicate_candidates`
- Stores candidate pairs identified by the spatiotemporal similarity algorithm.
- Tracks text cosine similarity score, Haversine distance in km, and time gap.

### 5. `status_history`
- Immutable chronological audit trail of all lifecycle status changes.
- Captures who made the change, previous status, updated status, timestamp, and review reason.

### 6. `model_runs`
- Logs model version and predictions for academic experiment reproducibility.
