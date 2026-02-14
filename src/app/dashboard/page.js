'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

export default function Dashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [workspace, setWorkspace] = useState(null);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        bookings: { today: 0, upcoming: 0, completed: 0, noShow: 0 },
        conversations: { new: 0, ongoing: 0, unanswered: 0 },
        forms: { pending: 0, overdue: 0, completed: 0 },
        inventory: { lowStock: 0, critical: 0 },
        alerts: []
    });

    useEffect(() => {
        if (status === 'loading') return;

        if (!session) {
            router.push('/auth/signin');
            return;
        }

        fetchWorkspace();
        fetchDashboardStats();
    }, [session, status, router]);

    const fetchWorkspace = async () => {
        try {
            const res = await fetch('/api/workspace');
            const data = await res.json();

            if (!data.workspace) {
                router.push('/onboarding');
            } else {
                setWorkspace(data.workspace);
            }
        } catch (err) {
            console.error('Error fetching workspace:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchDashboardStats = async () => {
        try {
            const res = await fetch('/api/dashboard/stats');
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (err) {
            console.error('Error fetching stats:', err);
        }
    };

    if (loading || status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <DashboardLayout>
            {/* Key Alerts */}
            {stats.alerts.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Key Alerts</h2>
                    <div className="space-y-2">
                        {stats.alerts.map((alert, index) => (
                            <div
                                key={index}
                                className={`p-4 rounded-lg border ${alert.priority === 'critical'
                                    ? 'bg-red-50 border-red-200'
                                    : alert.priority === 'high'
                                        ? 'bg-orange-50 border-orange-200'
                                        : 'bg-yellow-50 border-yellow-200'
                                    }`}
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-medium text-gray-900">{alert.title}</h3>
                                        <p className="text-sm text-gray-600 mt-1">{alert.message}</p>
                                    </div>
                                    {alert.link && (
                                        <button
                                            onClick={() => router.push(alert.link)}
                                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                                        >
                                            View →
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Booking Overview */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-sm font-medium text-gray-600 mb-4">Bookings Today</h3>
                    <p className="text-3xl font-bold text-gray-900">{stats.bookings.today}</p>
                    <div className="mt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Upcoming</span>
                            <span className="font-medium">{stats.bookings.upcoming}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Completed</span>
                            <span className="font-medium text-green-600">{stats.bookings.completed}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">No-show</span>
                            <span className="font-medium text-red-600">{stats.bookings.noShow}</span>
                        </div>
                    </div>
                </div>

                {/* Conversations */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-sm font-medium text-gray-600 mb-4">Conversations</h3>
                    <p className="text-3xl font-bold text-gray-900">{stats.conversations.new}</p>
                    <p className="text-sm text-gray-600">New inquiries</p>
                    <div className="mt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Ongoing</span>
                            <span className="font-medium">{stats.conversations.ongoing}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Unanswered</span>
                            <span className="font-medium text-orange-600">{stats.conversations.unanswered}</span>
                        </div>
                    </div>
                </div>

                {/* Forms Status */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-sm font-medium text-gray-600 mb-4">Forms</h3>
                    <p className="text-3xl font-bold text-gray-900">{stats.forms.pending}</p>
                    <p className="text-sm text-gray-600">Pending</p>
                    <div className="mt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Overdue</span>
                            <span className="font-medium text-red-600">{stats.forms.overdue}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Completed</span>
                            <span className="font-medium text-green-600">{stats.forms.completed}</span>
                        </div>
                    </div>
                </div>

                {/* Inventory */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-sm font-medium text-gray-600 mb-4">Inventory</h3>
                    <p className="text-3xl font-bold text-gray-900">{stats.inventory.lowStock}</p>
                    <p className="text-sm text-gray-600">Low stock items</p>
                    <div className="mt-4 space-y-2">
                        {stats.inventory.critical > 0 && (
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Critical</span>
                                <span className="font-medium text-red-600">{stats.inventory.critical}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
                </div>
                <div className="p-6">
                    <p className="text-gray-500 text-center py-8">No recent activity</p>
                </div>
            </div>
        </DashboardLayout>
    );
}
