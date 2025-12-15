import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - Get progress for a journey or overall user progress
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const journeyId = searchParams.get("journeyId");

    if (journeyId) {
      // Get specific journey progress
      const progress = await prisma.progressData.findUnique({
        where: { journeyId },
        include: {
          journey: {
            include: {
              concepts: true,
            },
          },
        },
      });

      if (!progress || progress.journey.userId !== session.user.id) {
        return NextResponse.json(
          { error: "Progress data not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ progress });
    }

    // Get overall user progress across all journeys
    const journeys = await prisma.learningJourney.findMany({
      where: { userId: session.user.id },
      include: {
        progress: true,
        concepts: true,
      },
    });

    const overallStats = {
      totalJourneys: journeys.length,
      activeJourneys: journeys.filter((j) => j.status === "active").length,
      completedJourneys: journeys.filter((j) => j.status === "completed")
        .length,
      totalTimeSpent: journeys.reduce(
        (acc, j) => acc + (j.progress?.totalTimeSpent || 0),
        0
      ),
      totalSessions: journeys.reduce(
        (acc, j) => acc + (j.progress?.sessionsCount || 0),
        0
      ),
      totalConceptsLearned: journeys.reduce(
        (acc, j) => acc + j.concepts.filter((c) => c.masteryLevel >= 70).length,
        0
      ),
      currentStreak: calculateStreak(journeys),
    };

    return NextResponse.json({
      overallStats,
      journeys: journeys.map((j) => ({
        id: j.id,
        topic: j.topic,
        status: j.status,
        progress: j.progress,
        conceptCount: j.concepts.length,
        masteredCount: j.concepts.filter((c) => c.masteryLevel >= 70).length,
      })),
    });
  } catch (error) {
    console.error("Failed to fetch progress:", error);
    return NextResponse.json(
      { error: "Failed to fetch progress data" },
      { status: 500 }
    );
  }
}

// POST - Update progress (e.g., after completing a session)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { journeyId, timeSpent, conceptsUpdated } = await req.json();

    if (!journeyId) {
      return NextResponse.json(
        { error: "Journey ID is required" },
        { status: 400 }
      );
    }

    // Verify ownership
    const journey = await prisma.learningJourney.findUnique({
      where: { id: journeyId, userId: session.user.id },
    });

    if (!journey) {
      return NextResponse.json(
        { error: "Learning journey not found" },
        { status: 404 }
      );
    }

    // Update progress
    const progress = await prisma.progressData.upsert({
      where: { journeyId },
      update: {
        totalTimeSpent: { increment: timeSpent || 0 },
        sessionsCount: { increment: 1 },
        lastActiveDate: new Date(),
        streakDays: await calculateNewStreak(journeyId),
      },
      create: {
        journeyId,
        totalTimeSpent: timeSpent || 0,
        sessionsCount: 1,
        lastActiveDate: new Date(),
        conceptsMastered: {},
        assessmentScores: {},
        reviewSchedule: {},
        strengthAreas: [],
        improvementAreas: [],
      },
    });

    // Update individual concepts if provided
    if (conceptsUpdated && Array.isArray(conceptsUpdated)) {
      for (const concept of conceptsUpdated) {
        await prisma.concept.upsert({
          where: {
            journeyId_name: {
              journeyId,
              name: concept.name,
            },
          },
          update: {
            masteryLevel: concept.masteryLevel,
            lastReviewed: new Date(),
            reviewCount: { increment: 1 },
          },
          create: {
            journeyId,
            name: concept.name,
            masteryLevel: concept.masteryLevel || 0,
            category: concept.category,
          },
        });
      }
    }

    return NextResponse.json({ progress });
  } catch (error) {
    console.error("Failed to update progress:", error);
    return NextResponse.json(
      { error: "Failed to update progress" },
      { status: 500 }
    );
  }
}

// Helper to calculate streak days
function calculateStreak(
  journeys: Array<{
    progress: { lastActiveDate: Date; streakDays: number } | null;
  }>
): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let maxStreak = 0;

  for (const journey of journeys) {
    if (journey.progress) {
      const lastActive = new Date(journey.progress.lastActiveDate);
      lastActive.setHours(0, 0, 0, 0);

      if (lastActive >= yesterday) {
        maxStreak = Math.max(maxStreak, journey.progress.streakDays);
      }
    }
  }

  return maxStreak;
}

// Helper to calculate new streak for a journey
async function calculateNewStreak(journeyId: string): Promise<number> {
  const progress = await prisma.progressData.findUnique({
    where: { journeyId },
  });

  if (!progress) return 1;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastActive = new Date(progress.lastActiveDate);
  lastActive.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (lastActive.getTime() === today.getTime()) {
    // Already active today
    return progress.streakDays;
  } else if (lastActive.getTime() === yesterday.getTime()) {
    // Continuing streak
    return progress.streakDays + 1;
  } else {
    // Streak broken
    return 1;
  }
}
