'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, User, Phone, Mail, Lock, Check, Hash, Loader2 } from 'lucide-react';
import { getDatabase, ref, push, query, orderByChild, equalTo, get } from 'firebase/database';
import { app } from '../../lib/firebase.js'; // Make sure to create this firebase config file

const Registration = () => {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        gender: '',
        category: '',
        phone: '',
        email: '',
        password: ''
    });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isButtonFocused, setIsButtonFocused] = useState(false);

    // Generate random UID with current year prefix
    const generateUID = () => {
        const currentYear = new Date().getFullYear();
        const yearPrefix = currentYear.toString().slice(-2); // Get last two digits of current year

        // Generate 4 random digits
        const randomDigits = Math.floor(1000 + Math.random() * 9000);

        return `${yearPrefix}${randomDigits}`;
    };

    // Check if UID already exists in database
    const checkUIDExists = async (uid) => {
        const database = getDatabase(app);
        const usersRef = ref(database, 'users');
        const uidQuery = query(usersRef, orderByChild('uid'), equalTo(uid));

        try {
            const snapshot = await get(uidQuery);
            return snapshot.exists();
        } catch (error) {
            console.error('Error checking UID:', error);
            return false;
        }
    };

    // Check if phone already exists in database
    const checkPhoneExists = async (phone) => {
        const database = getDatabase(app);
        const usersRef = ref(database, 'users');
        const phoneQuery = query(usersRef, orderByChild('phone'), equalTo(phone));

        try {
            const snapshot = await get(phoneQuery);
            return snapshot.exists();
        } catch (error) {
            console.error('Error checking phone:', error);
            return false;
        }
    };

    // Check if email already exists in database
    const checkEmailExists = async (email) => {
        const database = getDatabase(app);
        const usersRef = ref(database, 'users');
        const emailQuery = query(usersRef, orderByChild('email'), equalTo(email));

        try {
            const snapshot = await get(emailQuery);
            return snapshot.exists();
        } catch (error) {
            console.error('Error checking email:', error);
            return false;
        }
    };

    // Generate unique UID that doesn't exist in database
    const generateUniqueUID = async () => {
        let uid = generateUID();
        let uidExists = await checkUIDExists(uid);

        // Keep generating new UIDs until we find one that doesn't exist
        while (uidExists) {
            uid = generateUID();
            uidExists = await checkUIDExists(uid);
        }

        return uid;
    };

    // Format date as day/month/year
    const formatDate = () => {
        const today = new Date();
        const day = today.getDate().toString().padStart(2, '0');
        const month = (today.getMonth() + 1).toString().padStart(2, '0'); // Months are 0-indexed
        const year = today.getFullYear();

        return `${day}/${month}/${year}`;
    };

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });

        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: ''
            });
        }
    };

    // Validate form
    const validateForm = async () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!formData.gender) {
            newErrors.gender = 'Please select your gender';
        }

        if (!formData.category) {
            newErrors.category = 'Please select a category';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'Phone number is required';
        } else if (!/^\d{10}$/.test(formData.phone)) {
            newErrors.phone = 'Please enter a valid 10-digit phone number';
        } else {
            // Check if phone already exists
            const phoneExists = await checkPhoneExists(formData.phone);
            if (phoneExists) {
                newErrors.phone = 'This phone number is already registered';
            }
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        } else {
            // Check if email already exists
            const emailExists = await checkEmailExists(formData.email);
            if (emailExists) {
                newErrors.email = 'This email is already registered';
            }
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!(await validateForm())) {
            // Clear loading state if validation fails
            setIsButtonFocused(false);
            return;
        }

        setIsSubmitting(true);

        try {
            const database = getDatabase(app);
            const usersRef = ref(database, 'users');

            // Generate unique UID and formatted date
            const userUID = await generateUniqueUID();
            const formattedDate = formatDate();

            // Add user data to Firebase with unique UID and formatted date
            await push(usersRef, {
                ...formData,
                uid: userUID,
                registrationDate: formattedDate,
                createdAt: new Date().toISOString()
            });

            // Show success message with the generated UID
            setShowSuccess(true);

            // Reset form
            setFormData({
                name: '',
                gender: '',
                category: '',
                phone: '',
                email: '',
                password: ''
            });

            // Redirect after 3 seconds
            setTimeout(() => {
                router.push('/');
            }, 3000);

        } catch (error) {
            console.error('Error submitting form:', error);
            setErrors({ form: 'Failed to register. Please try again.' });
            // Clear loading state if there's an error
            setIsButtonFocused(false);
        } finally {
            setIsSubmitting(false);
            // Clear loading state when submission is complete
            setIsButtonFocused(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md mx-auto">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-6 text-center">
                        <div className="flex justify-center mb-4">
                            <div className="relative">
                                <Heart className="w-12 h-12 text-white" />
                                <div className="absolute inset-0 bg-white rounded-full blur-xl opacity-30"></div>
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold text-white">Create Your Account</h2>
                        <p className="text-pink-100 mt-2">Join Halal Sathi Matrimony today</p>
                    </div>

                    <div className="p-6">
                        {showSuccess ? (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                                <div className="flex justify-center mb-2">
                                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                        <Check className="w-6 h-6 text-green-600" />
                                    </div>
                                </div>
                                <h3 className="text-lg font-medium text-green-800">Registration Successful!</h3>
                                <p className="text-green-600 mt-1">Your unique ID has been generated</p>
                                <p className="text-green-600 mt-1">Redirecting to homepage...</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Name Field */}
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                                        Full Name
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <User className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.name ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
                                            placeholder="Your full name"
                                        />
                                    </div>
                                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                                </div>

                                {/* Gender Field */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Gender
                                    </label>
                                    <div className="flex space-x-4">
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="boy"
                                                checked={formData.gender === 'boy'}
                                                onChange={handleChange}
                                                className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300"
                                            />
                                            <span className="ml-2 text-sm text-gray-700">Boy</span>
                                        </label>
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="girl"
                                                checked={formData.gender === 'girl'}
                                                onChange={handleChange}
                                                className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300"
                                            />
                                            <span className="ml-2 text-sm text-gray-700">Girl</span>
                                        </label>
                                    </div>
                                    {errors.gender && <p className="mt-1 text-sm text-red-600">{errors.gender}</p>}
                                </div>

                                {/* Category Field */}
                                <div>
                                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                                        Category
                                    </label>
                                    <select
                                        id="category"
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className={`block w-full px-3 py-2 border ${errors.category ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
                                    >
                                        <option value="">Select a category</option>
                                        <option value="dindar">Dindar</option>
                                        <option value="general">General</option>
                                        <option value="non-muslim">Non-Muslim</option>
                                    </select>
                                    {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
                                </div>

                                {/* Phone Field */}
                                <div>
                                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                                        Phone Number
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Phone className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="tel"
                                            id="phone"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.phone ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
                                            placeholder="Your phone number"
                                        />
                                    </div>
                                    {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
                                </div>

                                {/* Email Field */}
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.email ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
                                            placeholder="Your email address"
                                        />
                                    </div>
                                    {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                                </div>

                                {/* Password Field */}
                                <div>
                                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="password"
                                            id="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            className={`block w-full pl-10 pr-3 py-2 border ${errors.password ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent`}
                                            placeholder="Create a password"
                                        />
                                    </div>
                                    {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
                                </div>

                                {/* Form Error */}
                                {errors.form && (
                                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                        <p className="text-sm text-red-600">{errors.form}</p>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    onFocus={() => setIsButtonFocused(true)}
                                    onBlur={() => !isSubmitting && setIsButtonFocused(false)}
                                    className="w-full py-3 px-4 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-medium rounded-lg shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                >
                                    {(isSubmitting || isButtonFocused) ? (
                                        <>
                                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                            {isSubmitting ? 'Creating Account...' : 'Preparing...'}
                                        </>
                                    ) : (
                                        'Create Account'
                                    )}
                                </button>

                                {/* Login Link */}
                                <div className="text-center mt-4">
                                    <p className="text-sm text-gray-600">
                                        Already have an account?{' '}
                                        <button
                                            type="button"
                                            onClick={() => router.push('/login')}
                                            className="font-medium text-pink-600 hover:text-pink-700"
                                        >
                                            Login
                                        </button>
                                    </p>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Registration;