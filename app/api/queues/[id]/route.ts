import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import prisma from "../../../../lib/prisma";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string}> }
)   {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        const queue = await prisma.queue.findUnique({
            where: { id },
            include: {
                tickets: {
                    orderBy: { ticketNumber: "asc" }
                },
            }, 
        });

        if (!queue) {
            return NextResponse.json({ error: "Queue not found" }, { status: 404 });
        }

        return NextResponse.json(queue);
    }   catch   {
        return NextResponse.json(
            { error: "Something went wrong" },
            { status: 500 }
        );
    }
}