import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - Get specific journey details
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const journey = await prisma.learningJourney.findUnique({
      where: { id, userId: session.user.id },
      include: {
        progress: true,
        conversations: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        concepts: {
          orderBy: { masteryLevel: "desc" },
        },
      },
    });

    if (!journey) {
      return NextResponse.json(
        { error: "Learning journey not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ journey });
  } catch (error) {
    console.error("Failed to fetch journey:", error);
    return NextResponse.json(
      { error: "Failed to fetch learning journey" },
      { status: 500 }
    );
  }
}

// PATCH - Update journey
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const updates = await req.json();

    // Verify ownership
    const existing = await prisma.learningJourney.findUnique({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Learning journey not found" },
        { status: 404 }
      );
    }

    const journey = await prisma.learningJourney.update({
      where: { id },
      data: {
        ...updates,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ journey });
  } catch (error) {
    console.error("Failed to update journey:", error);
    return NextResponse.json(
      { error: "Failed to update learning journey" },
      { status: 500 }
    );
  }
}

// DELETE - Delete journey
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Verify ownership
    const existing = await prisma.learningJourney.findUnique({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Learning journey not found" },
        { status: 404 }
      );
    }

    await prisma.learningJourney.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Journey deleted successfully" });
  } catch (error) {
    console.error("Failed to delete journey:", error);
    return NextResponse.json(
      { error: "Failed to delete learning journey" },
      { status: 500 }
    );
  }
}
