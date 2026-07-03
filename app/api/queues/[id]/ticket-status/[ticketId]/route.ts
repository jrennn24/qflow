import { NextResponse } from "next/server";
import prisma from "../../../../../../lib/prisma";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string; ticketId: string }> }
)   {
    const { id: queueId, ticketId } = await params;

    try {
        const ticket = await prisma.ticket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket || ticket.queueId !== queueId) {
            return NextResponse.json({ error: "Ticket not found"}, { status: 404});
        }

        const waitingAhead = await prisma.ticket.count({
            where: {
                queueId,
                status: "WAITING",
                ticketNumber: { lt: ticket.ticketNumber },
            },
        });

        const calledTicket = await prisma.ticket.findFirst({
            where: { queueId, status: "CALLED" },
            select: { ticketNumber: true },
        });

        return NextResponse.json({
            ticketNumber: ticket.ticketNumber,
            status: ticket.status,
            position: waitingAhead,
            currentlyServing: calledTicket?.ticketNumber ?? null,
        });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}