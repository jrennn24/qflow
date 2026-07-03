"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
    queueId: string;
}

export default function JoinQueueButton({ queueId }: Props) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleJoin() {
        setLoading(true);
        setError("");

        try {
            const res = await fetch(`/api/queues/${queueId}/public-ticket`, {
                method: "POST",
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to join queue");
            }

            const { ticketId } = await res.json();
            router.push(`/queue/${queueId}/ticket/${ticketId}`);
        } catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Something went wrong");
            }
            setLoading(false);
        }
    }

    return (
        <div className="space-y-2">
            <button
                onClick={handleJoin}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors"
            >
                {loading ? "Joining..." : "Take a Number"}
            </button>
            {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>
    );
}