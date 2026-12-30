# Lovable Clone — Frontend API Integration Documentation

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS 4 · Spring Boot Microservices

**API Gateway:** `http://localhost:8080`

## 1. Environment configuration

Create `.env.development`:

```env
VITE_API_URL=http://localhost:8080
```

Create `.env.production`:

```env
VITE_API_URL=https://your-api-domain.com
```

Do not hardcode API domains in application code or Docker build configuration.

All requests should go through the API Gateway.

## 2. Authentication

All protected API requests use:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Login

`POST /api/v1/account/auth/login`

Request:

```json
{
  "username": "user@example.com",
  "password": "password"
}
```

Expected response contract:

```json
{
  "token": "<jwt>",
  "user": {
    "id": 1,
    "username": "user@example.com",
    "name": "Mahesh"
  }
}
```

### Signup

`POST /api/v1/account/auth/signup`

Request:

```json
{
  "name": "Mahesh",
  "username": "user@example.com",
  "password": "password"
}
```

Expected response: JWT token and user details.

Frontend responsibilities:

- Validate credentials.
- Store authentication state.
- Attach JWT to protected requests.
- Handle HTTP 401 globally.
- Redirect unauthenticated users to login.

## 3. Project management — Workspace Service

All endpoints require authentication.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/workspace/projects` | List projects |
| POST | `/api/v1/workspace/projects` | Create project |
| GET | `/api/v1/workspace/projects/{projectId}` | Get project |
| PATCH | `/api/v1/workspace/projects/{projectId}` | Rename project |
| DELETE | `/api/v1/workspace/projects/{projectId}` | Delete project |

### Create project

```http
POST /api/v1/workspace/projects
```

```json
{
  "name": "My AI Application"
}
```

### Rename project

```http
PATCH /api/v1/workspace/projects/101
```

```json
{
  "name": "Updated Application"
}
```

### Project response

```json
{
  "id": 101,
  "name": "My AI Application",
  "role": "OWNER",
  "createdAt": "2026-12-30T10:00:00"
}
```

Roles:

- OWNER
- EDITOR
- VIEWER

## 4. File management — Workspace Service

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/workspace/projects/{id}/files` | Get file tree |
| GET | `/api/v1/workspace/projects/{id}/files/content?path={path}` | Read file |
| GET | `/api/v1/workspace/projects/{id}/files/download-zip` | Download project |

### Get files

```http
GET /api/v1/workspace/projects/101/files
```

Expected response contract:

```json
{
  "files": [
    {
      "path": "src/App.tsx"
    },
    {
      "path": "src/components/Navbar.tsx"
    },
    {
      "path": "src/index.css"
    }
  ]
}
```

The frontend converts these flat paths into a recursive file tree.

### Read file content

```http
GET /api/v1/workspace/projects/101/files/content?path=src%2FApp.tsx
```

Expected response:

```json
{
  "content": "import React from 'react';"
}
```

### Additional endpoints to implement

These are recommended extensions, not currently implemented in your API client.

| Method | Proposed endpoint | Purpose |
|---|---|---|
| PUT | `/api/v1/workspace/projects/{id}/files/content` | Update file |
| POST | `/api/v1/workspace/projects/{id}/files` | Create file |
| DELETE | `/api/v1/workspace/projects/{id}/files?path={path}` | Delete file |

Example update request:

```json
{
  "path": "src/App.tsx",
  "content": "export default function App() {}"
}
```

All file operations must validate project permissions and paths on the backend.

## 5. AI Chat — Intelligence Service

### Get chat history

```http
GET /api/v1/intelligence/chat/projects/{projectId}
```

Expected response contract:

```json
[
  {
    "id": 1,
    "role": "USER",
    "content": "Create a dashboard",
    "createdAt": "2026-12-30T10:00:00",
    "events": []
  },
  {
    "id": 2,
    "role": "ASSISTANT",
    "content": "",
    "createdAt": "2026-12-30T10:00:10",
    "events": [
      {
        "type": "THOUGHT",
        "content": "Thought for 10s",
        "sequenceOrder": 0
      },
      {
        "type": "FILE_EDIT",
        "content": "File content",
        "filePath": "src/App.tsx",
        "sequenceOrder": 1
      }
    ]
  }
]
```

