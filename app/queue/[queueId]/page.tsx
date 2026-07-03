import prisma from "../../../lib/prisma";
import { notFound } from "next/navigation";
import { Ticket } from "@prisma/client";
import JoinQueueButton from "./JoinQueueButton";

export default async function PublicQueuePage({ 
    params, 
}: {
    params : Promise<{ queueId: string }>;
}) {
    const { queueId } = await params;

    const queue = await prisma.queue.findUnique({
        where: { id: queueId },
        include: {
            tickets: {
                orderBy: { createdAt: "asc" },
            },
        },
    });

    if (!queue) notFound();

    const waitingCount = queue.tickets.filter(
        (t) => t.status === "WAITING"
    ).length;

    const currentNumber = queue.tickets.find(
        (t: Ticket) => t.status === "CALLED"
    )?.ticketNumber ?? "—";

    return (
        <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-md p-8 w-full max-w-sm text-center space-y-6">
                <div>
                    <p className="text-sm text-gray-500 uppercase tracking-wide">Queue</p>
                    <h1 className="text-2xl font-bold text-gray-900 mt-1">{queue.name}</h1>
                </div>

                <div className="bg-blue-50 rounded-xl p-4 space-y-1">
                    <p className="text-sm text-blue-600 font-medium">Now Serving</p>
                    <p className="text-4xl font-bold  text-blue-700">{currentNumber}</p>
                </div>

                <p className="text-gray-500 text-sm">
                    {waitingCount === 0
                        ? "No one is waiting right now."
                        : `${waitingCount} ${waitingCount === 1 ? "person" : "people"} waiting`}
                </p>

                <JoinQueueButton queueId={queue.id} />
            </div>
        </main>
    )
}
