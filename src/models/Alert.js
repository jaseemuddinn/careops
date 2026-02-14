import mongoose from 'mongoose';

const AlertSchema = new mongoose.Schema({
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    type: { type: String, enum: ['booking', 'message', 'form', 'inventory', 'system'], required: true },
    priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    title: { type: String, required: true },
    message: String,
    link: String, // URL to the relevant page
    relatedTo: {
        type: String,
        id: mongoose.Schema.Types.ObjectId,
    },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    readAt: Date,
});

export default mongoose.models.Alert || mongoose.model('Alert', AlertSchema);
