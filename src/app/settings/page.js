'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

export default function SettingsPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [workspace, setWorkspace] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('general');
    const [bookingTypes, setBookingTypes] = useState([]);
    const [staff, setStaff] = useState([]);
    const [showBookingTypeModal, setShowBookingTypeModal] = useState(false);
    const [showStaffModal, setShowStaffModal] = useState(false);
    const [editingBookingType, setEditingBookingType] = useState(null);
    const [bookingTypeForm, setBookingTypeForm] = useState({
        name: '',
        description: '',
        duration: 30,
        locationType: 'in-person',
        location: '',
    });
    const [staffForm, setStaffForm] = useState({
        name: '',
        email: '',
        permissions: {
            bookings: true,
            contacts: true,
            inbox: true,
            inventory: true,
            forms: true,
        },
    });

    useEffect(() => {
        if (!session) {
            router.push('/auth/signin');
            return;
        }

        if (session.user.role !== 'owner') {
            router.push('/dashboard');
            return;
        }

        fetchWorkspace();
    }, [session]);

    useEffect(() => {
        if (activeTab === 'booking-types') {
            fetchBookingTypes();
        } else if (activeTab === 'staff') {
            fetchStaff();
        }
    }, [activeTab]);

    const fetchWorkspace = async () => {
        try {
            const res = await fetch('/api/workspace');
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data.workspace);
            }
        } catch (err) {
            console.error('Error fetching workspace:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchBookingTypes = async () => {
        try {
            const res = await fetch('/api/booking-types');
            if (res.ok) {
                const data = await res.json();
                setBookingTypes(data.bookingTypes);
            }
        } catch (err) {
            console.error('Error fetching booking types:', err);
        }
    };

    const fetchStaff = async () => {
        try {
            const res = await fetch('/api/staff');
            if (res.ok) {
                const data = await res.json();
                setStaff(data.staff);
            }
        } catch (err) {
            console.error('Error fetching staff:', err);
        }
    };

    const handleCreateBookingType = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/booking-types', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingTypeForm),
            });

            if (res.ok) {
                setShowBookingTypeModal(false);
                setBookingTypeForm({ name: '', description: '', duration: 30, locationType: 'in-person', location: '' });
                fetchBookingTypes();
            }
        } catch (err) {
            console.error('Error creating booking type:', err);
        }
    };

    const handleDeleteBookingType = async (id) => {
        if (!confirm('Are you sure you want to delete this booking type?')) return;
        try {
            const res = await fetch(`/api/booking-types?id=${id}`, { method: 'DELETE' });
            if (res.ok) fetchBookingTypes();
        } catch (err) {
            console.error('Error deleting booking type:', err);
        }
    };

    const handleCreateStaff = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/staff', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(staffForm),
            });

            if (res.ok) {
                const data = await res.json();
                alert(`Staff member created! Temporary password: ${data.tempPassword}`);
                setShowStaffModal(false);
                setStaffForm({ name: '', email: '', permissions: { bookings: true, contacts: true, inbox: true, inventory: true, forms: true } });
                fetchStaff();
            }
        } catch (err) {
            console.error('Error creating staff member:', err);
        }
    };

    const handleDeleteStaff = async (id) => {
        if (!confirm('Are you sure you want to remove this staff member?')) return;
        try {
            const res = await fetch(`/api/staff?id=${id}`, { method: 'DELETE' });
            if (res.ok) fetchStaff();
        } catch (err) {
            console.error('Error deleting staff member:', err);
        }
    };

    const tabs = [
        { id: 'general', name: 'General' },
        { id: 'integrations', name: 'Integrations' },
        { id: 'staff', name: 'Staff' },
        { id: 'booking-types', name: 'Booking Types' }
    ];

    return (
        <DashboardLayout>
            {loading ? (
                <p className="text-center text-black">Loading...</p>
            ) : (
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>
                    <div className="bg-white rounded-lg shadow">
                        {/* Tabs */}
                        <div className="border-b border-gray-200">
                            <nav className="flex -mb-px">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`px-6 py-4 text-sm font-medium border-b-2 ${activeTab === tab.id
                                            ? 'border-blue-600 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                            }`}
                                    >
                                        {tab.name}
                                    </button>
                                ))}
                            </nav>
                        </div>

                        {/* Tab Content */}
                        <div className="p-6">
                            {activeTab === 'general' && (
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-900 mb-4">Workspace Information</h3>
                                        <div className="grid gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">Business Name</label>
                                                <p className="mt-1 text-sm text-gray-900">{workspace?.businessName}</p>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">Address</label>
                                                <p className="mt-1 text-sm text-gray-900">{workspace?.address}</p>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">Contact Email</label>
                                                <p className="mt-1 text-sm text-gray-900">{workspace?.contactEmail}</p>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">Timezone</label>
                                                <p className="mt-1 text-sm text-gray-900">{workspace?.timezone}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t text-black border-gray-200">
                                        <h3 className="text-lg font-medium text-gray-900 mb-4">Public Links</h3>
                                        <div className="space-y-3">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Form</label>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        readOnly
                                                        value={`${window.location.origin}/public/contact/${workspace?._id}`}
                                                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-sm"
                                                    />
                                                    <button
                                                        onClick={() => navigator.clipboard.writeText(`${window.location.origin}/public/contact/${workspace?._id}`)}
                                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                                                    >
                                                        Copy
                                                    </button>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Booking Page</label>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        readOnly
                                                        value={`${window.location.origin}/public/book/${workspace?._id}`}
                                                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-sm"
                                                    />
                                                    <button
                                                        onClick={() => navigator.clipboard.writeText(`${window.location.origin}/public/book/${workspace?._id}`)}
                                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                                                    >
                                                        Copy
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'integrations' && (
                                <div className=" text-black space-y-6">
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-900 mb-4">Communication Integrations</h3>
                                        <div className="space-y-4">
                                            <div className="border border-gray-300 rounded-lg p-4">
                                                <div className="flex justify-between items-center mb-2">
                                                    <h4 className="font-medium text-gray-900">Email</h4>
                                                    <span className={`px-2 py-1 rounded-full text-xs ${workspace?.emailIntegration?.enabled
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {workspace?.emailIntegration?.enabled ? 'Enabled' : 'Disabled'}
                                                    </span>
                                                </div>
                                                {workspace?.emailIntegration?.provider && (
                                                    <p className="text-sm text-gray-600">Provider: {workspace.emailIntegration.provider}</p>
                                                )}
                                            </div>

                                            <div className="border border-gray-300 rounded-lg p-4">
                                                <div className="flex justify-between items-center mb-2">
                                                    <h4 className="font-medium text-gray-900">SMS</h4>
                                                    <span className={`px-2 py-1 rounded-full text-xs ${workspace?.smsIntegration?.enabled
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {workspace?.smsIntegration?.enabled ? 'Enabled' : 'Disabled'}
                                                    </span>
                                                </div>
                                                {workspace?.smsIntegration?.provider && (
                                                    <p className="text-sm text-gray-600">Provider: {workspace.smsIntegration.provider}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'staff' && (
                                <div className=" text-black space-y-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-medium text-gray-900">Staff Management</h3>
                                        <button
                                            onClick={() => setShowStaffModal(true)}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                                        >
                                            + Add Staff Member
                                        </button>
                                    </div>

                                    {staff.length === 0 ? (
                                        <div className="bg-gray-50 rounded-lg p-8 text-center">
                                            <p className="text-gray-600">No staff members yet</p>
                                            <p className="text-sm text-gray-500 mt-2">Invite team members to help manage your workspace</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {staff.map((member) => (
                                                <div key={member._id} className="border border-gray-300 rounded-lg p-4">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-medium text-gray-900">{member.name}</h4>
                                                            <p className="text-sm text-gray-600">{member.email}</p>
                                                            <div className="mt-2 flex flex-wrap gap-2">
                                                                {member.permissions?.bookings && <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Bookings</span>}
                                                                {member.permissions?.contacts && <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Contacts</span>}
                                                                {member.permissions?.inbox && <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Inbox</span>}
                                                                {member.permissions?.inventory && <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Inventory</span>}
                                                                {member.permissions?.forms && <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">Forms</span>}
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => handleDeleteStaff(member._id)}
                                                            className="text-red-600 hover:text-red-800 text-sm"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Add Staff Modal */}
                                    {showStaffModal && (
                                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                                                <h3 className="text-lg font-medium text-gray-900 mb-4">Add Staff Member</h3>
                                                <form onSubmit={handleCreateStaff} className="text-black space-y-4">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                                                        <input
                                                            type="text"
                                                            required
                                                            value={staffForm.name}
                                                            onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                                                        <input
                                                            type="email"
                                                            required
                                                            value={staffForm.email}
                                                            onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
                                                        <div className="space-y-2">
                                                            {Object.keys(staffForm.permissions).map((perm) => (
                                                                <label key={perm} className="flex items-center">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={staffForm.permissions[perm]}
                                                                        onChange={(e) => setStaffForm({
                                                                            ...staffForm,
                                                                            permissions: { ...staffForm.permissions, [perm]: e.target.checked }
                                                                        })}
                                                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                                    />
                                                                    <span className="ml-2 text-sm text-gray-700 capitalize">{perm}</span>
                                                                </label>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-3 pt-4">
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowStaffModal(false)}
                                                            className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                                        >
                                                            Add Staff
                                                        </button>
                                                    </div>
                                                </form>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'booking-types' && (
                                <div className="space-y-4 text-black">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-medium text-gray-900">Booking Types</h3>
                                        <button
                                            onClick={() => setShowBookingTypeModal(true)}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                                        >
                                            + Add Booking Type
                                        </button>
                                    </div>

                                    {bookingTypes.length === 0 ? (
                                        <div className="bg-gray-50 rounded-lg p-8 text-center">
                                            <p className="text-gray-600">No booking types yet</p>
                                            <p className="text-sm text-gray-500 mt-2">Create service types that customers can book</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {bookingTypes.map((type) => (
                                                <div key={type._id} className="border border-gray-300 rounded-lg p-4">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-medium text-gray-900">{type.name}</h4>
                                                            {type.description && <p className="text-sm text-gray-600 mt-1">{type.description}</p>}
                                                            <div className="mt-2 flex gap-4 text-sm text-gray-500">
                                                                <span>⏱️ {type.duration} min</span>
                                                                <span>📍 {type.locationType}</span>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => handleDeleteBookingType(type._id)}
                                                            className="text-red-600 hover:text-red-800 text-sm"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Add Booking Type Modal */}
                                    {showBookingTypeModal && (
                                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                                                <h3 className="text-lg font-medium text-gray-900 mb-4">Add Booking Type</h3>
                                                <form onSubmit={handleCreateBookingType} className="space-y-4 text-black">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Service Name *</label>
                                                        <input
                                                            type="text"
                                                            required
                                                            value={bookingTypeForm.name}
                                                            onChange={(e) => setBookingTypeForm({ ...bookingTypeForm, name: e.target.value })}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                            placeholder="e.g., Consultation, Cleaning, Repair"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                                        <textarea
                                                            value={bookingTypeForm.description}
                                                            onChange={(e) => setBookingTypeForm({ ...bookingTypeForm, description: e.target.value })}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                            rows={3}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes) *</label>
                                                        <input
                                                            type="number"
                                                            required
                                                            min="15"
                                                            step="15"
                                                            value={bookingTypeForm.duration}
                                                            onChange={(e) => setBookingTypeForm({ ...bookingTypeForm, duration: parseInt(e.target.value) })}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Location Type *</label>
                                                        <select
                                                            value={bookingTypeForm.locationType}
                                                            onChange={(e) => setBookingTypeForm({ ...bookingTypeForm, locationType: e.target.value })}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                        >
                                                            <option value="in-person">In-Person</option>
                                                            <option value="virtual">Virtual</option>
                                                            <option value="both">Both</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                                                        <input
                                                            type="text"
                                                            value={bookingTypeForm.location}
                                                            onChange={(e) => setBookingTypeForm({ ...bookingTypeForm, location: e.target.value })}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                            placeholder="Optional"
                                                        />
                                                    </div>
                                                    <div className="flex gap-3 pt-4">
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowBookingTypeModal(false)}
                                                            className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                                        >
                                                            Create
                                                        </button>
                                                    </div>
                                                </form>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
