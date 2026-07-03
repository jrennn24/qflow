import { NextResponse } from "next/server";
import { auth } from "../../../auth";
import prisma from "../../../lib/prisma";

export async function POST(request: Request) {
    try {
        const session = await auth();

        if (!session) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { name, description } = body;

        if (!name) {
            return NextResponse.json(
                { error: "Queue name is required" },
                { status: 400 }
            );
        }

        const queue = await prisma.queue.create({
            data: {
                name,
                description,
                userId: session.user?.id ?? "",
            },
        });

        return NextResponse.json(queue, { status: 201 });
    }   catch   {
        return NextResponse.json(
            { error: "SOmething went wrong" },
            { status: 500 }
        );
    }
}