import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import dbConnect from '@/lib/mongodb';
import { BookingType } from '@/models/Booking';
import User from '@/models/User';
import { authOptions } from '../auth/[...nextauth]/route';

// GET - Fetch all booking types for the workspace
export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const user = await User.findById(session.user.id);
        if (!user || !user.workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        const bookingTypes = await BookingType.find({ workspace: user.workspace }).sort({ createdAt: -1 });

        return NextResponse.json({ bookingTypes });
    } catch (error) {
        console.error('Error fetching booking types:', error);
        return NextResponse.json({ error: 'Failed to fetch booking types' }, { status: 500 });
    }
}

// POST - Create a new booking type
export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const user = await User.findById(session.user.id);
        if (!user || !user.workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        const body = await request.json();
        const { name, description, duration, locationType, location, availability } = body;

        const bookingType = await BookingType.create({
            workspace: user.workspace,
            name,
            description,
            duration,
            locationType,
            location,
            availability,
        });

        return NextResponse.json({ bookingType }, { status: 201 });
    } catch (error) {
        console.error('Error creating booking type:', error);
        return NextResponse.json({ error: 'Failed to create booking type' }, { status: 500 });
    }
}

// PATCH - Update a booking type
export async function PATCH(request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const user = await User.findById(session.user.id);
        if (!user || !user.workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        const body = await request.json();
        const { id, ...updates } = body;

        const bookingType = await BookingType.findOneAndUpdate(
            { _id: id, workspace: user.workspace },
            { ...updates, updatedAt: Date.now() },
            { new: true }
        );

        if (!bookingType) {
            return NextResponse.json({ error: 'Booking type not found' }, { status: 404 });
        }

        return NextResponse.json({ bookingType });
    } catch (error) {
        console.error('Error updating booking type:', error);
        return NextResponse.json({ error: 'Failed to update booking type' }, { status: 500 });
    }
}

// DELETE - Delete a booking type
export async function DELETE(request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const user = await User.findById(session.user.id);
        if (!user || !user.workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        const bookingType = await BookingType.findOneAndDelete({
            _id: id,
            workspace: user.workspace,
        });

        if (!bookingType) {
            return NextResponse.json({ error: 'Booking type not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Booking type deleted successfully' });
    } catch (error) {
        console.error('Error deleting booking type:', error);
        return NextResponse.json({ error: 'Failed to delete booking type' }, { status: 500 });
    }
}
