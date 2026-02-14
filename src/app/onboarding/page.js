'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function OnboardingPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [workspace, setWorkspace] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        // Step 1: Workspace
        businessName: '',
        address: '',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        contactEmail: session?.user?.email || '',

        // Step 2: Communication
        emailEnabled: false,
        emailProvider: '',
        smsEnabled: false,
        smsProvider: '',

        // Step 3: Contact Form (handled separately)
        contactFormCreated: false,

        // Step 4: Bookings
        bookingTypes: [],

        // Step 5: Forms
        forms: [],

        // Step 6: Inventory
        inventoryItems: [],

        // Step 7: Staff
        staffMembers: [],
    });

    useEffect(() => {
        fetchWorkspace();
    }, []);

    const fetchWorkspace = async () => {
        try {
            const res = await fetch('/api/workspace');
            const data = await res.json();

            if (data.workspace) {
                setWorkspace(data.workspace);
                // Determine current step based on setupSteps
                const steps = data.workspace.setupSteps;
                if (!steps.workspace) setCurrentStep(1);
                else if (!steps.communication) setCurrentStep(2);
                else if (!steps.contactForm) setCurrentStep(3);
                else if (!steps.bookings) setCurrentStep(4);
                else if (!steps.forms) setCurrentStep(5);
                else if (!steps.inventory) setCurrentStep(6);
                else if (!steps.staff) setCurrentStep(7);
                else if (!steps.activated) setCurrentStep(8);
                else router.push('/dashboard');
            }
        } catch (err) {
            console.error('Error fetching workspace:', err);
        }
    };

    const handleStep1Submit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/workspace', {
                method: workspace ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    businessName: formData.businessName,
                    address: formData.address,
                    timezone: formData.timezone,
                    contactEmail: formData.contactEmail,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to create workspace');
                return;
            }

            setWorkspace(data.workspace);
            setCurrentStep(2);
        } catch (err) {
            setError('An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleStep2Submit = async (e) => {
        e.preventDefault();

        if (!formData.emailEnabled && !formData.smsEnabled) {
            setError('At least one communication channel is required');
            return;
        }

        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/workspace', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    emailIntegration: {
                        enabled: formData.emailEnabled,
                        provider: formData.emailProvider,
                    },
                    smsIntegration: {
                        enabled: formData.smsEnabled,
                        provider: formData.smsProvider,
                    },
                    'setupSteps.communication': true,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to update workspace');
                return;
            }

            setWorkspace(data.workspace);
            setCurrentStep(3);
        } catch (err) {
            setError('An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return (
                    <form onSubmit={handleStep1Submit} className="text-black space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Create Your Workspace</h2>
                            <p className="text-gray-600">Let's start by setting up your business information</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Business Name *
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.businessName}
                                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="My Service Business"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Business Address *
                            </label>
                            <textarea
                                required
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="123 Main St, City, State, ZIP"
                                rows={3}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Timezone *
                            </label>
                            <select
                                required
                                value={formData.timezone}
                                onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="America/New_York">Eastern Time</option>
                                <option value="America/Chicago">Central Time</option>
                                <option value="America/Denver">Mountain Time</option>
                                <option value="America/Los_Angeles">Pacific Time</option>
                                <option value="UTC">UTC</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Contact Email *
                            </label>
                            <input
                                type="email"
                                required
                                value={formData.contactEmail}
                                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="contact@business.com"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Continue'}
                        </button>
                    </form>
                );

            case 2:
                return (
                    <form onSubmit={handleStep2Submit} className="text-black space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Set Up Communication</h2>
                            <p className="text-gray-600">Configure email and SMS (at least one required)</p>
                        </div>

                        <div className="border border-gray-300 rounded-lg p-4">
                            <div className="flex items-center mb-3">
                                <input
                                    type="checkbox"
                                    id="emailEnabled"
                                    checked={formData.emailEnabled}
                                    onChange={(e) => setFormData({ ...formData, emailEnabled: e.target.checked })}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <label htmlFor="emailEnabled" className="ml-2 font-medium text-gray-900">
                                    Enable Email
                                </label>
                            </div>

                            {formData.emailEnabled && (
                                <div className="ml-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email Provider
                                    </label>
                                    <select
                                        value={formData.emailProvider}
                                        onChange={(e) => setFormData({ ...formData, emailProvider: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">Select provider</option>
                                        <option value="smtp">SMTP</option>
                                        <option value="sendgrid">SendGrid</option>
                                        <option value="mailgun">Mailgun</option>
                                    </select>
                                </div>
                            )}
                        </div>

                        <div className="border border-gray-300 rounded-lg p-4">
                            <div className="flex items-center mb-3">
                                <input
                                    type="checkbox"
                                    id="smsEnabled"
                                    checked={formData.smsEnabled}
                                    onChange={(e) => setFormData({ ...formData, smsEnabled: e.target.checked })}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <label htmlFor="smsEnabled" className="ml-2 font-medium text-gray-900">
                                    Enable SMS
                                </label>
                            </div>

                            {formData.smsEnabled && (
                                <div className="ml-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        SMS Provider
                                    </label>
                                    <select
                                        value={formData.smsProvider}
                                        onChange={(e) => setFormData({ ...formData, smsProvider: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">Select provider</option>
                                        <option value="twilio">Twilio</option>
                                        <option value="vonage">Vonage</option>
                                    </select>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setCurrentStep(1)}
                                className="flex-1 bg-gray-100 text-gray-900 py-2 px-4 rounded-md hover:bg-gray-200"
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Continue'}
                            </button>
                        </div>
                    </form>
                );

            case 3:
                return (
                    <div className="text-black space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Contact Form</h2>
                            <p className="text-gray-600">Your public contact form is ready!</p>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <p className="text-sm text-gray-700 mb-2">Share this link with customers:</p>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    readOnly
                                    value={`${window.location.origin}/public/contact/${workspace?._id}`}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
                                />
                                <button
                                    onClick={() => {
                                        navigator.clipboard.writeText(`${window.location.origin}/public/contact/${workspace?._id}`);
                                        alert('Link copied!');
                                    }}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                                >
                                    Copy
                                </button>
                            </div>
                        </div>

                        <p className="text-sm text-gray-500">
                            Customers can use this form to send you inquiries. All submissions will appear in your Contacts and Inbox.
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setCurrentStep(2)}
                                className="flex-1 bg-gray-100 text-gray-900 py-2 px-4 rounded-md hover:bg-gray-200"
                            >
                                Back
                            </button>
                            <button
                                onClick={async () => {
                                    setLoading(true);
                                    try {
                                        await fetch('/api/workspace', {
                                            method: 'PATCH',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ 'setupSteps.contactForm': true }),
                                        });
                                        setCurrentStep(4);
                                    } catch (err) {
                                        console.error(err);
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                                disabled={loading}
                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Continue'}
                            </button>
                        </div>
                    </div>
                );

            case 4:
                return (
                    <div className="text-black space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Set Up Booking Types</h2>
                            <p className="text-gray-600">Create service types that customers can book</p>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <p className="text-sm text-gray-700">
                                ℹ️ You can add booking types now or manage them later in Settings.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setCurrentStep(3)}
                                className="flex-1 bg-gray-100 text-gray-900 py-2 px-4 rounded-md hover:bg-gray-200"
                            >
                                Back
                            </button>
                            <button
                                onClick={async () => {
                                    setLoading(true);
                                    try {
                                        await fetch('/api/workspace', {
                                            method: 'PATCH',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ 'setupSteps.bookings': true }),
                                        });
                                        setCurrentStep(5);
                                    } catch (err) {
                                        console.error(err);
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                                disabled={loading}
                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Continue'}
                            </button>
                        </div>
                    </div>
                );

            case 5:
                return (
                    <div className="text-black space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Set Up Forms</h2>
                            <p className="text-gray-600">Create custom forms for customers to fill out</p>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <p className="text-sm text-gray-700">
                                ℹ️ You can create forms now or add them later in the Forms section.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setCurrentStep(4)}
                                className="flex-1 bg-gray-100 text-gray-900 py-2 px-4 rounded-md hover:bg-gray-200"
                            >
                                Back
                            </button>
                            <button
                                onClick={async () => {
                                    setLoading(true);
                                    try {
                                        await fetch('/api/workspace', {
                                            method: 'PATCH',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ 'setupSteps.forms': true }),
                                        });
                                        setCurrentStep(6);
                                    } catch (err) {
                                        console.error(err);
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                                disabled={loading}
                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Continue'}
                            </button>
                        </div>
                    </div>
                );

            case 6:
                return (
                    <div className="text-black space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Set Up Inventory</h2>
                            <p className="text-gray-600">Add resources and supplies you want to track</p>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <p className="text-sm text-gray-700">
                                ℹ️ You can add inventory items now or manage them later in the Inventory section.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setCurrentStep(5)}
                                className="flex-1 bg-gray-100 text-gray-900 py-2 px-4 rounded-md hover:bg-gray-200"
                            >
                                Back
                            </button>
                            <button
                                onClick={async () => {
                                    setLoading(true);
                                    try {
                                        await fetch('/api/workspace', {
                                            method: 'PATCH',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ 'setupSteps.inventory': true }),
                                        });
                                        setCurrentStep(7);
                                    } catch (err) {
                                        console.error(err);
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                                disabled={loading}
                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Continue'}
                            </button>
                        </div>
                    </div>
                );

            case 7:
                return (
                    <div className="text-black space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Invite Staff</h2>
                            <p className="text-gray-600">Add team members to help manage your workspace</p>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <p className="text-sm text-gray-700">
                                ℹ️ You can invite staff now or manage team members later in Settings.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setCurrentStep(6)}
                                className="flex-1 bg-gray-100 text-gray-900 py-2 px-4 rounded-md hover:bg-gray-200"
                            >
                                Back
                            </button>
                            <button
                                onClick={async () => {
                                    setLoading(true);
                                    try {
                                        await fetch('/api/workspace', {
                                            method: 'PATCH',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ 'setupSteps.staff': true }),
                                        });
                                        setCurrentStep(8);
                                    } catch (err) {
                                        console.error(err);
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                                disabled={loading}
                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Continue'}
                            </button>
                        </div>
                    </div>
                );

            case 8:
                return (
                    <div className="text-black space-y-6">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">You're All Set!</h2>
                            <p className="text-gray-600">Your workspace is ready to go</p>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                            <p className="font-medium text-gray-900">Share your public links:</p>
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Contact Form:</p>
                                <input
                                    type="text"
                                    readOnly
                                    value={`${window.location.origin}/public/contact/${workspace?._id}`}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
                                />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Booking Page:</p>
                                <input
                                    type="text"
                                    readOnly
                                    value={`${window.location.origin}/public/book/${workspace?._id}`}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
                                />
                            </div>
                        </div>

                        <button
                            onClick={async () => {
                                setLoading(true);
                                try {
                                    await fetch('/api/workspace', {
                                        method: 'PATCH',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            'setupSteps.activated': true,
                                            setupComplete: true,
                                            isActive: true,
                                        }),
                                    });
                                    router.push('/dashboard');
                                } catch (err) {
                                    console.error(err);
                                } finally {
                                    setLoading(false);
                                }
                            }}
                            disabled={loading}
                            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
                        >
                            {loading ? 'Activating...' : 'Go to Dashboard'}
                        </button>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 py-12 px-4">
            <div className="max-w-2xl mx-auto">
                {/* Progress indicator */}
                <div className="mb-8">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">Setup Progress</span>
                        <span className="text-sm font-medium text-gray-700">{currentStep} of 8</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${(currentStep / 8) * 100}%` }}
                        />
                    </div>
                </div>

                {/* Main card */}
                <div className="bg-white rounded-lg shadow-lg p-8">
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md">
                            {error}
                        </div>
                    )}

                    {renderStep()}
                </div>
            </div>
        </div>
    );
}
