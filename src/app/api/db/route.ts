import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'mock-db.json');

export async function GET() {
  try {
    const data = await fs.readFile(DB_PATH, 'utf8');
    return NextResponse.json(JSON.parse(data));
  } catch (error) {
    console.error('Error reading mock-db:', error);
    return NextResponse.json({ error: 'Failed to read database' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const updates = await request.json();
    
    // Read current data
    const rawData = await fs.readFile(DB_PATH, 'utf8');
    const currentData = JSON.parse(rawData);
    
    // Merge updates (very simple mock implementation)
    const newData = { ...currentData, ...updates };
    
    // Write back
    await fs.writeFile(DB_PATH, JSON.stringify(newData, null, 2), 'utf8');
    
    return NextResponse.json(newData);
  } catch (error) {
    console.error('Error writing mock-db:', error);
    return NextResponse.json({ error: 'Failed to update database' }, { status: 500 });
  }
}
