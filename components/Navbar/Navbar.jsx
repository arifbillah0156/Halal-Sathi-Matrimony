'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, User, ChevronDown, Heart, LayoutDashboard, LogOut } from 'lucide-react';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileDropdownOpen, setIsMobileDropdownOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false); // Simulate Login State
    const [isScrolled, setIsScrolled] = useState(false);

    const pathname = usePathname();
    const router = useRouter();
    const dropdownRef = useRef(null);
    const mobileDropdownRef = useRef(null);

    // Handle scroll effect
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 10) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
            if (mobileDropdownRef.current && !mobileDropdownRef.current.contains(event.target)) {
                setIsMobileDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const navLinks = [
        { name: 'Home', href: '/' },
        { name: 'About', href: '/about' },
        { name: 'Find Match', href: '/find-match' },
        { name: 'Dashboard', href: '/dashboard' },
        { name: 'Success Stories', href: '/success-stories' },
        { name: 'Contact', href: '/contact' },
    ];

    const handleNavClick = (href) => {
        router.push(href);
        setIsOpen(false); // Close mobile menu on navigation
    };

    return (
        <nav className={`w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-white shadow-sm'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20 items-center">

                    {/* 1. LEFT: Logo */}
                    <div className="shrink-0 flex items-center cursor-pointer group" onClick={() => handleNavClick('/')}>
                        <div className="text-pink-500 mr-2 group-hover:scale-110 transition-transform">
                            {/* Heart Icon Logo */}
                            <div className="relative">
                                <Heart className="w-8 h-8" />
                                <div className="absolute inset-0 bg-pink-500 rounded-full blur-xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
                            </div>
                        </div>
                        <div>
                            <h1 className="font-bold text-xl md:text-2xl text-pink-600 tracking-tight leading-none">
                                Halal Sathi
                            </h1>
                            <p className="text-[10px] md:text-xs text-pink-400 font-medium tracking-widest uppercase mt-1">
                                Matrimony
                            </p>
                        </div>
                    </div>

                    {/* 2. MIDDLE: Desktop Navigation */}
                    <div className="hidden md:flex space-x-1">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <button
                                    key={link.name}
                                    onClick={() => handleNavClick(link.href)}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 relative group
                    ${isActive
                                            ? 'text-white bg-gradient-to-r from-pink-500 to-rose-500 shadow-md'
                                            : 'text-gray-600 hover:text-white hover:bg-gradient-to-r hover:from-pink-500 hover:to-rose-500'
                                        }`}
                                >
                                    {link.name}
                                </button>
                            );
                        })}
                    </div>

                    {/* 3. RIGHT: Auth & Mobile Toggle */}
                    <div className="flex items-center space-x-4">

                        {/* Desktop Auth View */}
                        <div className="hidden md:block">
                            {!isLoggedIn ? (
                                <div className="flex items-center space-x-3">
                                    <button
                                        onClick={() => handleNavClick('/login')}
                                        className="text-pink-600 hover:text-pink-700 font-medium text-sm px-4 py-2 rounded-full border border-pink-300 hover:border-pink-400 transition-all"
                                    >
                                        Login
                                    </button>
                                    <button
                                        onClick={() => handleNavClick('/registration')}
                                        className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-medium text-sm px-6 py-2 rounded-full shadow-md hover:shadow-lg transition-all transform hover:scale-105"
                                    >
                                        Register
                                    </button>
                                </div>
                            ) : (
                                <div className="relative" ref={dropdownRef}>
                                    <button
                                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                        className="flex items-center space-x-2 focus:outline-none bg-gradient-to-r from-pink-100 to-rose-100 hover:from-pink-200 hover:to-rose-200 px-3 py-2 rounded-full border border-pink-200 transition-all"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 flex items-center justify-center text-white">
                                            <User className="w-5 h-5" />
                                        </div>
                                        <span className="text-sm font-medium text-gray-700 hidden lg:block">Profile</span>
                                        <ChevronDown className="w-4 h-4" />
                                    </button>

                                    {/* Dropdown Menu */}
                                    {isDropdownOpen && (
                                        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-pink-100 py-3 transform transition-all duration-200 scale-100 origin-top-right">
                                            <button
                                                onClick={() => handleNavClick('/dashboard')}
                                                className="flex items-center w-full px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gradient-to-r hover:from-pink-50 hover:to-rose-50 hover:text-pink-600 rounded-lg mx-2 transition-all group"
                                            >
                                                <LayoutDashboard className="w-5 h-5 mr-3 text-pink-500 group-hover:scale-110 transition-transform" />
                                                <span>Dashboard</span>
                                            </button>
                                            <div className="border-t border-pink-100 my-2"></div>
                                            <button
                                                onClick={() => { setIsLoggedIn(false); setIsDropdownOpen(false); }}
                                                className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg mx-2 transition-all group"
                                            >
                                                <LogOut className="w-5 h-5 mr-3 text-red-500 group-hover:scale-110 transition-transform" />
                                                <span>Logout</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden flex items-center">
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="text-gray-600 hover:text-pink-600 focus:outline-none p-2 rounded-full hover:bg-pink-50 transition-all"
                            >
                                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. MOBILE MENU */}
            <div className={`md:hidden bg-white border-t border-pink-100 overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-screen' : 'max-h-0'}`}>
                <div className="px-4 pt-2 pb-6 space-y-1 shadow-inner bg-gradient-to-b from-pink-50 to-white">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <button
                                key={link.name}
                                onClick={() => handleNavClick(link.href)}
                                className={`block w-full text-left px-3 py-3 rounded-md text-base font-medium border-l-4 transition-all ${isActive
                                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-600 shadow-sm'
                                    : 'text-gray-600 border-transparent hover:text-pink-600 hover:bg-gradient-to-r hover:from-pink-50 hover:to-rose-50'
                                    }`}
                            >
                                {link.name}
                            </button>
                        )
                    })}

                    <div className="border-t border-pink-200 my-2"></div>

                    {/* Mobile Auth */}
                    {!isLoggedIn ? (
                        <div className="mt-4 space-y-3">
                            <button
                                onClick={() => handleNavClick('/login')}
                                className="w-full block px-4 py-3 border border-pink-500 text-pink-600 font-medium rounded-md hover:bg-pink-50 transition-all"
                            >
                                Login
                            </button>
                            <button
                                onClick={() => handleNavClick('/registration')}
                                className="w-full block px-4 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-medium rounded-md shadow-sm hover:shadow-md transition-all"
                            >
                                Register
                            </button>
                        </div>
                    ) : (
                        <div className="mt-4 space-y-1" ref={mobileDropdownRef}>
                            <button
                                onClick={() => setIsMobileDropdownOpen(!isMobileDropdownOpen)}
                                className="flex items-center justify-between w-full px-3 py-3 text-gray-700 hover:bg-pink-50 rounded-md transition-colors"
                            >
                                <div className="flex items-center">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 flex items-center justify-center text-white mr-3">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Welcome Back</p>
                                    </div>
                                </div>
                                <ChevronDown className={`w-4 h-4 transition-transform ${isMobileDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Mobile Dropdown Menu */}
                            <div className={`overflow-hidden transition-all duration-300 ${isMobileDropdownOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'}`}>
                                <div className="pl-11 pr-3 py-2 space-y-2">
                                    <button
                                        onClick={() => handleNavClick('/dashboard')}
                                        className="flex items-center w-full px-4 py-3 text-sm font-medium text-gray-700 bg-white hover:bg-gradient-to-r hover:from-pink-50 hover:to-rose-50 hover:text-pink-600 rounded-lg transition-all group shadow-sm border border-gray-100"
                                    >
                                        <LayoutDashboard className="w-5 h-5 mr-3 text-pink-500 group-hover:scale-110 transition-transform" />
                                        <span>Dashboard</span>
                                    </button>
                                    <button
                                        onClick={() => { setIsLoggedIn(false); setIsMobileDropdownOpen(false); setIsOpen(false); }}
                                        className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-600 bg-white hover:bg-red-50 rounded-lg transition-all group shadow-sm border border-gray-100"
                                    >
                                        <LogOut className="w-5 h-5 mr-3 text-red-500 group-hover:scale-110 transition-transform" />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;