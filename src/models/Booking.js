import mongoose from 'mongoose';

const BookingTypeSchema = new mongoose.Schema({
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    name: { type: String, required: true },
    description: String,
    duration: { type: Number, required: true }, // in minutes
    locationType: { type: String, enum: ['in-person', 'virtual', 'both'], default: 'in-person' },
    location: String,
    availability: {
        days: [{ type: String, enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] }],
        timeSlots: [{
            start: String, // HH:mm format
            end: String,
        }],
    },
    forms: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Form' }],
    inventoryItems: [{
        item: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' },
        quantity: Number,
    }],
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const BookingSchema = new mongoose.Schema({
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    contact: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
    bookingType: { type: mongoose.Schema.Types.ObjectId, ref: 'BookingType', required: true },
    scheduledAt: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled', 'no-show'], default: 'pending' },
    notes: String,
    forms: [{
        form: { type: mongoose.Schema.Types.ObjectId, ref: 'Form' },
        status: { type: String, enum: ['pending', 'completed', 'overdue'], default: 'pending' },
        submittedAt: Date,
        data: Object,
    }],
    reminders: [{
        sentAt: Date,
        channel: String,
    }],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

export const BookingType = mongoose.models.BookingType || mongoose.model('BookingType', BookingTypeSchema);
export const Booking = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
