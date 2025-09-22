import { WebSocketServer } from 'ws';
import { NextResponse } from 'next/server';

const wss = new WebSocketServer({ port: 3001 });

const clients = new Map();

wss.on('connection', (ws) => {
    const clientId = Date.now();
    clients.set(clientId, ws);

    ws.on('close', () => {
        clients.delete(clientId);
    });
});

export function sendProgress(clientId: number, data: any) {
    const client = clients.get(clientId);
    if (client) {
        client.send(JSON.stringify(data));
    }
}

export async function GET() {
    return new NextResponse('WebSocket server is running', {
        status: 200,
    });
}
