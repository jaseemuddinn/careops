import mongoose from 'mongoose';

const InventorySchema = new mongoose.Schema({
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    name: { type: String, required: true },
    description: String,
    quantity: { type: Number, required: true, default: 0 },
    lowStockThreshold: { type: Number, default: 10 },
    unit: String,
    category: String,
    isActive: { type: Boolean, default: true },
    usageHistory: [{
        date: { type: Date, default: Date.now },
        quantity: Number,
        action: { type: String, enum: ['added', 'used', 'adjusted'] },
        booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
        notes: String,
    }],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

export default mongoose.models.Inventory || mongoose.model('Inventory', InventorySchema);
