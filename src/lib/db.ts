import fs from 'fs';
import path from 'path';

export interface Task {
  id: number;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  tags: string[];
  createdAt: string;
  completedAt?: string;
  important: boolean;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'tasks.json');

const DEFAULT_TASKS: Task[] = [
  {
    id: 1,
    title: "Configure mainframe firewall parameters",
    completed: true,
    priority: "high",
    tags: ["security", "system"],
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    completedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    important: true,
  },
  {
    id: 2,
    title: "Optimize glassmorphic particle emitters",
    completed: false,
    priority: "medium",
    tags: ["ui", "design"],
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hrs ago
    important: false,
  },
  {
    id: 3,
    title: "Verify database synchronization scripts",
    completed: false,
    priority: "high",
    tags: ["db", "backend"],
    createdAt: new Date().toISOString(),
    important: true,
  },
  {
    id: 4,
    title: "Calibrate neural interface autocomplete model",
    completed: false,
    priority: "low",
    tags: ["ai", "core"],
    createdAt: new Date().toISOString(),
    important: false,
  }
];

// Ensure database file and directory exist
function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_TASKS, null, 2), 'utf-8');
  }
}

export function getTasks(): Task[] {
  try {
    ensureDb();
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database:", error);
    return [];
  }
}

export function saveTasks(tasks: Task[]): boolean {
  try {
    ensureDb();
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error("Error writing database:", error);
    return false;
  }
}

export function addTask(taskData: Omit<Task, 'id' | 'createdAt' | 'completed'>): Task {
  const tasks = getTasks();
  const nextId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
  
  const newTask: Task = {
    ...taskData,
    id: nextId,
    completed: false,
    createdAt: new Date().toISOString()
  };
  
  tasks.push(newTask);
  saveTasks(tasks);
  return newTask;
}

export function updateTask(id: number, updates: Partial<Omit<Task, 'id' | 'createdAt'>>): Task | null {
  const tasks = getTasks();
  const taskIndex = tasks.findIndex(t => t.id === id);
  if (taskIndex === -1) return null;
  
  const original = tasks[taskIndex];
  
  // Handle auto completedAt
  let completedAt = original.completedAt;
  if (updates.completed !== undefined) {
    if (updates.completed && !original.completed) {
      completedAt = new Date().toISOString();
    } else if (!updates.completed) {
      completedAt = undefined;
    }
  }
  
  const updatedTask: Task = {
    ...original,
    ...updates,
    completedAt
  };
  
  tasks[taskIndex] = updatedTask;
  saveTasks(tasks);
  return updatedTask;
}

export function deleteTask(id: number): boolean {
  const tasks = getTasks();
  const filtered = tasks.filter(t => t.id !== id);
  if (tasks.length === filtered.length) return false;
  
  saveTasks(filtered);
  return true;
}
