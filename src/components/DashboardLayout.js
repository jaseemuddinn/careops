'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';

export default function DashboardLayout({ children }) {
    const { data: session } = useSession();
    const router = useRouter();
    const pathname = usePathname();

    const navItems = [
        { name: 'Dashboard', path: '/dashboard' },
        { name: 'Inbox', path: '/inbox' },
        { name: 'Bookings', path: '/bookings' },
        { name: 'Contacts', path: '/contacts' },
        { name: 'Forms', path: '/forms' },
        { name: 'Inventory', path: '/inventory' },
    ];

    if (session?.user?.role === 'owner') {
        navItems.push({ name: 'Settings', path: '/settings' });
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">CareOps</h1>
                            <p className="text-sm text-gray-600">Operations Platform</p>
                        </div>
                        <div className="flex text-black items-center gap-4">
                            <span className="text-sm text-gray-700">{session?.user?.email}</span>
                            <button
                                onClick={() => signOut({ callbackUrl: '/auth/signin' })}
                                className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                            >
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Navigation */}
            <nav className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex space-x-8">
                        {navItems.map((item) => {
                            const isActive = pathname === item.path;
                            return (
                                <button
                                    key={item.path}
                                    onClick={() => router.push(item.path)}
                                    className={`px-3 py-4 text-sm font-medium transition-colors ${isActive
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-gray-600 hover:text-gray-900 border-b-2 border-transparent'
                                        }`}
                                >
                                    {item.name}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
        </div>
    );
}
