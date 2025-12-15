"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  JourneyCard,
  StatsOverview,
  NewJourneyModal,
} from "@/components/dashboard";

interface Journey {
  id: string;
  topic: string;
  description?: string;
  status: string;
  currentLevel: string;
  progress?: {
    streakDays: number;
    sessionsCount: number;
    totalTimeSpent: number;
  };
  conceptCount?: number;
  masteredCount?: number;
  updatedAt: string;
}

interface ProgressData {
  overallStats: {
    totalJourneys: number;
    activeJourneys: number;
    completedJourneys: number;
    totalTimeSpent: number;
    totalSessions: number;
    totalConceptsLearned: number;
    currentStreak: number;
  };
  journeys: Journey[];
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [data, setData] = useState<ProgressData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchProgress();
    }
  }, [session]);

  const fetchProgress = async () => {
    try {
      const response = await fetch("/api/progress");
      if (response.ok) {
        const progressData = await response.json();
        setData(progressData);
      }
    } catch (error) {
      console.error("Failed to fetch progress:", error);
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

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link
              href="/dashboard"
              className="text-xl font-bold text-gray-900 dark:text-white"
            >
              🎓 Deepwell
            </Link>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600 dark:text-gray-300">
                {session.user?.name || session.user?.email}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back{session.user?.name ? `, ${session.user.name}` : ""}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Continue your learning journey
          </p>
        </div>

        {/* Stats Overview */}
        {data?.overallStats && (
          <div className="mb-8">
            <StatsOverview stats={data.overallStats} />
          </div>
        )}

        {/* Learning Journeys */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Your Learning Journeys
          </h2>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium
                     hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <span>+</span>
            <span>New Journey</span>
          </button>
        </div>

        {data?.journeys && data.journeys.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.journeys.map((journey) => (
              <JourneyCard key={journey.id} journey={journey} />
            ))}
          </div>
        ) : (
          <div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center
                        border border-gray-200 dark:border-gray-700"
          >
            <div className="text-5xl mb-4">🚀</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Start Your First Journey
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
              Pick any topic you want to master, and I&apos;ll create a
              personalized learning path just for you.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium
                       hover:bg-blue-700 transition-colors"
            >
              Create Your First Journey
            </button>
          </div>
        )}

        {/* Quick Start - Try without creating journey */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-8 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold mb-2">
                Just want to explore?
              </h3>
              <p className="text-blue-100 max-w-md">
                Start a quick learning session without creating a journey.
                Perfect for trying out Deepwell.
              </p>
            </div>
            <Link
              href="/learn"
              className="mt-4 md:mt-0 px-6 py-3 bg-white text-blue-600 rounded-lg font-medium
                       hover:bg-gray-100 transition-colors"
            >
              Quick Learn
            </Link>
          </div>
        </div>
      </main>

      {/* New Journey Modal */}
      <NewJourneyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
