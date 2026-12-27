const Project = require('../models/Project');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');

// These handlers run without a login, so they list exactly which fields may
// leave the server. Owner, members, assignees and emails are never included.
const PROJECT_FIELDS = 'name description status createdAt updatedAt';
const TASK_FIELDS = 'title description status priority dueDate project';

function toPublicTask(task) {
  return {
    id: task._id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
  };
}

function toPublicProject(project, tasks) {
  return {
    id: project._id,
    name: project.name,
    description: project.description,
    status: project.status,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    tasks: tasks.map(toPublicTask),
  };
}

// GET /api/public/projects
async function listPublicProjects(req, res) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);

  const filter = { isPublic: true };
  if (req.query.status) filter.status = req.query.status;

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .select(PROJECT_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Project.countDocuments(filter),
  ]);

  // One query for every project's tasks, instead of one query per project.
  const tasks = await Task.find({ project: { $in: projects.map((p) => p._id) } })
    .select(TASK_FIELDS)
    .sort({ createdAt: -1 })
    .lean();

  const tasksByProject = new Map();
  tasks.forEach((task) => {
    const key = String(task.project);
    if (!tasksByProject.has(key)) tasksByProject.set(key, []);
    tasksByProject.get(key).push(task);
  });

  res.json({
    success: true,
    data: projects.map((p) => toPublicProject(p, tasksByProject.get(String(p._id)) || [])),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

// GET /api/public/projects/:id
async function getPublicProject(req, res) {
  const project = await Project.findOne({ _id: req.params.id, isPublic: true })
    .select(PROJECT_FIELDS)
    .lean();

  // A private project gives the same 404 as a missing one, so visitors cannot
  // find out which private ids exist.
  if (!project) throw ApiError.notFound('Project not found');

  const tasks = await Task.find({ project: project._id })
    .select(TASK_FIELDS)
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: toPublicProject(project, tasks) });
}

module.exports = { listPublicProjects, getPublicProject };
