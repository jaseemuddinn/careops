import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['owner', 'staff'], default: 'owner' },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace' },
    permissions: {
        inbox: { type: Boolean, default: false },
        bookings: { type: Boolean, default: false },
        forms: { type: Boolean, default: false },
        inventory: { type: Boolean, default: false },
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

export default mongoose.models.User || mongoose.model('User', UserSchema);
