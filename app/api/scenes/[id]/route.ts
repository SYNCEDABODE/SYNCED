import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: idString } = await params;
    const id = parseInt(idString);
    const updates = await request.json();
    
    const dataFilePath = path.join(process.cwd(), 'data', 'scenes.json');
    const data = JSON.parse(fs.readFileSync(dataFilePath, 'utf8'));
    
    // If setting active to true, we might want to set others to false
    // For now, let's just allow multiple active scenes or handle it in the UI
    if (updates.active === true) {
      data.forEach((s: any) => {
        if (s.id !== id) s.active = false;
      });
    }

    const index = data.findIndex((s: any) => s.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Scene not found' }, { status: 404 });
    }
    
    data[index] = { ...data[index], ...updates };
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
    
    return NextResponse.json(data[index]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update scene' }, { status: 500 });
  }
}
