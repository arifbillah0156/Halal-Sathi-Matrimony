"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ref, get, query, orderByChild, equalTo } from "firebase/database";
import { db } from "@/lib/firebase";
import bcrypt from "bcryptjs";

export default function LoginPage() {
    const router = useRouter();
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!phone || !password) {
            alert("Phone এবং Password দিন");
            return;
        }

        setLoading(true);

        try {
            const usersRef = ref(db, "users");
            const q = query(usersRef, orderByChild("phone"), equalTo(phone));
            const snapshot = await get(q);

            if (!snapshot.exists()) {
                alert("User not found");
                setLoading(false);
                return;
            }

            let matchedUser = null;

            for (const child of Object.entries(snapshot.val())) {
                const user = child[1];
                const isMatch = bcrypt.compareSync(password, user.password);

                if (isMatch) {
                    matchedUser = user;
                    break;
                }
            }

            if (!matchedUser) {
                alert("Password incorrect");
                setLoading(false);
                return;
            }

            // 🍪 cookie expiry = 3 days
            const maxAge = 60 * 60 * 24 * 3;

            document.cookie = `phone=${encodeURIComponent(phone)}; max-age=${maxAge}; path=/`;
            document.cookie = `password=${encodeURIComponent(
                matchedUser.password
            )}; max-age=${maxAge}; path=/`;

            router.push("/dashboard");
        } catch (error) {
            console.error(error);
            alert("Login failed");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all ring-2 ring-rose-600">
                <div className="bg-gradient-to-r from-pink-600 to-rose-600 p-6 text-white">
                    <h2 className="text-3xl font-bold text-center">Welcome Back</h2>
                    <p className="text-pink-100 text-center mt-1">Login to your Profile
                    </p>
                </div>
                <form onSubmit={handleLogin} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="phone" className="block text-lg font-medium text-gray-900 mb-1">
                            Phone Number
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                                </svg>
                            </div>
                            <input
                                type="tel"
                                id="phone"
                                placeholder="Your phone number"
                                className="w-full border border-gray-300 rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent text-lg"
                                onChange={(e) => setPhone(e.target.value)}
                                value={phone}
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="password" className="block  text-lg font-medium text-gray-900 mb-1">
                            Password
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                placeholder="Your password"
                                className="w-full border border-gray-300 rounded-lg py-2 pl-10 pr-12 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent text-lg"
                                onChange={(e) => setPassword(e.target.value)}
                                value={password}
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                                        <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>

                    <p className="h-0.5 w-1"></p>


                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-pink-600 to-rose-600 text-white py-3 rounded-lg font-medium hover:ring-2 ring-offset-2 ring-rose-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center">
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Login...
                            </span>
                        ) : "Login"}
                    </button>

                    <div className="text-center text-sm text-gray-600 pt-2">
                        Don't have a Profile?{" "}
                        <button
                            type="button"
                            onClick={() => router.push("/registration")}
                            className="font-medium text-pink-600 hover:text-pink-500"
                        >
                            Register
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}