'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

export default function FormsPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [forms, setForms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        type: 'custom',
        description: '',
        fields: [],
        isPublic: false,
    });
    const [newField, setNewField] = useState({
        name: '',
        label: '',
        type: 'text',
        required: false,
        options: [],
    });

    useEffect(() => {
        if (!session) {
            router.push('/auth/signin');
            return;
        }
        fetchForms();
    }, [session]);

    const fetchForms = async () => {
        try {
            const res = await fetch('/api/forms');
            if (res.ok) {
                const data = await res.json();
                setForms(data.forms);
            }
        } catch (err) {
            console.error('Error fetching forms:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateForm = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/forms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setShowModal(false);
                setFormData({ name: '', type: 'custom', description: '', fields: [], isPublic: false });
                fetchForms();
            }
        } catch (err) {
            console.error('Error creating form:', err);
        }
    };

    const handleDeleteForm = async (id) => {
        if (!confirm('Are you sure you want to delete this form?')) return;
        try {
            const res = await fetch(`/api/forms?id=${id}`, { method: 'DELETE' });
            if (res.ok) fetchForms();
        } catch (err) {
            console.error('Error deleting form:', err);
        }
    };

    const handleToggleActive = async (form) => {
        try {
            await fetch('/api/forms', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: form._id, isActive: !form.isActive }),
            });
            fetchForms();
        } catch (err) {
            console.error('Error updating form:', err);
        }
    };

    const addFieldToForm = () => {
        if (!newField.label) return;

        setFormData({
            ...formData,
            fields: [...formData.fields, { ...newField, name: newField.label.toLowerCase().replace(/\s+/g, '_') }]
        });
        setNewField({ name: '', label: '', type: 'text', required: false, options: [] });
    };

    const removeField = (index) => {
        setFormData({
            ...formData,
            fields: formData.fields.filter((_, i) => i !== index)
        });
    };

    return (
        <DashboardLayout>
            <div>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Forms</h2>
                    <button
                        onClick={() => setShowModal(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        + Create Form
                    </button>
                </div>

                {loading ? (
                    <p className="text-center text-gray-600">Loading...</p>
                ) : forms.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                        <p className="text-gray-600">No forms yet</p>
                        <p className="text-sm text-gray-500 mt-2">Create custom forms for your customers to fill out</p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {forms.map((form) => (
                            <div key={form._id} className="bg-white rounded-lg shadow p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900">{form.name}</h3>
                                        <p className="text-sm text-gray-600 mt-1">{form.description}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleToggleActive(form)}
                                            className={`px-3 py-1 rounded text-xs font-medium ${form.isActive
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-800'
                                                }`}
                                        >
                                            {form.isActive ? 'Active' : 'Inactive'}
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Type:</span>
                                        <span className="text-gray-900 capitalize">{form.type}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Fields:</span>
                                        <span className="text-gray-900">{form.fields?.length || 0}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Public:</span>
                                        <span className="text-gray-900">{form.isPublic ? 'Yes' : 'No'}</span>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-gray-200 flex gap-2">
                                    <button
                                        onClick={() => handleDeleteForm(form._id)}
                                        className="text-red-600 hover:text-red-800 text-sm"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Create Form Modal */}
                {showModal && (
                    <div className="fixed text-black inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Form</h3>
                            <form onSubmit={handleCreateForm} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Form Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        placeholder="e.g., Customer Intake Form"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="custom">Custom</option>
                                        <option value="intake">Intake</option>
                                        <option value="agreement">Agreement</option>
                                        <option value="contact">Contact</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        rows={2}
                                    />
                                </div>

                                <div>
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={formData.isPublic}
                                            onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                        />
                                        <span className="ml-2 text-sm text-gray-700">Make this form publicly accessible</span>
                                    </label>
                                </div>

                                <div className="border-t pt-4">
                                    <h4 className="text-sm font-medium text-gray-900 mb-3">Form Fields</h4>

                                    {/* Display added fields */}
                                    {formData.fields.length > 0 && (
                                        <div className="space-y-2 mb-4">
                                            {formData.fields.map((field, index) => (
                                                <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                                                    <span className="text-sm">
                                                        {field.label} ({field.type}) {field.required && <span className="text-red-500">*</span>}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeField(index)}
                                                        className="text-red-600 text-sm"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Add new field */}
                                    <div className="border border-gray-300 rounded-lg p-3 space-y-3">
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs text-gray-700 mb-1">Label</label>
                                                <input
                                                    type="text"
                                                    value={newField.label}
                                                    onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                                                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                                    placeholder="Field label"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-700 mb-1">Type</label>
                                                <select
                                                    value={newField.type}
                                                    onChange={(e) => setNewField({ ...newField, type: e.target.value })}
                                                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                                >
                                                    <option value="text">Text</option>
                                                    <option value="email">Email</option>
                                                    <option value="phone">Phone</option>
                                                    <option value="textarea">Textarea</option>
                                                    <option value="select">Select</option>
                                                    <option value="checkbox">Checkbox</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <label className="flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={newField.required}
                                                    onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                                                    className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                                                />
                                                <span className="ml-2 text-xs text-gray-700">Required</span>
                                            </label>
                                            <button
                                                type="button"
                                                onClick={addFieldToForm}
                                                className="ml-auto px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                                            >
                                                Add Field
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                    >
                                        Create Form
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
