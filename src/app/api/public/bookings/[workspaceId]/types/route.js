import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BookingType } from '@/models/Booking';

export async function GET(request, { params }) {
    try {
        const { workspaceId } = await params;

        await connectDB();

        const bookingTypes = await BookingType.find({
            workspace: workspaceId,
            isActive: true
        });

        return NextResponse.json({ bookingTypes });
    } catch (error) {
        console.error('Get booking types error:', error);
        return NextResponse.json({ error: 'Failed to fetch booking types' }, { status: 500 });
    }
}
