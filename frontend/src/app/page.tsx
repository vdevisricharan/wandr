"use client";

import Link from "next/link";
import { Map, Calendar, Sun } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white">
      <nav className="bg-white dark:bg-zinc-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <img src="/logo.svg" alt="Wandr logo" className="h-8 w-8" />
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Wandr</span>
            </div>
            <div className="space-x-4">
              <Link href="/login" className="text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white font-medium">
                Login
              </Link>
              <Link href="/register" className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
            Your Personal AI <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Travel Planner</span>
          </h1>
          <p className="mt-4 text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Generate custom, day-by-day itineraries, estimate budgets, and get smart packing lists based on the weather. All powered by AI.
          </p>
          <div className="mt-10">
            <Link href="/register" className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-full text-white bg-blue-600 hover:bg-blue-700 md:py-4 md:text-lg md:px-10 shadow-lg hover:shadow-xl transition-all">
              Start Planning for Free
            </Link>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-800 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="p-6">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-md bg-blue-100 text-blue-600 mb-4">
                  <Map className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Smart Itineraries</h3>
                <p className="mt-2 text-gray-500 dark:text-gray-400">Day-by-day plans tailored to your interests and budget.</p>
              </div>
              <div className="p-6">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-md bg-purple-100 text-purple-600 mb-4">
                  <Calendar className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Fully Editable</h3>
                <p className="mt-2 text-gray-500 dark:text-gray-400">Don't like an activity? Ask the AI to regenerate specific days.</p>
              </div>
              <div className="p-6">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-md bg-orange-100 text-orange-600 mb-4">
                  <Sun className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Weather-Aware Packing</h3>
                <p className="mt-2 text-gray-500 dark:text-gray-400">Never forget your umbrella or sunscreen with our smart checklists.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
