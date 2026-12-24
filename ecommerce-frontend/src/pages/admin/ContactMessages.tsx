
import { useMemo, useState } from "react";
import {
    Mail,
    Search,
    Eye,
    X,
    RefreshCw,
    MessageSquare,
    Calendar,
    User,
    Send,
    Inbox,
    AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAdminContactMessages } from "../../service/admin/contact/useContactMessages";
import type { ContactMessage } from "../../service/admin/contact/types";

const ContactMessages = () => {
    const [search, setSearch] = useState("");
    const [selectedMessage, setSelectedMessage] =
        useState<ContactMessage | null>(null);

    const {
        data: messages = [],
        isLoading,
        isFetching,
        refetch,
        isError,
    } = useAdminContactMessages();

    const filteredMessages = useMemo(() => {
        const query = search.toLowerCase().trim();

        if (!query) return messages;

        return messages.filter((message) =>
            [
                message.name,
                message.email,
                message.subject,
                message.message,
            ].some((value) => value?.toLowerCase().includes(query)),
        );
    }, [messages, search]);

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const handleReply = (email: string, subject: string) => {
        const mailSubject = encodeURIComponent(`Re: ${subject}`);
        window.location.href = `mailto:${email}?subject=${mailSubject}`;
    };

    const handleRefresh = async () => {
        try {
            await refetch();
        } catch {
            toast.error("Unable to refresh messages.");
        }
    };

    if (isLoading) {
        return (
            <div className="flex min-h-[350px] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <RefreshCw className="h-8 w-8 animate-spin text-[#168675]" />
                    <p className="text-sm text-gray-500">
                        Loading contact messages...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="mb-1 flex items-center gap-2 text-sm text-gray-500">
                        <Inbox className="h-4 w-4" />
                        Admin / Contact Messages
                    </div>

                    <h1 className="text-2xl font-bold text-[#092e2b]">
                        Contact Messages
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        View and respond to messages sent by your customers.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={isFetching}
                    className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-[#168675] hover:text-[#168675] disabled:opacity-60"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                    />
                    Refresh
                </button>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="rounded-xl bg-[#e6f4f0] p-3 text-[#168675]">
                        <MessageSquare className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Total Messages</p>
                        <h2 className="mt-1 text-2xl font-bold text-[#092e2b]">
                            {messages.length}
                        </h2>
                    </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                        <Mail className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Matching Messages</p>
                        <h2 className="mt-1 text-2xl font-bold text-[#092e2b]">
                            {filteredMessages.length}
                        </h2>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by name, email or subject..."
                        className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#168675] focus:ring-2 focus:ring-[#168675]/10"
                    />
                </div>

                <p className="text-sm text-gray-500">
                    Showing {filteredMessages.length} of {messages.length} messages
                </p>
            </div>

            {/* Error */}
            {isError && (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
                    <AlertCircle className="h-8 w-8 text-red-500" />
                    <p className="text-sm font-medium text-red-700">
                        Unable to load contact messages.
                    </p>
                    <button
                        type="button"
                        onClick={handleRefresh}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Desktop Table */}
            {!isError && (
                <div className="hidden overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm md:block">
                    {filteredMessages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <Inbox className="h-12 w-12 text-gray-300" />
                            <h3 className="mt-4 font-semibold text-gray-700">
                                No messages found
                            </h3>
                            <p className="mt-1 text-sm text-gray-400">
                                {search
                                    ? "Try searching with another keyword."
                                    : "Customer messages will appear here."}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[750px] text-left">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                                    <tr>
                                        <th className="px-5 py-4 font-medium">Customer</th>
                                        <th className="px-5 py-4 font-medium">Subject</th>
                                        <th className="px-5 py-4 font-medium">Message</th>
                                        <th className="px-5 py-4 font-medium">Received</th>
                                        <th className="px-5 py-4 text-right font-medium">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {filteredMessages.map((message) => (
                                        <tr
                                            key={message.id}
                                            className="transition hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-semibold text-[#092e2b]">
                                                    {message.name}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    {message.email}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-gray-700">
                                                {message.subject}
                                            </td>

                                            <td className="max-w-[250px] px-5 py-4">
                                                <p className="truncate text-sm text-gray-500">
                                                    {message.message}
                                                </p>
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                                                {formatDate(message.created_at)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedMessage(message)}
                                                        title="View message"
                                                        className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleReply(message.email, message.subject)
                                                        }
                                                        title="Reply by email"
                                                        className="rounded-lg bg-[#e6f4f0] p-2 text-[#168675] transition hover:bg-[#d2eee5]"
                                                    >
                                                        <Send className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Mobile Cards */}
            {!isError && (
                <div className="space-y-3 md:hidden">
                    {filteredMessages.length === 0 ? (
                        <div className="rounded-2xl border border-gray-100 bg-white py-12 text-center">
                            <Inbox className="mx-auto h-10 w-10 text-gray-300" />
                            <p className="mt-3 text-sm font-medium text-gray-600">
                                No messages found
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                                {search
                                    ? "Try another search."
                                    : "Customer messages will appear here."}
                            </p>
                        </div>
                    ) : (
                        filteredMessages.map((message) => (
                            <div
                                key={message.id}
                                className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h3 className="truncate font-semibold text-[#092e2b]">
                                            {message.name}
                                        </h3>
                                        <p className="mt-1 truncate text-xs text-gray-500">
                                            {message.email}
                                        </p>
                                    </div>

                                    <span className="shrink-0 rounded-lg bg-[#e6f4f0] p-2 text-[#168675]">
                                        <Mail className="h-4 w-4" />
                                    </span>
                                </div>

                                <div className="mt-4">
                                    <p className="text-sm font-medium text-gray-800">
                                        {message.subject}
                                    </p>
                                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                                        {message.message}
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                                    <span className="flex items-center gap-1.5 text-xs text-gray-400">
                                        <Calendar className="h-3.5 w-3.5" />
                                        {formatDate(message.created_at)}
                                    </span>

                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedMessage(message)}
                                            className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-600"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            View
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleReply(message.email, message.subject)
                                            }
                                            className="flex items-center gap-1.5 rounded-lg bg-[#e6f4f0] px-3 py-2 text-xs font-medium text-[#168675]"
                                        >
                                            <Send className="h-3.5 w-3.5" />
                                            Reply
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Message Details Modal */}
            {selectedMessage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedMessage(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-gray-100 p-5">
                            <div>
                                <h2 className="text-lg font-bold text-[#092e2b]">
                                    Message Details
                                </h2>
                                <p className="mt-1 text-xs text-gray-400">
                                    Customer contact message
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedMessage(null)}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-5 p-5">
                            <div className="flex items-start gap-3">
                                <div className="rounded-xl bg-[#e6f4f0] p-3 text-[#168675]">
                                    <User className="h-5 w-5" />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs text-gray-400">Customer</p>
                                    <p className="mt-1 font-semibold text-[#092e2b]">
                                        {selectedMessage.name}
                                    </p>
                                    <p className="mt-1 break-all text-sm text-gray-500">
                                        {selectedMessage.email}
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl bg-gray-50 p-4">
                                <p className="text-xs font-medium text-gray-400">Subject</p>
                                <p className="mt-2 font-semibold text-gray-800">
                                    {selectedMessage.subject}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-medium text-gray-400">Message</p>
                                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                                    {selectedMessage.message}
                                </p>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <Calendar className="h-4 w-4" />
                                Received: {formatDate(selectedMessage.created_at)}
                            </div>
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 p-5 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setSelectedMessage(null)}
                                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    handleReply(
                                        selectedMessage.email,
                                        selectedMessage.subject,
                                    )
                                }
                                className="flex items-center justify-center gap-2 rounded-xl bg-[#092e2b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#168675]"
                            >
                                <Send className="h-4 w-4" />
                                Reply via Email
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ContactMessages;
