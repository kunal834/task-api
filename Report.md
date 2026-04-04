# Task Manager API — Testing, Bug Fix & Feature Implementation Report


---

#  1. Testing Strategy

A layered testing approach was used to ensure both correctness of logic and API behavior.

## 🔹 Unit Tests (Service Layer)

Unit tests were written for `taskService.js` to validate business logic independently of the API.

### Covered Functions:

* Task creation
* Task retrieval (all, by status, by ID)
* Task update & deletion
* Task completion
* Task statistics
* Task assignment (new feature)

### Edge Cases Tested:

* Non-existent task IDs
* Empty dataset scenarios
* Status-based filtering correctness
* Overwriting existing values (e.g., reassignment)

---

## Integration Tests (API Layer)

Integration tests were written using **Supertest** to verify the full request-response cycle.

### Covered Endpoints:

* `GET /tasks`
* `GET /tasks?status=...`
* `GET /tasks?page=&limit=`
* `POST /tasks`
* `PUT /tasks/:id`
* `DELETE /tasks/:id`
* `PATCH /tasks/:id/complete`
* `GET /tasks/stats`
* `PATCH /tasks/:id/assign` (new feature)

### Test Coverage:

*  Happy paths (200 / 201 responses)
* Failure cases (400 / 404 responses)
*  Edge cases (invalid inputs, missing fields)

---

##  Coverage

Achieved **80%+ test coverage** by ensuring:

* All major code paths are executed
* Both success and failure scenarios are tested

---

# 2. Bug Report

##  Bug: Filtering and Pagination Conflict

### Expected Behavior

Request:

```
GET /tasks?status=todo&limit=2
```

→ Should return **only 2 tasks** with status `"todo"`

---

### Actual Behavior

→ Returned **all tasks** with status `"todo"`
→ `limit` and `page` parameters were ignored

---

### How It Was Discovered

* Identified via integration testing using Supertest
* Test expected 2 items but received full dataset

---

### Root Cause

The route used **early return logic**:

```js
if (status) {
  return res.json(filteredTasks);
}
```

This prevented pagination logic from executing when `status` was present.

---

### Fix Implemented

Refactored the route into a **sequential processing pipeline**:

1. Fetch base dataset (filtered or full)
2. Apply pagination on that dataset
3. Return response once

### Updated Logic Flow:

```js
let tasks = status ? getByStatus(status) : getAll();

if (pagination requested) {
  tasks = paginate(tasks);
}

res.json(tasks);
```

---

### Impact

* Ensures correct behavior when combining filters + pagination
* Improves API reliability and predictability

---

# 3. Improvements & Refactoring

###  Code Quality Improvements

* Centralized response handling
* Improved readability with linear logic flow

---

###  Pagination Improvements

* Added default values:

  * `page = 1`
  * `limit = 10`
* Used `parseInt` to avoid type issues
* Ensured correct slicing logic

---

###  Data Handling Improvements

* Ensured filtering happens before pagination
* Prevented incorrect dataset slicing

---

#  4. New Feature: Task Assignment

##  Endpoint

```
PATCH /tasks/:id/assign
```

### Request Body:

```json
{
  "assignee": "string"
}
```

---

## Behavior

* Assigns a task to a user
* Stores `assignee` field in the task object
* Returns updated task
* Returns `404` if task does not exist

---

## Validation Rules

* `assignee` must be:

  * Present in request body
  * A string
  * Non-empty after trimming

### Invalid Cases:

* Missing `assignee` → `400 Bad Request`
* Empty string (`""`) → `400 Bad Request`
* Whitespace-only → `400 Bad Request`

---

## Reassignment Behavior

* Reassignment is **allowed**
* New value overwrites existing `assignee`

---

## Implementation Details

* Added `assignTask()` in service layer
* Added new route handler in API
* Maintained separation of concerns:

  * Validation → Route layer
  * Logic → Service layer

---

##  Tests for New Feature

### Integration Tests:

* Assign task successfully
* Return `404` for invalid task ID
* Return `400` for invalid input
* Overwrite existing assignee

### Unit Tests:

* Verify assignment logic
* Verify behavior for non-existent task
* Verify reassignment behavior

---

# 5. What I Would Test Next

Given more time, I would expand testing to include:

* Concurrency scenarios (multiple updates)
* Strict validation for enums (status, priority)
* Large dataset performance (pagination efficiency)
* Date validation (invalid dueDate formats)
* Authorization & ownership (who can modify tasks)

---


# Questions Before Production

Before shipping this API, I would clarify:

* Should task reassignment be restricted?
* Should authentication/authorization be added?
* What are expected limits for pagination?
* Should due dates be strictly validated?
* Is persistent storage (DB) required instead of in-memory?

---

