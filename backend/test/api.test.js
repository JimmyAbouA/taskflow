// Runs against its own database, which is emptied before and removed after.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/taskflow_test';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');

let server;
let base;
let owner;
let stranger;

async function call(path, { method = 'GET', token, body, headers = {} } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, headers: res.headers, body: await res.json() };
}

async function register(name) {
  const res = await call('/auth/register', {
    method: 'POST',
    body: { name, email: `${name}@example.com`, password: 'password123', role: 'admin' },
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.user.role, 'member', 'role must not be settable at sign-up');
  return res.body.data.token;
}

async function createProject(body, token = owner) {
  const res = await call('/projects', { method: 'POST', token, body });
  assert.equal(res.status, 201);
  return res.body.data;
}

before(async () => {
  await connectDB();
  assert.match(mongoose.connection.name, /test/, 'refusing to wipe a non-test database');
  await mongoose.connection.dropDatabase();
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}/api`;
  owner = await register('owner');
  stranger = await register('stranger');
});

after(async () => {
  if (server) {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
  if (/test/.test(mongoose.connection.name || '')) await mongoose.connection.dropDatabase();
  await disconnectDB();
});

test('login works, and a wrong password is refused', async () => {
  const good = await call('/auth/login', {
    method: 'POST',
    body: { email: 'owner@example.com', password: 'password123' },
  });
  assert.equal(good.status, 200);
  assert.ok(good.body.data.token);
  assert.equal(good.body.data.user.password, undefined);

  const bad = await call('/auth/login', {
    method: 'POST',
    body: { email: 'owner@example.com', password: 'wrong-password' },
  });
  assert.equal(bad.status, 401);
});

test('private routes need a token', async () => {
  assert.equal((await call('/projects')).status, 401);
  assert.equal((await call('/tasks')).status, 401);
  assert.equal((await call('/projects', { token: 'not-a-token' })).status, 401);
});

test('projects are private by default and hidden from the public API', async () => {
  const project = await createProject({ name: 'Secret project' });
  assert.equal(project.isPublic, false);

  assert.equal((await call(`/public/projects/${project._id}`)).status, 404);
  const list = await call('/public/projects');
  assert.ok(!list.body.data.some((p) => p.id === project._id));
});

test('public projects show tasks but no personal data', async () => {
  const project = await createProject({ name: 'Shared project', isPublic: true });
  const task = await call('/tasks', {
    method: 'POST',
    token: owner,
    body: { title: 'Visible task', project: project._id },
  });
  assert.equal(task.status, 201);

  const list = await call('/public/projects');
  const detail = await call(`/public/projects/${project._id}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.data.tasks[0].title, 'Visible task');
  assert.equal(list.body.data.find((p) => p.id === project._id).tasks.length, 1);

  for (const res of [list, detail]) {
    const text = JSON.stringify(res.body);
    assert.ok(!text.includes('@example.com'), 'email leaked');
    assert.ok(!/"(owner|members|assignee)"/.test(text), 'people leaked');
  }
});

test('making a project private hides it again', async () => {
  const project = await createProject({ name: 'Short lived', isPublic: true });
  const patch = await call(`/projects/${project._id}`, {
    method: 'PATCH',
    token: owner,
    body: { isPublic: false },
  });
  assert.equal(patch.status, 200);
  assert.equal((await call(`/public/projects/${project._id}`)).status, 404);
});

test('strangers cannot read, change or delete a project or its tasks', async () => {
  const project = await createProject({ name: 'Owned project', isPublic: true });
  const task = await call('/tasks', {
    method: 'POST',
    token: owner,
    body: { title: 'Owned task', project: project._id },
  });
  const as = { token: stranger };

  assert.equal((await call(`/projects/${project._id}`, as)).status, 403);
  assert.equal(
    (await call(`/projects/${project._id}`, { ...as, method: 'PATCH', body: { name: 'Taken' } })).status,
    403
  );
  assert.equal((await call(`/projects/${project._id}`, { ...as, method: 'DELETE' })).status, 403);
  assert.equal((await call(`/tasks/${task.body.data._id}`, { ...as, method: 'DELETE' })).status, 403);
});

test('deleting a project deletes its tasks', async () => {
  const project = await createProject({ name: 'To delete' });
  const task = await call('/tasks', {
    method: 'POST',
    token: owner,
    body: { title: 'Goes too', project: project._id },
  });
  const removed = await call(`/projects/${project._id}`, { method: 'DELETE', token: owner });
  assert.equal(removed.body.data.deletedTasks, 1);
  assert.equal((await call(`/tasks/${task.body.data._id}`, { token: owner })).status, 404);
});

test('invalid input gives 400', async () => {
  const cases = [{ name: 'x' }, { name: 'Valid name', isPublic: 'yes' }, { name: 'Valid name', status: 'nope' }];
  for (const body of cases) {
    assert.equal((await call('/projects', { method: 'POST', token: owner, body })).status, 400);
  }
  assert.equal((await call('/public/projects/not-an-id')).status, 400);
});

test('only known websites are allowed by CORS', async () => {
  const known = await call('/health', { headers: { Origin: 'http://localhost:5173' } });
  assert.equal(known.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  const unknown = await call('/health', { headers: { Origin: 'https://evil.example' } });
  assert.equal(unknown.headers.get('access-control-allow-origin'), null);
});

test('repeated failed logins are blocked', async () => {
  let status;
  for (let i = 0; i < 25 && status !== 429; i += 1) {
    ({ status } = await call('/auth/login', {
      method: 'POST',
      body: { email: 'nobody@example.com', password: 'wrong-password' },
    }));
  }
  assert.equal(status, 429);
});
