"use client";

import { motion } from "framer-motion";

interface StatsOverviewProps {
  stats: {
    totalJourneys: number;
    activeJourneys: number;
    completedJourneys: number;
    totalTimeSpent: number;
    totalSessions: number;
    totalConceptsLearned: number;
    currentStreak: number;
  };
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

export function StatsOverview({ stats }: StatsOverviewProps) {
  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const statCards = [
    {
      label: "Current Streak",
      value: stats.currentStreak,
      suffix: " days",
      emoji: "🔥",
      color: "from-orange-500 to-red-500",
      bgLight: "bg-orange-50",
      bgDark: "dark:bg-orange-950/30",
    },
    {
      label: "Active Journeys",
      value: stats.activeJourneys,
      suffix: "",
      emoji: "📚",
      color: "from-blue-500 to-indigo-500",
      bgLight: "bg-blue-50",
      bgDark: "dark:bg-blue-950/30",
    },
    {
      label: "Concepts Mastered",
      value: stats.totalConceptsLearned,
      suffix: "",
      emoji: "🧠",
      color: "from-purple-500 to-pink-500",
      bgLight: "bg-purple-50",
      bgDark: "dark:bg-purple-950/30",
    },
    {
      label: "Total Time",
      value: formatTime(stats.totalTimeSpent),
      suffix: "",
      emoji: "⏱️",
      color: "from-emerald-500 to-teal-500",
      bgLight: "bg-emerald-50",
      bgDark: "dark:bg-emerald-950/30",
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 md:grid-cols-4 gap-4"
    >
      {statCards.map((stat) => (
        <motion.div
          key={stat.label}
          variants={itemVariants}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className={`relative overflow-hidden ${stat.bgLight} ${stat.bgDark} rounded-2xl p-5 
                     border border-gray-100 dark:border-gray-800
                     shadow-sm hover:shadow-md transition-shadow duration-300`}
        >
          {/* Gradient orb */}
          <div
            className={`absolute -top-4 -right-4 w-16 h-16 rounded-full bg-gradient-to-br ${stat.color} opacity-20 blur-xl`}
          />

          {/* Emoji icon with gradient background */}
          <div
            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} 
                       flex items-center justify-center text-xl shadow-lg mb-3`}
          >
            {stat.emoji}
          </div>

          {/* Value */}
          <div className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
            {typeof stat.value === "number" ? (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                {stat.value}
              </motion.span>
            ) : (
              stat.value
            )}
            {stat.suffix && (
              <span className="text-lg font-medium text-gray-500 dark:text-gray-400">
                {stat.suffix}
              </span>
            )}
          </div>

          {/* Label */}
          <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1">
            {stat.label}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
