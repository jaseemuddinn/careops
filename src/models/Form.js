import mongoose from 'mongoose';

const FormSchema = new mongoose.Schema({
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    name: { type: String, required: true },
    type: { type: String, enum: ['contact', 'intake', 'agreement', 'custom'], required: true },
    description: String,
    fields: [{
        name: String,
        label: String,
        type: { type: String, enum: ['text', 'email', 'phone', 'textarea', 'select', 'checkbox', 'file'] },
        required: { type: Boolean, default: false },
        options: [String],
    }],
    isPublic: { type: Boolean, default: false },
    publicUrl: String,
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

export default mongoose.models.Form || mongoose.model('Form', FormSchema);
