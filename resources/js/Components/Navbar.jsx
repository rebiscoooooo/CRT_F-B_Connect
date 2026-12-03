import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, usePage } from '@inertiajs/react';
import { Bell, Menu, X, User as UserIcon, LogOut, ChevronDown, CheckCheck, ExternalLink } from 'lucide-react';
import ApplicationLogo from './ApplicationLogo';
import PwaInstallButton from './PwaInstallButton';
import { secureLogout } from '../utils/auth';

export default function Navbar({ onToggleSidebar }) {
    const { auth, notifications, appName } = usePage().props;
    const user = auth?.user;

    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [notifCoords, setNotifCoords] = useState({ top: 72, right: 24, isMobile: false });
    const [profileCoords, setProfileCoords] = useState({ top: 72, right: 24 });

    const notifRef = useRef(null);
    const notifPanelRef = useRef(null);
    const profileRef = useRef(null);
    const profilePanelRef = useRef(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const getAnchoredCoords = (triggerEl) => {
        if (!triggerEl || typeof window === 'undefined') return null;
        const rect = triggerEl.getBoundingClientRect();
        return {
            top: Math.round(rect.bottom + 8),
            right: Math.max(12, Math.round(window.innerWidth - rect.right)),
            isMobile: window.innerWidth < 640,
        };
    };

    const updatePanelPositions = () => {
        const nextNotif = getAnchoredCoords(notifRef.current);
        if (nextNotif) setNotifCoords(nextNotif);

        const nextProfile = getAnchoredCoords(profileRef.current);
        if (nextProfile) setProfileCoords({ top: nextProfile.top, right: nextProfile.right });
    };

    // Close dropdowns on click outside
    useEffect(() => {
        function handleClickOutside(event) {
            const clickedInsideNotif =
                (notifRef.current && notifRef.current.contains(event.target)) ||
                (notifPanelRef.current && notifPanelRef.current.contains(event.target));
            const clickedInsideProfile =
                (profileRef.current && profileRef.current.contains(event.target)) ||
                (profilePanelRef.current && profilePanelRef.current.contains(event.target));

            if (!clickedInsideNotif) {
                setIsNotificationOpen(false);
            }
            if (!clickedInsideProfile) {
                setIsProfileOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Keep open panels anchored to their triggers and close on Escape
    useEffect(() => {
        if (!isNotificationOpen && !isProfileOpen) return;

        updatePanelPositions();

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsNotificationOpen(false);
                setIsProfileOpen(false);
            }
        };

        window.addEventListener('resize', updatePanelPositions);
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('resize', updatePanelPositions);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isNotificationOpen, isProfileOpen]);

    const unreadCount = notifications?.unread_count || 0;
    const recentNotifications = notifications?.recent || [];

    return (
        <header className="sticky top-0 z-30 h-16 bg-[#061923]/90 backdrop-blur-md border-b border-[#A8E6E8]/15 px-4 sm:px-6 flex items-center justify-between">
            {/* Left: Mobile hamburger & Logo/Title */}
            <div className="flex items-center gap-3">
                <button
                    onClick={onToggleSidebar}
                    className="p-2 rounded-xl text-[#A8E6E8] hover:text-[#F4FBFC] hover:bg-[#0B6E8A]/30 transition-colors lg:hidden"
                    aria-label="Toggle navigation menu"
                >
                    <Menu className="w-5 h-5" />
                </button>

                <ApplicationLogo
                    size="md"
                    showText={true}
                    subtitle="Digital LMS"
                    href={user?.is_admin ? '/admin/dashboard' : (user ? '/student/dashboard' : '/')}
                    className="group"
                    imgClassName="group-hover:scale-105 transition-transform"
                />
            </div>

            {/* Right: Notifications & User profile */}
            <div className="flex items-center gap-2 sm:gap-3">
                <PwaInstallButton className="hidden md:inline-flex" />

                {/* Notifications Dropdown (Portaled so its backdrop-blur only blurs the area behind the panel) */}
                <div className="relative" ref={notifRef}>
                    <button
                        type="button"
                        onClick={() => {
                            setIsProfileOpen(false);
                            setIsNotificationOpen((prev) => !prev);
                        }}
                        className={`relative p-2 rounded-xl transition-colors cursor-pointer ${
                            isNotificationOpen
                                ? 'text-[#F4FBFC] bg-[#2EC4D6]/20 ring-1 ring-[#2EC4D6]/50'
                                : 'text-[#A8E6E8] hover:text-[#F4FBFC] hover:bg-[#0B6E8A]/30'
                        }`}
                        aria-label="View notifications"
                        aria-expanded={isNotificationOpen}
                    >
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-[#061923] bg-[#2EC4D6] rounded-full ring-2 ring-[#061923] animate-pulse">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {isNotificationOpen && mounted && typeof document !== 'undefined' && createPortal(
                        <div
                            ref={notifPanelRef}
                            role="dialog"
                            aria-label="Notifications"
                            style={
                                notifCoords.isMobile
                                    ? { top: `${notifCoords.top}px`, left: '12px', right: '12px' }
                                    : { top: `${notifCoords.top}px`, right: `${notifCoords.right}px` }
                            }
                            className="fixed w-auto sm:w-96 max-w-[calc(100vw-1.5rem)] sm:max-w-md z-[100] rounded-2xl bg-gradient-to-b from-[#0a3d4f]/92 to-[#061923]/96 backdrop-blur-[32px] border border-[#2EC4D6]/40 shadow-[0_24px_60px_rgba(0,0,0,0.8),0_0_32px_rgba(46,196,214,0.22)] overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[calc(100vh-6rem)]"
                        >
                            <div className="flex items-center justify-between px-4 py-3 border-b border-[#A8E6E8]/15 bg-[#0B6E8A]/25 shrink-0">
                                <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-bold text-[#F4FBFC]">Notifications</h4>
                                    {unreadCount > 0 && (
                                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#2EC4D6]/20 text-[#2EC4D6] border border-[#2EC4D6]/30 rounded-full">
                                            {unreadCount} new
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {unreadCount > 0 && (
                                        <Link
                                            href="/notifications/read-all"
                                            method="post"
                                            as="button"
                                            onClick={() => setIsNotificationOpen(false)}
                                            className="text-xs font-semibold text-[#2EC4D6] hover:text-[#A8E6E8] flex items-center gap-1 cursor-pointer transition-colors"
                                        >
                                            <CheckCheck className="w-3.5 h-3.5" />
                                            Mark all read
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setIsNotificationOpen(false)}
                                        className="p-1 text-[#A8E6E8]/70 hover:text-[#F4FBFC] hover:bg-[#0B6E8A]/40 rounded-lg transition-colors cursor-pointer"
                                        aria-label="Close notifications"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 min-h-0 max-h-[60vh] sm:max-h-80 overflow-y-auto divide-y divide-[#A8E6E8]/10 overscroll-contain">
                                {recentNotifications.length > 0 ? (
                                    recentNotifications.map((notif) => (
                                        <div
                                            key={notif.id}
                                            className={`p-3.5 text-xs transition-colors hover:bg-[#0B6E8A]/25 ${
                                                !notif.read_at ? 'bg-[#2EC4D6]/10' : ''
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="font-semibold text-[#F4FBFC] break-words">{notif.title}</p>
                                                {!notif.read_at && (
                                                    <span className="w-2 h-2 rounded-full bg-[#2EC4D6] flex-shrink-0 mt-1 shadow-[0_0_6px_#2EC4D6]" />
                                                )}
                                            </div>
                                            <p className="text-[#A8E6E8]/80 mt-1 leading-relaxed break-words">{notif.message}</p>
                                            <div className="flex items-center justify-between gap-3 mt-2 pt-1">
                                                <span className="text-[10px] text-[#A8E6E8]/55">
                                                    {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                                <div className="flex items-center gap-3">
                                                    {notif.link && (
                                                        <Link
                                                            href={notif.link}
                                                            onClick={() => setIsNotificationOpen(false)}
                                                            className="text-[10px] font-semibold text-[#A8E6E8] hover:text-[#F4FBFC] inline-flex items-center gap-1 hover:underline"
                                                        >
                                                            Open <ExternalLink className="w-2.5 h-2.5" />
                                                        </Link>
                                                    )}
                                                    {!notif.read_at && (
                                                        <Link
                                                            href={`/notifications/${notif.id}/read`}
                                                            method="post"
                                                            as="button"
                                                            className="text-[10px] font-semibold text-[#2EC4D6] hover:underline cursor-pointer"
                                                        >
                                                            Mark as read
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-6 text-center text-xs text-[#A8E6E8]/55">
                                        No notifications yet.
                                    </div>
                                )}
                            </div>

                            <div className="py-2.5 px-4 border-t border-[#A8E6E8]/15 bg-[#061923]/60 text-center shrink-0">
                                <Link
                                    href="/notifications"
                                    onClick={() => setIsNotificationOpen(false)}
                                    className="text-xs font-semibold text-[#2EC4D6] hover:text-[#A8E6E8] hover:underline inline-flex items-center gap-1 transition-colors"
                                >
                                    View all notifications
                                    <ExternalLink className="w-3 h-3" />
                                </Link>
                            </div>
                        </div>,
                        document.body
                    )}
                </div>

                {/* Profile Menu Dropdown (Portaled so its backdrop-blur only blurs the area behind the panel) */}
                {user ? (
                    <div className="relative" ref={profileRef}>
                        <button
                            type="button"
                            onClick={() => {
                                setIsNotificationOpen(false);
                                setIsProfileOpen((prev) => !prev);
                            }}
                            className={`flex items-center gap-2 p-1 rounded-xl transition-colors cursor-pointer ${
                                isProfileOpen
                                    ? 'bg-[#2EC4D6]/20 ring-1 ring-[#2EC4D6]/50'
                                    : 'hover:bg-[#0B6E8A]/30'
                            }`}
                            aria-label="Open profile menu"
                            aria-expanded={isProfileOpen}
                        >
                            <img
                                src={user.avatar_url}
                                alt={user.name}
                                className="w-8 h-8 rounded-lg object-cover ring-1 ring-[#2EC4D6]/40"
                            />
                            <div className="hidden md:block text-left text-xs">
                                <p className="font-bold text-[#F4FBFC] leading-tight truncate max-w-[120px]">{user.name}</p>
                                <p className="text-[10px] text-[#2EC4D6] font-semibold uppercase">{user.role}</p>
                            </div>
                            <ChevronDown className={`w-3.5 h-3.5 text-[#A8E6E8]/60 hidden sm:block transition-transform duration-150 ${isProfileOpen ? 'rotate-180 text-[#2EC4D6]' : ''}`} />
                        </button>

                        {isProfileOpen && mounted && typeof document !== 'undefined' && createPortal(
                            <div
                                ref={profilePanelRef}
                                role="menu"
                                aria-label="User profile menu"
                                style={{ top: `${profileCoords.top}px`, right: `${profileCoords.right}px` }}
                                className="fixed w-60 z-[100] rounded-2xl bg-gradient-to-b from-[#0a3d4f]/92 to-[#061923]/96 backdrop-blur-[32px] border border-[#2EC4D6]/40 shadow-[0_24px_60px_rgba(0,0,0,0.8),0_0_32px_rgba(46,196,214,0.22)] py-2 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                            >
                                <div className="px-4 py-2.5 border-b border-[#A8E6E8]/15 bg-[#0B6E8A]/20">
                                    <p className="text-xs font-bold text-[#F4FBFC] truncate">{user.name}</p>
                                    <p className="text-[11px] text-[#A8E6E8]/75 truncate">{user.email}</p>
                                    {user.student_number && (
                                        <p className="text-[10px] text-[#2EC4D6] font-mono mt-0.5">ID: {user.student_number}</p>
                                    )}
                                </div>

                                <div className="py-1">
                                    <Link
                                        href="/profile"
                                        onClick={() => setIsProfileOpen(false)}
                                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#A8E6E8] hover:bg-[#0B6E8A]/35 hover:text-[#F4FBFC] transition-colors"
                                    >
                                        <UserIcon className="w-4 h-4 text-[#A8E6E8]/65" />
                                        Profile Settings
                                    </Link>
                                    {user.is_admin ? (
                                        <Link
                                            href="/admin/settings"
                                            onClick={() => setIsProfileOpen(false)}
                                            className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#A8E6E8] hover:bg-[#0B6E8A]/35 hover:text-[#F4FBFC] transition-colors"
                                        >
                                            System Settings
                                        </Link>
                                    ) : null}
                                </div>

                                <div className="pt-1 border-t border-[#A8E6E8]/15">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsProfileOpen(false);
                                            secureLogout();
                                        }}
                                        className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/15 hover:text-rose-300 transition-colors text-left cursor-pointer"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Sign out
                                    </button>
                                </div>
                            </div>,
                            document.body
                        )}
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <Link
                            href="/login"
                            className="px-4 py-2 text-xs font-semibold text-[#A8E6E8] hover:text-[#F4FBFC] cyber-oauth-btn border border-[#A8E6E8]/20 rounded-xl transition-colors"
                        >
                            Log in
                        </Link>
                        <Link
                            href="/register"
                            className="px-4 py-2 text-xs font-semibold text-[#F4FBFC] cyber-glow-btn rounded-xl shadow-sm transition-colors"
                        >
                            Register
                        </Link>
                    </div>
                )}
            </div>
        </header>
    );
}

