import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { authOptions } from '../auth/[...nextauth]/route';

// GET - Fetch all staff members for the workspace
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

        // Only owners can view staff
        if (user.role !== 'owner') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const staff = await User.find({
            workspace: user.workspace,
            role: 'staff'
        }).select('-password').sort({ createdAt: -1 });

        return NextResponse.json({ staff });
    } catch (error) {
        console.error('Error fetching staff:', error);
        return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 });
    }
}

// POST - Invite a new staff member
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

        // Only owners can invite staff
        if (user.role !== 'owner') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await request.json();
        const { name, email, permissions } = body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
        }

        // Create temporary password (in production, send invitation email)
        const bcrypt = require('bcryptjs');
        const tempPassword = Math.random().toString(36).slice(-8);
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        const staffMember = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'staff',
            workspace: user.workspace,
            permissions: permissions || {
                bookings: true,
                contacts: true,
                inbox: true,
                inventory: true,
                forms: true,
            },
        });

        // In production, send invitation email with temporary password
        console.log(`Staff member created. Temp password: ${tempPassword}`);

        // Remove password from response
        const staffResponse = staffMember.toObject();
        delete staffResponse.password;

        return NextResponse.json({
            staff: staffResponse,
            tempPassword // Only for development, remove in production
        }, { status: 201 });
    } catch (error) {
        console.error('Error creating staff member:', error);
        return NextResponse.json({ error: 'Failed to create staff member' }, { status: 500 });
    }
}

// PATCH - Update staff permissions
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

        if (user.role !== 'owner') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await request.json();
        const { id, permissions } = body;

        const staffMember = await User.findOneAndUpdate(
            { _id: id, workspace: user.workspace, role: 'staff' },
            { permissions },
            { new: true }
        ).select('-password');

        if (!staffMember) {
            return NextResponse.json({ error: 'Staff member not found' }, { status: 404 });
        }

        return NextResponse.json({ staff: staffMember });
    } catch (error) {
        console.error('Error updating staff member:', error);
        return NextResponse.json({ error: 'Failed to update staff member' }, { status: 500 });
    }
}

// DELETE - Remove a staff member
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

        if (user.role !== 'owner') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        const staffMember = await User.findOneAndDelete({
            _id: id,
            workspace: user.workspace,
            role: 'staff',
        });

        if (!staffMember) {
            return NextResponse.json({ error: 'Staff member not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Staff member removed successfully' });
    } catch (error) {
        console.error('Error deleting staff member:', error);
        return NextResponse.json({ error: 'Failed to delete staff member' }, { status: 500 });
    }
}
