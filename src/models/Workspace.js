import mongoose from 'mongoose';

const WorkspaceSchema = new mongoose.Schema({
    businessName: { type: String, required: true },
    address: { type: String, required: true },
    timezone: { type: String, required: true },
    contactEmail: { type: String, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // Integrations
    emailIntegration: {
        enabled: { type: Boolean, default: false },
        provider: String,
        config: Object,
    },
    smsIntegration: {
        enabled: { type: Boolean, default: false },
        provider: String,
        config: Object,
    },

    // Setup progress
    setupComplete: { type: Boolean, default: false },
    setupSteps: {
        workspace: { type: Boolean, default: false },
        communication: { type: Boolean, default: false },
        contactForm: { type: Boolean, default: false },
        bookings: { type: Boolean, default: false },
        forms: { type: Boolean, default: false },
        inventory: { type: Boolean, default: false },
        staff: { type: Boolean, default: false },
        activated: { type: Boolean, default: false },
    },

    isActive: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

export default mongoose.models.Workspace || mongoose.model('Workspace', WorkspaceSchema);
