import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import dbConnect from '@/lib/mongodb';
import Form from '@/models/Form';
import User from '@/models/User';
import { authOptions } from '../auth/[...nextauth]/route';

// GET - Fetch all forms for the workspace
export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        // Get user's workspace
        const user = await User.findById(session.user.id);
        if (!user || !user.workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        const forms = await Form.find({ workspace: user.workspace }).sort({ createdAt: -1 });

        return NextResponse.json({ forms });
    } catch (error) {
        console.error('Error fetching forms:', error);
        return NextResponse.json({ error: 'Failed to fetch forms' }, { status: 500 });
    }
}

// POST - Create a new form
export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        // Get user's workspace
        const user = await User.findById(session.user.id);
        if (!user || !user.workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        const body = await request.json();
        const { name, type, description, fields, isPublic } = body;

        const form = await Form.create({
            workspace: user.workspace,
            name,
            type,
            description,
            fields: fields || [],
            isPublic: isPublic || false,
        });

        return NextResponse.json({ form }, { status: 201 });
    } catch (error) {
        console.error('Error creating form:', error);
        return NextResponse.json({ error: 'Failed to create form' }, { status: 500 });
    }
}

// PATCH - Update a form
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

        const form = await Form.findOneAndUpdate(
            { _id: id, workspace: user.workspace },
            { ...updates, updatedAt: Date.now() },
            { new: true }
        );

        if (!form) {
            return NextResponse.json({ error: 'Form not found' }, { status: 404 });
        }

        return NextResponse.json({ form });
    } catch (error) {
        console.error('Error updating form:', error);
        return NextResponse.json({ error: 'Failed to update form' }, { status: 500 });
    }
}

// DELETE - Delete a form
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

        const form = await Form.findOneAndDelete({
            _id: id,
            workspace: user.workspace,
        });

        if (!form) {
            return NextResponse.json({ error: 'Form not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Form deleted successfully' });
    } catch (error) {
        console.error('Error deleting form:', error);
        return NextResponse.json({ error: 'Failed to delete form' }, { status: 500 });
    }
}
