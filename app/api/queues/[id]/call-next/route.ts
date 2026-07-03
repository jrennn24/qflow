import { NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import prisma from "../../../../../lib/prisma";

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
)   {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        const nextTicket = await prisma.ticket.findFirst({
            where: {
                queueId: id,
                status: "WAITING",
            },
            orderBy: { ticketNumber: "asc" },
        });
        
        if (!nextTicket) {
            return NextResponse.json(
                { error: "No waiting tickets" },
                { status: 404 }
            );
        }

        const updated = await prisma.ticket.update({
            where: { id: nextTicket.id },
            data: {
                status: "CALLED",
                calledAt: new Date(),
            },
        });

        return NextResponse.json(updated);
    }   catch {
        return NextResponse.json(
            { error: "Something wen wrong" },
            { status: 500 }
        );
    }
}