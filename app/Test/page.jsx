'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, User, Search, Filter, X, Mail, Phone, Calendar } from 'lucide-react';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '../../lib/firebase.js';

const FindMatch = () => {
    const router = useRouter();
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        gender: '',
        category: ''
    });

    // Fetch users from Firebase
    useEffect(() => {
        const database = getDatabase(app);
        const usersRef = ref(database, 'users');

        const unsubscribe = onValue(usersRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const usersArray = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
                setUsers(usersArray);
                setFilteredUsers(usersArray);
            } else {
                setUsers([]);
                setFilteredUsers([]);
            }
            setLoading(false);
        }, (error) => {
            console.error('Error fetching users:', error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Apply filters and search
    useEffect(() => {
        let result = users;

        // Apply search term
        if (searchTerm) {
            result = result.filter(user =>
                user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Apply gender filter
        if (filters.gender) {
            result = result.filter(user => user.gender === filters.gender);
        }

        // Apply category filter
        if (filters.category) {
            result = result.filter(user => user.category === filters.category);
        }

        setFilteredUsers(result);
    }, [users, searchTerm, filters]);

    // Handle filter change
    const handleFilterChange = (name, value) => {
        setFilters({
            ...filters,
            [name]: value
        });
    };

    // Clear all filters
    const clearFilters = () => {
        setFilters({
            gender: '',
            category: ''
        });
        setSearchTerm('');
    };

    // Format date
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="flex justify-center mb-4">
                        <div className="relative">
                            <Heart className="w-12 h-12 text-pink-500" />
                            <div className="absolute inset-0 bg-pink-500 rounded-full blur-xl opacity-30"></div>
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-pink-600">Find Your Perfect Match</h1>
                    <p className="text-gray-600 mt-2">Discover compatible partners from our community</p>
                </div>

                {/* Search and Filters */}
                <div className="bg-white rounded-xl shadow-md p-4 mb-8">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center justify-center px-4 py-2 bg-pink-100 text-pink-700 rounded-lg hover:bg-pink-200 transition-colors"
                        >
                            <Filter className="w-5 h-5 mr-2" />
                            Filters
                        </button>
                    </div>

                    {/* Filter Options */}
                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                                    <select
                                        value={filters.gender}
                                        onChange={(e) => handleFilterChange('gender', e.target.value)}
                                        className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                    >
                                        <option value="">All</option>
                                        <option value="boy">Boy</option>
                                        <option value="girl">Girl</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                    <select
                                        value={filters.category}
                                        onChange={(e) => handleFilterChange('category', e.target.value)}
                                        className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                    >
                                        <option value="">All</option>
                                        <option value="dindar">Dindar</option>
                                        <option value="general">General</option>
                                        <option value="non-muslim">Non-Muslim</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mt-4 flex justify-end">
                                <button
                                    onClick={clearFilters}
                                    className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                                >
                                    <X className="w-4 h-4 mr-1" />
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Count */}
                <div className="mb-6 text-gray-600">
                    {loading ? (
                        <p>Loading profiles...</p>
                    ) : (
                        <p>Found {filteredUsers.length} {filteredUsers.length === 1 ? 'profile' : 'profiles'}</p>
                    )}
                </div>

                {/* Users Grid */}
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"></div>
                    </div>
                ) : filteredUsers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredUsers.map((user) => (
                            <div key={user.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                                <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-4 text-center">
                                    <div className="w-20 h-20 mx-auto bg-white rounded-full flex items-center justify-center mb-3">
                                        <User className="w-10 h-10 text-pink-500" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white">{user.name}</h3>
                                    <div className="flex justify-center mt-2 space-x-2">
                                        <span className={`px-2 py-1 text-xs rounded-full ${user.gender === 'boy'
                                                ? 'bg-blue-100 text-blue-800'
                                                : 'bg-pink-100 text-pink-800'
                                            }`}>
                                            {user.gender === 'boy' ? 'Male' : 'Female'}
                                        </span>
                                        <span className="px-2 py-1 text-xs rounded-full bg-white bg-opacity-20 text-white">
                                            {user.category}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-4 space-y-3">
                                    <div className="flex items-center text-gray-600">
                                        <Mail className="w-4 h-4 mr-2 text-gray-400" />
                                        <span className="text-sm truncate">{user.email}</span>
                                    </div>
                                    <div className="flex items-center text-gray-600">
                                        <Phone className="w-4 h-4 mr-2 text-gray-400" />
                                        <span className="text-sm">{user.phone}</span>
                                    </div>
                                    <div className="flex items-center text-gray-600">
                                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                        <span className="text-sm">Joined {formatDate(user.createdAt)}</span>
                                    </div>
                                    <button className="w-full mt-4 py-2 px-4 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all">
                                        View Profile
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-md p-8 text-center">
                        <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <User className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-medium text-gray-700 mb-2">No profiles found</h3>
                        <p className="text-gray-500 mb-4">Try adjusting your search or filters</p>
                        <button
                            onClick={clearFilters}
                            className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white font-medium rounded-lg transition-colors"
                        >
                            Clear Filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FindMatch;