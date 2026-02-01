"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ref, get, query, orderByChild, equalTo } from "firebase/database";
import { db } from "@/lib/firebase";

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // 🍪 cookie reader (safe)
    const getCookie = (name) => {
        const match = document.cookie
            .split("; ")
            .find((row) => row.startsWith(name + "="));
        return match ? decodeURIComponent(match.split("=")[1]) : null;
    };

    useEffect(() => {
        const phone = getCookie("phone");
        const passwordHash = getCookie("password");

        // ❌ cookie না থাকলে
        if (!phone || !passwordHash) {
            router.replace("/login");
            return;
        }

        const verifyUser = async () => {
            try {
                const usersRef = ref(db, "users");
                const q = query(usersRef, orderByChild("phone"), equalTo(phone));
                const snapshot = await get(q);

                if (!snapshot.exists()) {
                    router.replace("/login");
                    return;
                }

                let matchedUser = null;

                Object.values(snapshot.val()).forEach((u) => {
                    if (u.password === passwordHash) {
                        matchedUser = u;
                    }
                });

                if (!matchedUser) {
                    router.replace("/login");
                    return;
                }

                setUser(matchedUser);
            } catch (err) {
                console.error(err);
                router.replace("/login");
            } finally {
                setLoading(false);
            }
        };

        verifyUser();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                    <p className="mt-4 text-gray-600">Checking authentication...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all hover:scale-105">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white">
                    <h1 className="text-2xl font-bold">Dashboard 🎉</h1>
                    <p className="text-indigo-100 mt-1">Welcome back!</p>
                </div>
                <div className="p-6">
                    <div className="mb-6">
                        <div className="flex items-center mb-4">
                            <div className="bg-indigo-100 rounded-full p-3 mr-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Name</p>
                                <p className="font-semibold text-gray-800">{user.name}</p>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <div className="bg-indigo-100 rounded-full p-3 mr-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Phone</p>
                                <p className="font-semibold text-gray-800">{user.phone}</p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            document.cookie = "phone=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                            document.cookie = "password=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                            router.replace("/login");
                        }}
                        className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-indigo-600 hover:to-purple-700 transition-all"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );
}