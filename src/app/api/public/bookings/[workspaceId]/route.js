import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Contact from '@/models/Contact';
import { Booking } from '@/models/Booking';
import Workspace from '@/models/Workspace';

export async function POST(request, { params }) {
    try {
        const { workspaceId } = await params;
        const { name, email, phone, date, time, bookingType, notes } = await request.json();

        if (!name || !email || !date || !time || !bookingType) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        await connectDB();

        // Verify workspace exists
        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        // Find or create contact
        let contact = await Contact.findOne({
            workspace: workspaceId,
            email
        });

        if (!contact) {
            contact = await Contact.create({
                workspace: workspaceId,
                name,
                email,
                phone,
                source: 'booking',
                status: 'new'
            });
        }

        // Combine date and time into scheduledAt
        const scheduledAt = new Date(`${date}T${time}`);

        // Create booking
        const booking = await Booking.create({
            workspace: workspaceId,
            contact: contact._id,
            bookingType,
            scheduledAt,
            notes,
            status: 'pending'
        });

        return NextResponse.json(
            {
                message: 'Booking created successfully',
                bookingId: booking._id
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Booking creation error:', error);
        return NextResponse.json(
            { error: 'Failed to create booking' },
            { status: 500 }
        );
    }
}
