import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import prisma from "../../../../lib/prisma";

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string}> }
)   {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { status } = body;

        const ticket = await prisma.ticket.update({
            where: { id },
            data: {
                status,
                servedAt: status === "SERVED" ? new Date() : undefined,
            },
        });

        return NextResponse.json(ticket)
    }   catch {
        return NextResponse.json(
            { error: "Something went wrong "},
            { status: 500 }
        );
    }
}