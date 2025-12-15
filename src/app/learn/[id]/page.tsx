"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChatInterface } from "@/components/chat";

interface Journey {
  id: string;
  topic: string;
  description?: string;
  currentLevel: string;
  goals: string[];
  status: string;
  progress?: {
    streakDays: number;
    sessionsCount: number;
    totalTimeSpent: number;
  };
  concepts?: Array<{
    name: string;
    masteryLevel: number;
  }>;
  conversations?: Array<{
    id: string;
    title?: string;
    createdAt: string;
  }>;
}

export default function JourneyLearnPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const { data: session, status } = useSession();
  const router = useRouter();
  const [journey, setJourney] = useState<Journey | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchJourney();
    }
  }, [session, resolvedParams.id]);

  const fetchJourney = async () => {
    try {
      const response = await fetch(`/api/journey/${resolvedParams.id}`);
      if (response.ok) {
        const data = await response.json();
        setJourney(data.journey);
      } else if (response.status === 404) {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Failed to fetch journey:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-gray-500 dark:text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!session || !journey) {
    return null;
  }

  const masteredConcepts =
    journey.concepts?.filter((c) => c.masteryLevel >= 70).length || 0;
  const totalConcepts = journey.concepts?.length || 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Sidebar */}
      <aside className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <Link
            href="/dashboard"
            className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white mt-3">
            {journey.topic}
          </h1>
          {journey.description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
              {journey.description}
            </p>
          )}
        </div>

        {/* Progress */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Progress
          </h3>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
              <div className="text-xl font-bold text-gray-900 dark:text-white">
                {journey.progress?.streakDays || 0}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Day Streak
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
              <div className="text-xl font-bold text-gray-900 dark:text-white">
                {journey.progress?.sessionsCount || 0}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Sessions
              </div>
            </div>
          </div>

          {/* Concepts Progress */}
          {totalConcepts > 0 && (
            <div>
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                <span>Concepts Mastered</span>
                <span>
                  {masteredConcepts} / {totalConcepts}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${(masteredConcepts / totalConcepts) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Goals */}
        {journey.goals && journey.goals.length > 0 && (
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Learning Goals
            </h3>
            <ul className="space-y-2">
              {journey.goals.map((goal, index) => (
                <li
                  key={index}
                  className="flex items-start text-sm text-gray-600 dark:text-gray-400"
                >
                  <span className="mr-2">🎯</span>
                  {goal}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recent Concepts */}
        {journey.concepts && journey.concepts.length > 0 && (
          <div className="p-4 flex-1 overflow-y-auto">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Concepts Covered
            </h3>
            <ul className="space-y-2">
              {journey.concepts.slice(0, 10).map((concept, index) => (
                <li
                  key={index}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-gray-600 dark:text-gray-400">
                    {concept.name}
                  </span>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${
                          concept.masteryLevel >= 70
                            ? "bg-green-500"
                            : concept.masteryLevel >= 40
                            ? "bg-yellow-500"
                            : "bg-red-500"
                        }`}
                        style={{ width: `${concept.masteryLevel}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-8">
                      {Math.round(concept.masteryLevel)}%
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      {/* Chat Area */}
      <main className="flex-1 flex flex-col">
        {/* Top bar */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                Level: {journey.currentLevel}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  journey.status === "active"
                    ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                    : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                }`}
              >
                {journey.status}
              </span>
            </div>
          </div>
        </div>

        {/* Chat Interface */}
        <div className="flex-1 p-4">
          <div className="h-full">
            <ChatInterface journeyId={journey.id} topic={journey.topic} />
          </div>
        </div>
      </main>
    </div>
  );
}
