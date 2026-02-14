import mongoose from 'mongoose';

const ContactSchema = new mongoose.Schema({
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    name: { type: String, required: true },
    email: String,
    phone: String,
    source: { type: String, enum: ['contact-form', 'booking', 'manual'], default: 'contact-form' },
    status: { type: String, enum: ['new', 'contacted', 'active', 'inactive'], default: 'new' },
    tags: [String],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

export default mongoose.models.Contact || mongoose.model('Contact', ContactSchema);
