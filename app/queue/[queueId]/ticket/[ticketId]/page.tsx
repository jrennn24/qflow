"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface TicketStatus {
    ticketNumber: number;
    status: string;
    position: number;
    currentlyServing: number | null;
}

export default function TicketStatusPage() {
    const params = useParams();
    const queueId = params.queueId as string;
    const ticketId = params.ticketId as string;

    const [ticket, setTicket] = useState<TicketStatus | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch(
                    `/api/queues/${queueId}/ticket-status/${ticketId}`
                );
                if (!res.ok) throw new Error("Failed to fetch ticket status");
                const data = await res.json();
                setTicket(data)
            } catch (err: unknown) {
                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError("Something went wrong");
                }
            }
        }

        load();
        const interval = setInterval(load, 5000);
        return () => clearInterval(interval);
    }, [queueId, ticketId]);

    if (error) {
        return (
            <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-md p-8 w-full max-w-sm text-center">
                    <p className="text-red-500">{error}</p>
                </div>
            </main>   
        );
    }     
    
    if (!ticket) {
        return (
            <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-md p-8 w-full max-w-sm text-center ">
                    <p className="text-gray-400 animate-pulse">Loading your ticket...</p>
                </div>
            </main>
        );
    }

    const statusConfig: Record<string, { label: string; color: string }> = {
        WAITING: { label: "Waiting", color: "text-yellow-600" },
        CALLED: { label: "You're up! Please proceed.", color: "text-green-600" },
        SERVED: { label: "Served — thank you!", color: "text-blue-600" },
        SKIPPED: { label: "Skipped", color: "text-gray-400" },
    };

    const { label, color } = statusConfig[ticket.status] ?? {
        label: ticket.status,
        color: "text-gray-600",
    };

    return (
        <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-md p-8 w-full max-w-sm text-center space-y-6"> 
                <div>
                    <p className="text-sm text-gray-500 uppercase tracking-wide">Your Ticket</p>
                    <p className="text-6xl font-bold text-gray-900 mt-2">
                        #{ticket.ticketNumber}
                    </p>
                </div>

                <div>
                    <p className={`text-lg font-semibold ${color}`}>{label}</p>
                </div>

                {ticket.status === "WAITING" && (
                    <div className="bg-gray-50 rounded-xl p-4 space-y-1">
                        <p className="text-sm text-gray-500">People ahead of you</p>
                        <p className="text-3xl font-bold text-gray-800">{ticket.position}</p>
                    </div>
                )}

                {ticket.currentlyServing !== null && (
                    <p className="text-sm text-gray-400">
                        Now Serving: <span className="font-medium text-gray-600">#{ticket.currentlyServing}</span>
                    </p>
                )}

                <p className="text-xs text-gray-300">Auto-refreshing every 5 seconds</p>
            </div>     
        </main>
    );
}