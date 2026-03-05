import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { auth } from '@/auth';

const dataFilePath = path.join(process.cwd(), 'data', 'scenes.json');

function ensureDataFile() {
  const dir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (e: any) {
      if (e.code !== 'EEXIST') throw e;
    }
  }
  if (!fs.existsSync(dataFilePath)) {
    fs.writeFileSync(dataFilePath, JSON.stringify([], null, 2));
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    ensureDataFile();
    const data = JSON.parse(fs.readFileSync(dataFilePath, 'utf8'));
    
    // Filter scenes by userId
    const userScenes = data.filter((s: any) => s.userId === session?.user?.id);
    
    return NextResponse.json(userScenes);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load scenes' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    ensureDataFile();
    const newScene = await request.json();
    const data = JSON.parse(fs.readFileSync(dataFilePath, 'utf8'));
    
    const scene = {
      id: Date.now(),
      active: false,
      userId: session?.user?.id,
      ...newScene
    };
    
    data.push(scene);
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
    
    return NextResponse.json(scene);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save scene' }, { status: 500 });
  }
}
