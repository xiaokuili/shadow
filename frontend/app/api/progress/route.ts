import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const response = new NextResponse(
        new ReadableStream({
            start(controller) {
                request.signal.addEventListener('abort', () => {
                    controller.close();
                });

                const send = (data: any) => {
                    controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(data)}\n\n`));
                };

                // 保持连接活跃
                const keepAlive = setInterval(() => {
                    send({ type: 'ping' });
                }, 30000);

                request.signal.addEventListener('abort', () => {
                    clearInterval(keepAlive);
                });
            }
        }),
        {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
            },
        }
    );

    return response;
}
