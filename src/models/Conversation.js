import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    sender: { type: String, enum: ['contact', 'staff', 'system'], required: true },
    senderName: String,
    channel: { type: String, enum: ['email', 'sms', 'system', 'internal'], default: 'internal' },
    content: { type: String, required: true },
    status: { type: String, enum: ['sent', 'delivered', 'failed'], default: 'sent' },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
});

const ConversationSchema = new mongoose.Schema({
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    contact: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
    subject: String,
    status: { type: String, enum: ['open', 'pending', 'closed'], default: 'open' },
    lastMessageAt: { type: Date, default: Date.now },
    unreadCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

export const Message = mongoose.models.Message || mongoose.model('Message', MessageSchema);
export const Conversation = mongoose.models.Conversation || mongoose.model('Conversation', ConversationSchema);
