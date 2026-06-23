const request = require('supertest');
const app = require('../app');
const { sequelize, initDb } = require('../config/db');
const User = require('../models/User');
const Task = require('../models/Task');

// Set node environment to test explicitly
process.env.NODE_ENV = 'test';

describe('Mini Project Management Portal REST APIs', () => {
  let authToken = '';
  let taskId = null;

  beforeAll(async () => {
    // 1. Initialize the test database
    await initDb();
    // 2. Sync database schema with force=true to get fresh tables
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    // Clean up connection
    await sequelize.close();
  });

  // --- Auth APIs Tests ---
  describe('Authentication Endpoints', () => {
    it('should successfully register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test Developer',
          email: 'testdev@example.com',
          password: 'securepassword123'
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.name).toBe('Test Developer');
      expect(res.body.email).toBe('testdev@example.com');
      
      // Save token for subsequent requests
      authToken = res.body.token;
    });

    it('should fail registration if email already exists', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Another Dev',
          email: 'testdev@example.com',
          password: 'password123'
        });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message');
    });

    it('should successfully log in the registered user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'testdev@example.com',
          password: 'securepassword123'
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.name).toBe('Test Developer');
    });

    it('should fail login with incorrect password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'testdev@example.com',
          password: 'wrongpassword'
        });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message');
    });
  });

  // --- Protected Task APIs Tests ---
  describe('Task Management Endpoints', () => {
    it('should reject task creation without auth token', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({
          title: 'Unauthenticated Task',
          description: 'This is a description that is at least twenty characters long.',
          status: 'Pending'
        });

      expect(res.status).toBe(401);
    });

    it('should fail task creation if description is less than 20 characters', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Short Desc Task',
          description: 'Too short',
          status: 'Pending'
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('at least 20 characters');
    });

    it('should successfully create a new task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Implement Unit Tests',
          description: 'Write robust backend API tests using Jest and Supertest framework.',
          status: 'In Progress'
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.title).toBe('Implement Unit Tests');
      expect(res.body.status).toBe('In Progress');
      
      taskId = res.body.id;
    });

    it('should fetch all tasks with stats and pagination', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('tasks');
      expect(res.body).toHaveProperty('stats');
      expect(res.body).toHaveProperty('pagination');
      
      expect(res.body.tasks.length).toBe(1);
      expect(res.body.stats.total).toBe(1);
      expect(res.body.stats.inProgress).toBe(1);
      expect(res.body.stats.completed).toBe(0);
    });

    it('should successfully update task status', async () => {
      const res = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          status: 'Completed'
        });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('Completed');
    });

    it('should successfully delete a task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Task deleted successfully');

      // Verify deletion from tasks list
      const checkRes = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(checkRes.body.tasks.length).toBe(0);
      expect(checkRes.body.stats.total).toBe(0);
    });
  });
});
