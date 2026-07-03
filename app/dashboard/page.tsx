import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/prisma";

export default async function DashboardPage() {
    const session = await auth();

    if (!session) {
        redirect("/login");
    }

    const queues = await prisma.queue.findMany({
        where: { userId: session.user?.id ?? "" },
        include: {
            _count: {
                select: { tickets: true },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm">
                <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-blue-600">QFlow</h1>
                    <div className="flex items-center gap-4">
                        <span className="text-gray-600 text-sm">
                            Welcome, {session.user?.name}!
                        </span>
                        <Link
                            href="/api/auth/signout"
                            className="text-sm text-red-500 hover:underline"
                        >
                            Logout
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-gray-800">Your Queues</h2>
                    <Link
                        href="/dashboard/queues/new"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                    >
                        + New Queue
                    </Link>
                </div>

                {queues.length === 0 ? (
                    <div className="text-center py-20 text-gray-400">
                        <p className="text-lg">No queues yet</p>
                        <p className="text-sm mt-1">Create your first queue to get started!</p>
                    </div>
                    )   :   (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {queues.map((queue) => (
                            <Link
                                key={queue.id}
                                href={`/dashboard/queues/${queue.id}`}
                                className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition border border-gray-100"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="font-semibold text-gray-800">{queue.name}</h3>
                                    <span
                                        className={`text-xs px-2 py-1 rounded-full ${
                                        queue.isActive
                                            ? "bg-green-100 text-green-600"
                                            : "bg-gray-100 text-gray-500"
                                        }`}
                                    >
                                        {queue.isActive ? "Active" : "Paused"}
                                    </span>
                                </div>
                                {queue.description && (
                                    <p className="text-gray-500 text-sm mb-3">{queue.description}</p>
                                )}
                                <p className="text-sm text-gray-400">
                                    {queue._count.tickets} ticket(s) total
                                </p>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}