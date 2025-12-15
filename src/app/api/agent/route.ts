import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { masterAgent, JourneyContext } from "@/lib/agents";
import { Message } from "@/lib/anthropic";

export async function POST(req: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, journeyId, conversationId } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Build context from journey if provided
    let context: JourneyContext | undefined;
    let conversation;
    let conversationHistory: Message[] = [];

    if (journeyId) {
      const journey = await prisma.learningJourney.findUnique({
        where: { id: journeyId, userId: session.user.id },
        include: { progress: true },
      });

      if (journey) {
        context = {
          topic: journey.topic,
          currentLevel: journey.currentLevel,
          goals: journey.goals,
          strengthAreas: journey.progress?.strengthAreas || [],
          improvementAreas: journey.progress?.improvementAreas || [],
        };
      }

      // Load existing conversation if provided
      if (conversationId) {
        conversation = await prisma.conversation.findUnique({
          where: { id: conversationId, journeyId },
        });
        if (conversation) {
          conversationHistory = (conversation.messages as Message[]) || [];
        }
      }
    }

    // Add user message to history
    conversationHistory.push({ role: "user", content: message });

    // Get response from Master Agent
    const agentResponse = await masterAgent(conversationHistory, context);

    // Add assistant response to history
    conversationHistory.push({
      role: "assistant",
      content: agentResponse.content,
    });

    // Save or update conversation
    if (journeyId) {
      if (conversation) {
        // Update existing conversation
        await prisma.conversation.update({
          where: { id: conversation.id },
          data: {
            messages: conversationHistory,
            learningSignals: agentResponse.learningSignals || {},
            updatedAt: new Date(),
          },
        });
      } else {
        // Create new conversation
        conversation = await prisma.conversation.create({
          data: {
            journeyId,
            messages: conversationHistory,
            learningSignals: agentResponse.learningSignals || {},
            agentType: "master",
          },
        });
      }

      // Update progress tracking
      if (agentResponse.learningSignals) {
        await updateProgress(journeyId, agentResponse.learningSignals);
      }
    }

    return NextResponse.json({
      response: agentResponse.content,
      conversationId: conversation?.id,
      learningSignals: agentResponse.learningSignals,
      suggestedNextAgent: agentResponse.suggestedNextAgent,
    });
  } catch (error) {
    console.error("Agent API error:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}

// Helper to update learning progress
async function updateProgress(
  journeyId: string,
  signals: Record<string, unknown>
) {
  try {
    const existingProgress = await prisma.progressData.findUnique({
      where: { journeyId },
    });

    if (existingProgress) {
      await prisma.progressData.update({
        where: { journeyId },
        data: {
          sessionsCount: { increment: 1 },
          lastActiveDate: new Date(),
          updatedAt: new Date(),
        },
      });
    } else {
      await prisma.progressData.create({
        data: {
          journeyId,
          conceptsMastered: {},
          assessmentScores: {},
          reviewSchedule: {},
          sessionsCount: 1,
          lastActiveDate: new Date(),
          strengthAreas: [],
          improvementAreas: [],
        },
      });
    }
  } catch (error) {
    console.error("Failed to update progress:", error);
  }
}