### Stream AI response

```http
POST /api/v1/intelligence/chat/stream
Content-Type: application/json
Accept: text/event-stream
Authorization: Bearer <JWT>
```

Request:

```json
{
  "message": "Create a React dashboard",
  "projectId": 101
}
```

Expected SSE event format:

```text
data: {"text":"Generating "}
 
data: {"text":"your dashboard"}

data: {"text":" now"}

```

End of stream:

```text
data: [DONE]

```

The actual Spring WebFlux serializer must be verified against this format.

Frontend streaming responsibilities:

1. Send the prompt.
2. Read the response stream.
3. Parse SSE events.
4. Append text chunks to the assistant message.
5. Detect file-related events.
6. Update the workspace UI.
7. Handle stream cancellation.
8. Refresh persisted file state.
9. Reload chat history when appropriate.

## 6. Deployment — Workspace Service

```http
POST /api/v1/workspace/projects/{projectId}/deploy
```

Expected response:

```json
{
  "previewUrl": "https://preview.example.com"
}
```

Frontend responsibilities:

- Display deployment progress.
- Store the preview URL.
- Refresh the preview iframe.
- Handle deployment errors.

## 7. Project sharing — Workspace Service

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/workspace/projects/{id}/members` | List members |
| POST | `/api/v1/workspace/projects/{id}/members` | Invite member |
| PATCH | `/api/v1/workspace/projects/{id}/members/{userId}` | Update role |
| DELETE | `/api/v1/workspace/projects/{id}/members/{userId}` | Remove member |

Invite request:

```json
{
  "username": "developer@example.com",
  "role": "EDITOR"
}
```

Role update:

```json
{
  "role": "VIEWER"
}
```

## 8. Global API error handling

Use a common API client for:

- JWT attachment.
- JSON serialization.
- Response deserialization.
- Error parsing.
- Unauthorized session handling.
- Network failures.

Recommended error structure:

```json
{
  "code": "PROJECT_NOT_FOUND",
  "message": "Project does not exist",
  "httpStatus": 404,
  "timestamp": "2026-12-30T10:00:00"
}
```

Recommended status handling:

| Status | Frontend behavior |
|---|---|
| 400 | Show validation error |
| 401 | Clear session and redirect to login |
| 403 | Show permission denied |
| 404 | Show resource not found |
| 409 | Handle conflict |
| 429 | Handle rate limiting |
| 500 | Show server error |

## 9. Frontend feature ownership

| Feature | Backend service | Frontend module |
|---|---|---|
| Login / Signup | Account | Auth |
| User details | Account | Auth |
| Project CRUD | Workspace | Projects |
| File tree | Workspace | File Explorer |
| File content | Workspace | Code Editor |
| AI generation | Intelligence | Chat |
| Chat history | Intelligence | Chat |
| AI streaming | Intelligence | SSE Client |
| File storage | Workspace | Workspace refresh |
| Project sharing | Workspace | Share Dialog |
| Deployment | Workspace | Preview |

## 10. Important integration rules

1. Never call microservices directly from the browser.
2. Never expose OpenRouter API keys in the frontend.
3. Never trust client-side project roles as authorization.
4. Validate permissions on every backend operation.
5. Use strongly typed DTOs for every API response.
6. Do not silently convert API failures into empty data.
7. Do not consider Kafka file storage complete until persistence is confirmed.
8. Keep the frontend state synchronized with backend state.
9. Support stream cancellation and component unmounting.
10. Keep local demo projects separate from real backend projects.

---

**Integration objective:** The backend remains the source of truth for users, projects, files, chat history, permissions, and deployments. The frontend owns presentation, temporary interaction state, and streaming display.