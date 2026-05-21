import { NextRequest, NextResponse } from "next/server";
import { getTasks, saveTasks, addTask, Task } from "@/lib/db";

// GET /api/tasks - Get all tasks
export async function GET() {
  try {
    const tasks = getTasks();
    return NextResponse.json({ success: true, tasks }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to load tasks." },
      { status: 500 }
    );
  }
}

// POST /api/tasks - Add a task OR bulk import tasks
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Check if it's a bulk import action
    if (body.action === "import") {
      const importedTasks: Task[] = body.tasks;
      if (!Array.isArray(importedTasks)) {
        return NextResponse.json(
          { success: false, error: "Invalid tasks payload structure." },
          { status: 400 }
        );
      }

      // Validate structure and map items
      const validatedTasks: Task[] = importedTasks.map((t, idx) => ({
        id: typeof t.id === "number" ? t.id : idx + 1,
        title: typeof t.title === "string" ? t.title : "Untitled Task",
        completed: typeof t.completed === "boolean" ? t.completed : false,
        priority: ["low", "medium", "high"].includes(t.priority)
          ? t.priority
          : "medium",
        tags: Array.isArray(t.tags) ? t.tags.map(String) : [],
        createdAt: typeof t.createdAt === "string" ? t.createdAt : new Date().toISOString(),
        completedAt: typeof t.completedAt === "string" ? t.completedAt : undefined,
        important: typeof t.important === "boolean" ? t.important : false,
      }));

      // Find high ID to adjust future auto-increments
      const saved = saveTasks(validatedTasks);
      if (!saved) {
        throw new Error("Disk write failed");
      }
      return NextResponse.json(
        { success: true, count: validatedTasks.length, tasks: validatedTasks },
        { status: 200 }
      );
    }

    // Normal task addition
    const { title, priority, tags, important } = body;
    if (!title || typeof title !== "string") {
      return NextResponse.json(
        { success: false, error: "Task title is required." },
        { status: 400 }
      );
    }

    const newTask = addTask({
      title: title.trim(),
      priority: priority || "medium",
      tags: Array.isArray(tags) ? tags : [],
      important: !!important,
    });

    return NextResponse.json({ success: true, task: newTask }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create or import tasks." },
      { status: 500 }
    );
  }
}
