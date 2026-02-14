import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/lib/mongodb';
import Workspace from '@/models/Workspace';
import User from '@/models/User';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();

        const user = await User.findById(session.user.id).populate('workspace');

        if (!user.workspace) {
            return NextResponse.json({ workspace: null }, { status: 200 });
        }

        return NextResponse.json({ workspace: user.workspace }, { status: 200 });
    } catch (error) {
        console.error('Get workspace error:', error);
        return NextResponse.json({ error: 'Failed to fetch workspace' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { businessName, address, timezone, contactEmail } = await request.json();

        if (!businessName || !address || !timezone || !contactEmail) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        await connectDB();

        // Create workspace
        const workspace = await Workspace.create({
            businessName,
            address,
            timezone,
            contactEmail,
            owner: session.user.id,
            setupSteps: {
                workspace: true,
            },
        });

        // Update user with workspace reference
        await User.findByIdAndUpdate(session.user.id, {
            workspace: workspace._id,
        });

        return NextResponse.json(
            {
                message: 'Workspace created successfully',
                workspace,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Create workspace error:', error);
        return NextResponse.json(
            { error: 'Failed to create workspace' },
            { status: 500 }
        );
    }
}

export async function PATCH(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const updates = await request.json();

        await connectDB();

        // Find the user to get their workspace ID (in case session doesn't have it yet)
        const user = await User.findById(session.user.id);

        if (!user || !user.workspace) {
            return NextResponse.json({ error: 'No workspace found' }, { status: 404 });
        }

        const workspace = await Workspace.findByIdAndUpdate(
            user.workspace,
            { ...updates, updatedAt: Date.now() },
            { new: true }
        );

        return NextResponse.json({ workspace }, { status: 200 });
    } catch (error) {
        console.error('Update workspace error:', error);
        return NextResponse.json({ error: 'Failed to update workspace' }, { status: 500 });
    }
}
