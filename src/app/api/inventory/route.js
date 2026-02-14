import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/lib/mongodb';
import Inventory from '@/models/Inventory';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user.workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();

        const items = await Inventory.find({ workspace: session.user.workspace })
            .sort({ name: 1 });

        return NextResponse.json({ items });
    } catch (error) {
        console.error('Get inventory error:', error);
        return NextResponse.json({ error: 'Failed to fetch inventory' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user.workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { name, description, quantity, lowStockThreshold, unit, category } = await request.json();

        await connectDB();

        const item = await Inventory.create({
            workspace: session.user.workspace,
            name,
            description,
            quantity,
            lowStockThreshold,
            unit,
            category
        });

        return NextResponse.json({ item }, { status: 201 });
    } catch (error) {
        console.error('Create inventory error:', error);
        return NextResponse.json({ error: 'Failed to create inventory item' }, { status: 500 });
    }
}
