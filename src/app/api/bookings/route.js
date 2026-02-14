import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/lib/mongodb';
import { Booking } from '@/models/Booking';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user.workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();

        const bookings = await Booking.find({ workspace: session.user.workspace })
            .populate('contact')
            .populate('bookingType')
            .sort({ scheduledAt: -1 })
            .limit(50);

        return NextResponse.json({ bookings });
    } catch (error) {
        console.error('Get bookings error:', error);
        return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user.workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { contact, bookingType, scheduledAt, notes } = await request.json();

        await connectDB();

        const booking = await Booking.create({
            workspace: session.user.workspace,
            contact,
            bookingType,
            scheduledAt,
            notes,
            status: 'pending'
        });

        return NextResponse.json({ booking }, { status: 201 });
    } catch (error) {
        console.error('Create booking error:', error);
        return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
    }
}

export async function PATCH(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user.workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id, status } = await request.json();

        if (!id || !status) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        await connectDB();

        const booking = await Booking.findOneAndUpdate(
            { _id: id, workspace: session.user.workspace },
            { status },
            { new: true }
        ).populate('contact').populate('bookingType');

        if (!booking) {
            return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
        }

        return NextResponse.json({ booking });
    } catch (error) {
        console.error('Update booking error:', error);
        return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 });
    }
}
