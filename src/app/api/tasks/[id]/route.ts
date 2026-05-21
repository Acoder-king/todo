import { NextRequest, NextResponse } from "next/server";
import { updateTask, deleteTask } from "@/lib/db";

// PUT /api/tasks/[id] - Update a task
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return NextResponse.json(
        { success: false, error: "Invalid task ID." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const updated = updateTask(numericId, body);

    if (!updated) {
      return NextResponse.json(
        { success: false, error: `Task #${numericId} not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, task: updated }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update task." },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks/[id] - Delete a task
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const numericId = parseInt(id, 10);
    if (isNaN(numericId)) {
      return NextResponse.json(
        { success: false, error: "Invalid task ID." },
        { status: 400 }
      );
    }

    const deleted = deleteTask(numericId);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: `Task #${numericId} not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, message: `Task #${numericId} successfully deleted.` },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete task." },
      { status: 500 }
    );
  }
}
