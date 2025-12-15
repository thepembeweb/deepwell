"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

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

interface JourneyCardProps {
  journey: Journey;
  index?: number;
}

export function JourneyCard({ journey, index = 0 }: JourneyCardProps) {
  const progressPercentage = journey.conceptCount
    ? Math.round(((journey.masteredCount || 0) / journey.conceptCount) * 100)
    : 0;

  const statusVariant = {
    active: "success" as const,
    paused: "warning" as const,
    completed: "info" as const,
    abandoned: "default" as const,
  };

  const levelConfig = {
    beginner: {
      emoji: "🌱",
      label: "Beginner",
      color: "from-green-400 to-emerald-500",
    },
    intermediate: {
      emoji: "🌿",
      label: "Intermediate",
      color: "from-blue-400 to-indigo-500",
    },
    advanced: {
      emoji: "🌳",
      label: "Advanced",
      color: "from-purple-400 to-pink-500",
    },
  };

  const level =
    levelConfig[journey.currentLevel as keyof typeof levelConfig] ||
    levelConfig.beginner;

  // Calculate the circumference for the progress ring
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (progressPercentage / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="group"
    >
      <Link href={`/learn/${journey.id}`}>
        <div
          className="relative bg-white dark:bg-gray-800 rounded-2xl 
                    transition-all duration-300 p-6 cursor-pointer border border-gray-100 
                    dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600
                    shadow-sm hover:shadow-xl hover:shadow-blue-500/10"
        >
          {/* Gradient accent on hover */}
          <div
            className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/0 to-indigo-500/0 
                         group-hover:from-blue-500/5 group-hover:to-indigo-500/5 transition-all duration-300"
          />

          {/* Header */}
          <div className="relative flex items-start justify-between mb-4">
            <div className="flex-1 pr-4">
              <h3
                className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 
                           dark:group-hover:text-blue-400 transition-colors duration-200"
              >
                {journey.topic}
              </h3>
              {journey.description && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 line-clamp-2">
                  {journey.description}
                </p>
              )}
            </div>

            {/* Progress Ring */}
            {journey.conceptCount !== undefined && journey.conceptCount > 0 && (
              <div className="relative flex-shrink-0">
                <svg className="w-16 h-16 transform -rotate-90">
                  {/* Background circle */}
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="transparent"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  {/* Progress circle */}
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    stroke="url(#progress-gradient)"
                    strokeWidth="4"
                    fill="transparent"
                    strokeLinecap="round"
                    style={{
                      strokeDasharray: circumference,
                      strokeDashoffset: strokeDashoffset,
                      transition: "stroke-dashoffset 0.5s ease-in-out",
                    }}
                  />
                  <defs>
                    <linearGradient
                      id="progress-gradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
                    {progressPercentage}%
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Level and Status */}
          <div className="relative flex items-center gap-3 mb-4">
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r ${level.color} bg-opacity-10`}
            >
              <span className="text-base">{level.emoji}</span>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                {level.label}
              </span>
            </div>
            <Badge
              variant={
                statusVariant[journey.status as keyof typeof statusVariant] ||
                "default"
              }
            >
              {journey.status}
            </Badge>
          </div>

          {/* Stats Footer */}
          <div className="relative flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              {journey.progress?.streakDays !== undefined &&
                journey.progress.streakDays > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">🔥</span>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {journey.progress.streakDays}d
                    </span>
                  </div>
                )}
              {journey.progress?.sessionsCount !== undefined && (
                <div className="flex items-center gap-1.5">
                  <span className="text-base">📖</span>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {journey.progress.sessionsCount} sessions
                  </span>
                </div>
              )}
            </div>

            {/* Continue arrow */}
            <motion.div
              initial={{ x: 0, opacity: 0.5 }}
              whileHover={{ x: 4, opacity: 1 }}
              className="flex items-center text-blue-500"
            >
              <span className="text-sm font-medium mr-1 opacity-0 group-hover:opacity-100 transition-opacity">
                Continue
              </span>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </motion.div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
