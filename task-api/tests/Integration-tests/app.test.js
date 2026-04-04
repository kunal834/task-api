
const request = require('supertest');
const app = require('../../src/app');


describe('Task API Integration Tests', () => {
  // Before each test, reset the in-memory tasks to ensure test isolation
  beforeEach(() => {
    const taskService = require('../../src/services/taskService');
    taskService._reset
  });
// Basic test to check if the GET /tasks endpoint returns an array of tasks
test('GET /tasks should return an array of tasks', async () => {
  // Testing with data 
  const res = await request(app).get('/tasks');
  console.log(res.body);
  expect(res.statusCode).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
});

// Get request test to retrieve task statistics and validate the response structure
test('GET /tasks/stats should return task statistics', async () => {
  const res = await request(app).get('/tasks/stats');
  expect(res.statusCode).toBe(200);
  console.log("Task Statistics:", res.body);
});


// Get request test to retrieve tasks with pagination and validate the response structure
test('GET /tasks with pagination should return limited results', async () => {
  // Create 3 tasks first (simplified)
  await request(app).post('/tasks').send({ title: 'T1', status: 'todo' });
  await request(app).post('/tasks').send({ title: 'T2', status: 'todo' });
  await request(app).post('/tasks').send({ title: 'T3', status: 'todo' });

  const res = await request(app).get('/tasks?limit=2&page=1');
  expect(res.statusCode).toBe(200);
  expect(res.body.length).toBe(2); 
});
// Post request test to create a new task and validate the response
test('POST /tasks should create a new task', async () => {
  const newTask = { 
    title: 'Test Task',
    description: 'This is a test task',
    status: 'todo',
    priority: 'medium',
    dueDate: '2024-12-31T23:59:59Z'
  };

  const res = await request(app).post('/tasks').send(newTask);
  expect(res.statusCode).toBe(201);
  expect(res.body).toMatchObject(newTask);
  expect(res.body).toHaveProperty('id');
  console.log(res.body);
});

// Failure case tests For POST /tasks with invalid data
test('POST /tasks should return 400 for invalid data', async () => {
  const invalidTask = { 
    title: '', // Invalid title
    status: 'invalid_status', // Invalid status
    priority: 'invalid_priority', // Invalid priority
    dueDate: 'invalid_date' // Invalid date
  };
  const res = await request(app).post('/tasks').send(invalidTask);
  expect(res.statusCode).toBe(400);
  expect(res.body).toHaveProperty('error');
  console.log(res.body);
});

// PUT API test to update an existing task
test('PUT /tasks/:id should update an existing task', async () => {
  // First, create a task to update
  const newTask = {
    title: 'Task to Update',
    description: 'This task will be updated',
    status: 'todo', 
    priority: 'low',
    dueDate: '2024-12-31T23:59:59Z'
  };

  const res = await request(app).post('/tasks').send(newTask);
  const taskId = res.body.id;
  // Now, update the task
  const updatedData = {
    title: 'Updated Task Title',
    status: 'in_progress',
    priority: 'high'
  };
  const updateRes = await request(app).put(`/tasks/${taskId}`).send(updatedData);
  
  expect(updateRes.statusCode).toBe(200);
});

// Delete API test to remove an existing task and validate the response
test('DELETE /tasks/:id should delete an existing task', async () => {
  // Create a new task
  const task = {
    title: 'Task to Delete',
    description: 'This task will be deleted',
    status: 'todo',
    priority: 'low',
    dueDate: '2024-12-31T23:59:59Z' 
  };
  const res = await request(app).post('/tasks').send(task);
  const taskId = res.body.id;
  console.log("task Id" ,taskId);
  const deleteRes = await request(app).delete(`/tasks/${taskId}`);
  expect(deleteRes.statusCode).toBe(204);
  console.log(`Task deleted with ID: ${taskId}`);
  });

  // Failure case test for DELETE /tasks/:id with non-existent ID
  test('DELETE /tasks/:id should return 404 for non-existent ID', async () => {
  const res = await request(app).delete('/tasks/invalid-id-123');
  expect(res.statusCode).toBe(404);
  expect(res.body).toHaveProperty('error', 'Task not found');
});

  // PATCH API test to mark a task as complete and validate the response
test('PATCH /tasks/:id/complete should mark a task as complete', async () => {
  // Create a new task
  const task = {  
    title: 'Task to Complete',
    description: 'This task will be marked as complete',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2024-12-31T23:59:59Z' 
  };  
  const res = await request(app).post('/tasks').send(task);
  const taskId = res.body.id;
  console.log("task Id" ,taskId);
  const patchRes = await request(app).patch(`/tasks/${taskId}/complete`);
  expect(patchRes.statusCode).toBe(200);
  expect(patchRes.body).toHaveProperty('status', 'done');
  console.log(`Task marked as complete with ID: ${taskId}`);
} );

// Failure case test for PATCH /tasks/:id/complete with non-existent ID
test('PATCH /tasks/:id/complete should return 404 for non-existent ID', async () => {
  const res = await request(app).patch('/tasks/invalid-id-123/complete');
  expect(res.statusCode).toBe(404);
  expect(res.body).toHaveProperty('error', 'Task not found');
});

// Additional test to validate task assignment to a user
test('PATCH /tasks/:id/assign should assign a task to a user', async () => {
  // Create a new task
  const task = {  
    title: 'Task to Assign',
    description: 'This task will be assigned to a user',
    status: 'todo',
    priority: 'medium',
    dueDate: '2024-12-31T23:59:59Z' 
  };  
  const res = await request(app).post('/tasks').send(task);
  const taskId = res.body.id;
  console.log("task Id" ,taskId);  
  const assignee = 'Kunal ';
  const assignRes = await request(app).patch(`/tasks/${taskId}/assign`).send({ assignee });
  console.log("assignRes.body", assignRes.body);
  expect(assignRes.statusCode).toBe(200);
  expect(assignRes.body).toHaveProperty('assignee', assignee);
  console.log(`Task assigned to ${assignee} with ID: ${taskId}`);
});


// Failure case test for PATCH /tasks/:id/assign with non-existent ID
test('PATCH /tasks/:id/assign should return 404 for non-existent ID', async () => {
  const res = await request(app).patch('/tasks/invalid-id-123/assign').send({ assignee: 'Kunal' });
  expect(res.statusCode).toBe(404);
  expect(res.body).toHaveProperty('error', 'Task not found');     
});

// Failure case test for PATCH /tasks/:id/assign with invalid assignee data
test('PATCH /tasks/:id/assign should return 400 for invalid assignee data', async () => {
  // Create a new task
  const task = {  
    title: 'Task to Assign',
    description: 'This task will be assigned to a user',
    status: 'todo',
    priority: 'medium',   
    dueDate: '2024-12-31T23:59:59Z'
  };  
  const res = await request(app).post('/tasks').send(task);
  const taskId = res.body.id;
  console.log("task Id" ,taskId);  
  const assignRes = await request(app).patch(`/tasks/${taskId}/assign`).send({ assignee: '' }); // Invalid assignee
  expect(assignRes.statusCode).toBe(400);
  expect(assignRes.body).toHaveProperty('error', 'Assignee is required'); 
});


});


