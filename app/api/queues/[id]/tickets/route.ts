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

        const lastTicket = await prisma.ticket.findFirst({
            where: { queueId: id },
            orderBy: { ticketNumber: "desc" },
        });

        const newTicketNumber = lastTicket ? lastTicket.ticketNumber + 1 : 1;

        const ticket = await prisma.ticket.create({
            data: {
                queueId: id,
                ticketNumber: newTicketNumber,
                status: "WAITING",
            },
        });

        return NextResponse.json(ticket, { status: 201 });
    }   catch {
        return NextResponse.json(
            { error: "Something went wrong "},
            { status: 500 }
        );
    }
}