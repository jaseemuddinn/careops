'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

export default function BookingsPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [bookings, setBookings] = useState([]);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        if (!session) {
            router.push('/auth/signin');
            return;
        }
        fetchBookings();
    }, [session]);

    const fetchBookings = async () => {
        try {
            const res = await fetch('/api/bookings');
            if (res.ok) {
                const data = await res.json();
                setBookings(data.bookings);
            }
        } catch (err) {
            console.error('Error fetching bookings:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (bookingId, newStatus) => {
        setUpdating(true);
        try {
            const res = await fetch('/api/bookings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: bookingId, status: newStatus }),
            });

            if (res.ok) {
                fetchBookings();
                if (selectedBooking?._id === bookingId) {
                    setSelectedBooking({ ...selectedBooking, status: newStatus });
                }
            }
        } catch (err) {
            console.error('Error updating booking:', err);
        } finally {
            setUpdating(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmed': return 'bg-green-100 text-green-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'completed': return 'bg-blue-100 text-blue-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            case 'no-show': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatTime = (date) => {
        return new Date(date).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <DashboardLayout>
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-6">Bookings</h1>

                {loading ? (
                    <p className="text-center text-gray-600">Loading...</p>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Bookings List */}
                        <div className="lg:col-span-2">
                            {bookings.length === 0 ? (
                                <div className="bg-white rounded-lg shadow p-8 text-center">
                                    <p className="text-gray-600">No bookings yet</p>
                                    <p className="text-sm text-gray-500 mt-2">Bookings will appear here once customers book services</p>
                                </div>
                            ) : (
                                <div className="bg-white rounded-lg shadow overflow-hidden">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Contact
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Service
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Date & Time
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {bookings.map((booking) => (
                                                <tr
                                                    key={booking._id}
                                                    onClick={() => setSelectedBooking(booking)}
                                                    className={`cursor-pointer transition-colors ${
                                                        selectedBooking?._id === booking._id
                                                            ? 'bg-blue-50'
                                                            : 'hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {booking.contact?.name || 'Unknown'}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {booking.contact?.email || booking.contact?.phone}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {booking.bookingType?.name || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        <div>{formatDate(booking.scheduledAt)}</div>
                                                        <div className="text-gray-500">{formatTime(booking.scheduledAt)}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                                                            {booking.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Booking Detail */}
                        <div className="lg:col-span-1">
                            {!selectedBooking ? (
                                <div className="bg-white rounded-lg shadow p-8 text-center">
                                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <p className="text-gray-600 mt-4">Select a booking to view details</p>
                                </div>
                            ) : (
                                <div className="bg-white rounded-lg shadow">
                                    {/* Header */}
                                    <div className="p-6 border-b border-gray-200">
                                        <div className="flex justify-between items-start mb-4">
                                            <h3 className="text-lg font-semibold text-gray-900">Booking Details</h3>
                                            <button
                                                onClick={() => setSelectedBooking(null)}
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                        <span className={`px-3 py-1 inline-flex text-sm font-semibold rounded-full ${getStatusColor(selectedBooking.status)}`}>
                                            {selectedBooking.status}
                                        </span>
                                    </div>

                                    {/* Content */}
                                    <div className="p-6 space-y-6">
                                        {/* Service Info */}
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-500 mb-2">Service</h4>
                                            <p className="text-base font-medium text-gray-900">
                                                {selectedBooking.bookingType?.name || 'N/A'}
                                            </p>
                                            {selectedBooking.bookingType?.description && (
                                                <p className="text-sm text-gray-600 mt-1">
                                                    {selectedBooking.bookingType.description}
                                                </p>
                                            )}
                                            {selectedBooking.bookingType?.duration && (
                                                <p className="text-sm text-gray-500 mt-1">
                                                    Duration: {selectedBooking.bookingType.duration} minutes
                                                </p>
                                            )}
                                        </div>

                                        {/* Date & Time */}
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-500 mb-2">Date & Time</h4>
                                            <p className="text-base text-gray-900">
                                                {formatDate(selectedBooking.scheduledAt)}
                                            </p>
                                            <p className="text-base text-gray-900">
                                                {formatTime(selectedBooking.scheduledAt)}
                                            </p>
                                        </div>

                                        {/* Contact Info */}
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-500 mb-2">Customer</h4>
                                            <p className="text-base font-medium text-gray-900">
                                                {selectedBooking.contact?.name || 'Unknown'}
                                            </p>
                                            {selectedBooking.contact?.email && (
                                                <p className="text-sm text-gray-600 mt-1">
                                                    📧 {selectedBooking.contact.email}
                                                </p>
                                            )}
                                            {selectedBooking.contact?.phone && (
                                                <p className="text-sm text-gray-600 mt-1">
                                                    📱 {selectedBooking.contact.phone}
                                                </p>
                                            )}
                                        </div>

                                        {/* Notes */}
                                        {selectedBooking.notes && (
                                            <div>
                                                <h4 className="text-sm font-medium text-gray-500 mb-2">Notes</h4>
                                                <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded">
                                                    {selectedBooking.notes}
                                                </p>
                                            </div>
                                        )}

                                        {/* Status Update */}
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-500 mb-2">Update Status</h4>
                                            <div className="grid grid-cols-2 gap-2">
                                                <button
                                                    onClick={() => handleUpdateStatus(selectedBooking._id, 'confirmed')}
                                                    disabled={updating || selectedBooking.status === 'confirmed'}
                                                    className="px-3 py-2 text-sm bg-green-100 text-green-800 rounded hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Confirm
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateStatus(selectedBooking._id, 'completed')}
                                                    disabled={updating || selectedBooking.status === 'completed'}
                                                    className="px-3 py-2 text-sm bg-blue-100 text-blue-800 rounded hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Complete
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateStatus(selectedBooking._id, 'cancelled')}
                                                    disabled={updating || selectedBooking.status === 'cancelled'}
                                                    className="px-3 py-2 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateStatus(selectedBooking._id, 'no-show')}
                                                    disabled={updating || selectedBooking.status === 'no-show'}
                                                    className="px-3 py-2 text-sm bg-gray-100 text-gray-800 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    No-Show
                                                </button>
                                            </div>
                                        </div>

                                        {/* Created At */}
                                        <div className="pt-4 border-t border-gray-200">
                                            <p className="text-xs text-gray-500">
                                                Booked on {new Date(selectedBooking.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
