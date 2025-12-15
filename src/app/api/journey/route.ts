import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - List user's learning journeys
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const journeys = await prisma.learningJourney.findMany({
      where: { userId: session.user.id },
      include: {
        progress: true,
        _count: {
          select: { conversations: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ journeys });
  } catch (error) {
    console.error("Failed to fetch journeys:", error);
    return NextResponse.json(
      { error: "Failed to fetch learning journeys" },
      { status: 500 }
    );
  }
}

// POST - Create a new learning journey
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { topic, description, goals, targetDate, currentLevel } =
      await req.json();

    if (!topic) {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    const journey = await prisma.learningJourney.create({
      data: {
        userId: session.user.id,
        topic,
        description,
        goals: goals || [],
        targetDate: targetDate ? new Date(targetDate) : null,
        currentLevel: currentLevel || "beginner",
        roadmap: {
          modules: [],
          currentModuleIndex: 0,
        },
      },
    });

    // Create initial progress data
    await prisma.progressData.create({
      data: {
        journeyId: journey.id,
        conceptsMastered: {},
        assessmentScores: {},
        reviewSchedule: {},
        strengthAreas: [],
        improvementAreas: [],
      },
    });

    return NextResponse.json({ journey }, { status: 201 });
  } catch (error) {
    console.error("Failed to create journey:", error);
    return NextResponse.json(
      { error: "Failed to create learning journey" },
      { status: 500 }
    );
  }
}
