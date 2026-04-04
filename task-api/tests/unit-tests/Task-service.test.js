const taskService = require('../../src/services/taskService');

describe('Task Service ', () => {
 

  beforeEach(() => {
    taskService._reset();
  });


  // create + getall
  test('should create tasks and return all tasks', () => {
    const t1 = taskService.create({ title: 'Task 1' });
    const t2 = taskService.create({ title: 'Task 2' });

    const all = taskService.getAll();

    expect(all).toHaveLength(2);
    expect(all).toEqual(expect.arrayContaining([t1, t2]));
  });

// Create Failure test 
test('should allow task without title', () => {
  const task = taskService.create({});

  expect(task.title).toBeUndefined();
});


  // Find by id test 
  test('should find task by id', () => {
    const task = taskService.create({ title: 'Find me' });
    const found = taskService.findById(task.id)
    expect(found).toMatchObject({
      id: task.id,
      title: 'Find me'
    });
  });
  // Find by id failure test

  test('should return undefined for invalid id', () => {
    expect(taskService.findById('wrong-id')).toBeUndefined();
  });

  
  // Update test 
  test('should update a task', () => {
    const task = taskService.create({ title: 'Old Title' });

    const updated = taskService.update(task.id, { title: 'New Title' });

    expect(updated.title).toBe('New Title');
  });

  test('should return null if update fails', () => {
    const result = taskService.update('invalid', { title: 'X' });
    expect(result).toBeNull();
  });

  
  // Remove task test
  test('should delete a task', () => {
    const task = taskService.create({ title: 'Delete me' });

    const result = taskService.remove(task.id);

    expect(result).toBe(true);
    expect(taskService.findById(task.id)).toBeUndefined();
  });
  
  // Remove task Failure est
  test('should return false if task not found for delete', () => {
  const result = taskService.remove('wrong-id');
  expect(result).toBe(false);
});

  // Completed Task test
  test('should mark task as completed', () => {
    const task = taskService.create({ title: 'Complete me' });

    const completed = taskService.completeTask(task.id);

    expect(completed).toMatchObject({
      status: 'done',
      priority: 'medium',
      completedAt: expect.any(String)
    });
  });
  
  // Completed Task Failure test
  test('should return null if task not found for completeTask', () => {
  const result = taskService.completeTask('wrong-id');
  expect(result).toBeNull();
});
  
  // Tasks Get by status
  test('should filter tasks by status', () => {
    taskService.create({ title: 'A', status: 'todo' });
    taskService.create({ title: 'B', status: 'in_progress' });

    const result = taskService.getByStatus('todo');

    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('todo');
  });
  
  // Tasks Get by status For partial match
  test('should support partial status match', () => {
  taskService.create({ title: 'A', status: 'in_progress' });

  const result = taskService.getByStatus('prog');

  expect(result).toHaveLength(1);
});
  
  // Pagination test 
  test('should paginate tasks correctly', () => {
    taskService.create({ title: 'A' });
    taskService.create({ title: 'B' });
    taskService.create({ title: 'C' });

    const page0 = taskService.getPaginated(0, 2);

    expect(page0).toHaveLength(2);
  });

  // Pagination edge case test
  test('should return empty array if page exceeds data', () => {
  taskService.create({ title: 'A' });

  const result = taskService.getPaginated(5, 2);

  expect(result).toEqual([]);
});
  
  // Stats test
  test('should return correct stats', () => {
    taskService.create({ title: 'A', status: 'todo' });
    taskService.create({ title: 'B', status: 'in_progress' });
    taskService.create({ title: 'C', status: 'done' });

    const stats = taskService.getStats();

    expect(stats).toEqual({
      todo: 1,
      in_progress: 1,
      done: 1,
      overdue: 0
    });
  });

 
  // Reset test
  test('should reset all tasks', () => {
    taskService.create({ title: 'A' });

    taskService._reset();

    expect(taskService.getAll()).toEqual([]);
  });

  // Overdue tasks test
 test('should count overdue tasks correctly', () => {
  const pastDate = new Date(Date.now() - 10000).toISOString();

  taskService.create({ title: 'Late Task', dueDate: pastDate, status: 'todo' });

  const stats = taskService.getStats();

  expect(stats.overdue).toBe(1);


  // Task assignment test
  
});
test('should assign task correctly', () => {
  const task = taskService.create({ title: 'Test Task' });

  const updated = taskService.assignTask(task.id, 'Kunal');

  expect(updated.assignee).toBe('Kunal');
});

// Test for task assignment and reassignment
test('should overwrite existing assignee', () => {
  const task = taskService.create({ title: 'Test Task' });

  taskService.assignTask(task.id, 'Kunal');
  const updated = taskService.assignTask(task.id, 'Rahul');

  expect(updated.assignee).toBe('Rahul');
});

//Failure case test for task assignment with invalid ID
test('should return null when assigning task with invalid ID', () => {  
  const result = taskService.assignTask('invalid-id', 'Kunal');
  expect(result).toBeNull();   
});


});