# API Documentation

The ResQMap FastAPI backend exposes RESTful endpoints with interactive Swagger UI documentation at `/api/docs` and ReDoc at `/api/redoc`.

## Authentication Endpoints

### 1. Register User
- **Method**: `POST`
- **Path**: `/api/auth/register`
- **Request Body**:
```json
{
  "full_name": "Citizen User",
  "email": "citizen@example.com",
  "phone": "+91 9876543210",
  "password": "Password123",
  "role": "citizen"
}
```
- **Response**: `201 Created` with JWT access token.

### 2. Login User
- **Method**: `POST`
- **Path**: `/api/auth/login`
- **Request Body**:
```json
{
  "email": "admin@resqmap.org",
  "password": "Admin@123"
}
```
- **Response**: `200 OK` with JWT Bearer token and user profile.

### 3. Current User Profile
- **Method**: `GET`
- **Path**: `/api/auth/me`
- **Headers**: `Authorization: Bearer <TOKEN>`

---

## Report Management Endpoints

### 4. Submit Incident Report
- **Method**: `POST`
- **Path**: `/api/reports`
- **Form Data**:
  - `description`: Text (min 10 characters)
  - `user_category`: `Flood` | `Fire` | `Landslide` | `Storm` | `Other`
  - `latitude`: Float
  - `longitude`: Float
  - `location_text`: Optional landmark text
  - `image`: Optional file upload (JPG/PNG/WEBP)
- **Response**: Full report object with AI predictions and assistance needs.

### 5. List Reports
- **Method**: `GET`
- **Path**: `/api/reports`
- **Query Parameters**: `category`, `status`, `priority`, `search`, `page`, `limit`

### 6. Get Citizen Reports
- **Method**: `GET`
- **Path**: `/api/reports/my`

### 7. Get Report Details
- **Method**: `GET`
- **Path**: `/api/reports/{id}`

### 8. Administrative Review Action
- **Method**: `PATCH`
- **Path**: `/api/reports/{id}/review`
- **Access**: Admin only
- **Body**:
```json
{
  "action": "verify",
  "priority": "High",
  "reason": "Confirmed with municipal ward officer.",
  "admin_notes": "Immediate boat rescue assigned."
}
```

---

## Geospatial Emergency Resource Endpoints

### 9. Get Nearby Recommended Facilities
- **Method**: `GET`
- **Path**: `/api/facilities/nearby`
- **Query Parameters**:
  - `latitude`: Float
  - `longitude`: Float
  - `category`: Optional filter (`Hospital`, `Fire Station`, `Police Station`, `Relief Shelter`)
  - `radius_km`: Search radius in kilometers (default: 25.0)
  - `limit`: Max items (default: 10)

---

## Administrator & Authority Coordination Endpoints

### 10. Admin Dashboard Metrics
- **Method**: `GET`
- **Path**: `/api/admin/dashboard`
- **Access**: Admin only

### 11. Empirical Model Evaluation Report
- **Method**: `GET`
- **Path**: `/api/admin/evaluation`
- **Access**: Admin only

### 12. Simulated Emergency Authority View
- **Method**: `GET`
- **Path**: `/api/authority/dashboard`
- **Access**: Authority or Admin
