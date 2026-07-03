import { NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
)   {
    const { id: queueId } = await params;

    try {
        const queue = await prisma.queue.findUnique({
            where: { id: queueId },
            include: {
                tickets: {
                    orderBy: { ticketNumber: "desc" },
                    take: 1,
                },
            },
        });

        if (!queue) {
            return NextResponse.json({ error: "Queue not found" }, { status: 404 });
        }

        const lastTicketNumber = queue.tickets[0]?.ticketNumber ?? 0;
        const nextTicketNumber = lastTicketNumber + 1;

        const ticket = await prisma.ticket.create({
            data: {
                queueId,
                ticketNumber: nextTicketNumber,
                status: "WAITING",
            },
        });

        return NextResponse.json({ ticketId: ticket.id }, { status: 201 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}