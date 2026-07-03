"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type TicketStatus = "WAITING" | "CALLED" | "SERVED" | "SKIPPED";

type Ticket = {
    id: string;
    ticketNumber: number;
    status: TicketStatus;
    createdAt: string;
    calledAt: string | null;
    servedAt: string | null;
};

type Queue = {
    id: string;
    name: string;
    description: string | null
    isActive: boolean;
    tickets: Ticket[];
};

export default function QueueDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [queue, setQueue] = useState<Queue | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchQueue = useCallback(async () => {
    try {
        const res = await fetch(`/api/queues/${id}`);
        if (res.status === 401) {
            router.push("/login");
            return;
        }
        const data = await res.json();
        setQueue(data);
        } catch {
            setError("Failed to load queue");
        } finally {
            setLoading(false);
        }
    }, [id, router]);

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            if (!cancelled) await fetchQueue();
        };

        load().catch(console.error);
        const interval = setInterval(() => {
            load().catch(console.error);
        }, 5000);

        return () => {
            cancelled = true;
            clearInterval(interval);
        };
    }, [fetchQueue]);

    const issueTicket = async () => {
        setActionLoading(true);
        await fetch(`/api/queues/${id}/tickets`, { method: "POST" });
        await fetchQueue();
        setActionLoading(false);
    }

    const callNext = async () => {
        setActionLoading(true);
        await fetch(`/api/queues/${id}/call-next`, { method: "POST" });
        await fetchQueue();
        setActionLoading(false);
    };

    const updateTicket = async (ticketId: string, status: TicketStatus) => {
        setActionLoading(true);
        await fetch(`/api/tickets/${ticketId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status }),
        });
        await fetchQueue();
        setActionLoading(false);
    };

    const waitingTickets = queue?.tickets.filter((t) => t.status === "WAITING") ?? [];
    const calledTickets = queue?.tickets.filter((t) => t.status === "CALLED") ?? [];
    const doneTickets = queue?.tickets.filter(
        (t) => t.status === "SERVED" || t.status === "SKIPPED"
    ) ?? [];

    const statusColor = (status: TicketStatus) => {
        switch (status) {
            case "WAITING": return "bg-yellow-100 text-yellow-700";
            case "CALLED": return "bg-blue-100 text-blue-700";
            case "SERVED": return "bg-green-100 text-green-700";
            case "SKIPPED": return "bg-gray-100 text-gray-500";
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-400">Loading queue...</p>
            </div>
        );
    }

    if (error || !queue) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-red-500">{error || "Queue not found"}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm">
                <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-blue-600">QFlow</h1>
                    <Link
                        href="/dashboard"
                        className="text-sm text-gray-500 hover:underline"
                    >
                        ← Back to Dashboard
                    </Link>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 py-8">
                <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">{queue.name}</h2>
                            {queue.description && (
                                <p className="text-gray-500 mt-1">{queue.description}</p>
                            )}
                        </div>
                        <span className={`text-sm px-3 py-1 rounded-full ${
                            queue.isActive
                                ? "bg-green-100 text-green-600"
                                : "bg-gray-100 text-gray-500"
                            }`}>
                            {queue.isActive ? "Active" : "Paused"}
                        </span>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mt-6">
                        <div className="text-center p-3 bg-yellow-50 rounded-lg">
                            <p className="text-2xl font-bold text-yellow-600">
                                {waitingTickets.length}
                            </p>
                            <p className="text-sm text-yellow-600">Waiting</p>
                        </div>
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <p className="text-2xl font-bold text-blue-600">
                                {calledTickets.length}
                            </p>
                            <p className="text-sm text-blue-600">Called</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                            <p className="text-2xl font-bold text-green-600">
                                {doneTickets.length}
                            </p>
                            <p className="text-sm text-green-600">Done</p>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                        <button
                            onClick={issueTicket}
                            disabled={actionLoading}
                            className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            + Issue Ticket
                        </button>
                        <button 
                            onClick={callNext}
                            disabled={actionLoading || waitingTickets.length === 0}
                            className="flex-1 bg-green-60 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            Call Next →
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    {calledTickets.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">
                                Now Serving
                            </h3>
                            {calledTickets.map((ticket) => (
                                <div
                                    key={ticket.id}
                                    className="bg-white rounded-xl shadow-sm p-4 flex justify-between items-center border-1-4 border-yellow-400"
                                >
                                    <div>
                                        <p className="text-2xl font-bold text-gray-800">
                                            #{String(ticket.ticketNumber).padStart(3, "0")}
                                        </p>
                                        <span className={`text-xs px-2 py-2 rounded-full ${statusColor(ticket.status)}`}>
                                            {ticket.status}
                                        </span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => updateTicket(ticket.id, "SERVED")}
                                            disabled={actionLoading}
                                            className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-gray-500 transition disabled:opacity-50"
                                        >
                                            ✓ Served
                                        </button>
                                        <button
                                            onClick={() => updateTicket(ticket.id, "SKIPPED")}
                                            disabled={actionLoading}
                                            className="bg-gray-400 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-700 transition disabled:opacity-50"
                                        >
                                            ✕ Skip
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {waitingTickets.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">
                                waiting
                            </h3>
                            {waitingTickets.map((ticket) => (
                                <div
                                    key={ticket.id}
                                    className="bg-white rounded-xl shadow-sm p-4 flex justify-between items-center border-1-4 border-yellow-400"
                                >
                                    <p className="text-xl font-bold text-gray-800">
                                        #{String(ticket.ticketNumber).padStart(3, "0")}
                                    </p>
                                    <span className={`text-xs px-2 py-1 rounded-full ${statusColor(ticket.status)}`}>
                                        {ticket.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    {queue.tickets.length === 0 && (
                        <div className="text-center py-20 text-gray-400">
                            <p className="text-lg">No tickets yet</p>
                            <p className="text-sm mt-1">
                                Click &quot;Issue Ticket&quot; to add the first customer!
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}

