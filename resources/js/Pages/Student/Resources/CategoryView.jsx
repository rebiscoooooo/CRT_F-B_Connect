import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import Pagination from '@/Components/Pagination';
import ResourceGrid from '@/Components/ResourceGrid';
import {
    Folder,
    Search,
    ChevronRight
} from 'lucide-react';

export default function StudentCategoryView({ category, folders = [], resources = { data: [] }, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(`/student/resources/category/${category.slug}`, { search }, { preserveState: true });
    };

    return (
        <AppLayout title={category.name}>
            <Head title={`${category.name} — CRT F&B Connect`} />

            {/* Breadcrumb Navigation */}
            <nav className="flex items-center gap-2 text-xs font-semibold text-[#A8E6E8]/70 mb-6 flex-wrap">
                <Link href="/student/resources" className="hover:text-[#2EC4D6] transition-colors">
                    All Materials
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-[#A8E6E8]/40" />
                <span className="text-[#F4FBFC] font-bold">{category.name}</span>
            </nav>

            {/* Category Banner */}
            <div className="cyber-glass-card p-6 sm:p-8 mb-8">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#2EC4D6] bg-[#0B6E8A]/40 px-3 py-1 rounded-full border border-[#2EC4D6]/30">
                    Category Overview
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-[#F4FBFC] tracking-tight mt-3">
                    {category.name}
                </h1>
                <p className="text-xs sm:text-sm text-[#A8E6E8]/70 mt-2 max-w-2xl leading-relaxed">
                    {category.description}
                </p>
            </div>

            {/* Folders in this Category */}
            {folders.length > 0 && (
                <div className="mb-10">
                    <h3 className="text-base font-bold text-[#F4FBFC] mb-4 flex items-center gap-2">
                        <Folder className="w-5 h-5 text-[#2EC4D6]" />
                        Learning Unit Folders ({folders.length})
                    </h3>

                    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                        {folders.map((folder) => (
                            <Link
                                key={folder.id}
                                href={`/student/resources/folder/${folder.id}`}
                                className="cyber-glass-card cyber-glass-card-hover p-3 sm:p-5 rounded-xl sm:rounded-2xl flex flex-col justify-between group"
                            >
                                <div>
                                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-[#0B6E8A]/30 border border-[#A8E6E8]/20 text-[#2EC4D6] flex items-center justify-center mb-2 sm:mb-3 group-hover:scale-105 transition-transform">
                                        <Folder className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </div>
                                    <h4 className="text-xs sm:text-sm font-bold text-[#F4FBFC] group-hover:text-[#2EC4D6] transition-colors line-clamp-2 sm:line-clamp-1">
                                        {folder.name}
                                    </h4>
                                    <p className="hidden sm:block text-xs text-[#A8E6E8]/70 mt-1 line-clamp-2 leading-relaxed">
                                        {folder.description || 'Curriculum unit module folder.'}
                                    </p>
                                </div>

                                <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-[#A8E6E8]/15 flex items-center justify-between text-[11px] sm:text-xs">
                                    <span className="font-semibold text-[#A8E6E8]/70">
                                        {folder.resources_count} {folder.resources_count === 1 ? 'item' : 'items'}
                                    </span>
                                    <span className="font-bold text-[#2EC4D6] flex items-center gap-0.5 sm:gap-1 group-hover:translate-x-1 transition-transform">
                                        <span className="hidden sm:inline">Open Folder</span>
                                        <span className="sm:hidden">Open</span>
                                        <ChevronRight className="w-3.5 h-3.5" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Category Resources */}
            <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <h3 className="text-base font-bold text-[#F4FBFC]">
                        Available Resources in {category.name}
                    </h3>

                    <form onSubmit={handleSearch} className="flex items-center gap-2">
                        <div className="relative">
                            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#A8E6E8]/50" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search in this category..."
                                className="cyber-glass-input pl-9 pr-3 py-1.5 text-xs rounded-xl w-48 sm:w-64"
                            />
                        </div>
                        <button type="submit" className="cyber-glow-btn px-3 py-1.5 text-xs font-bold rounded-xl cursor-pointer">
                            Filter
                        </button>
                    </form>
                </div>

                {resources.data && resources.data.length > 0 ? (
                    <ResourceGrid
                        resources={resources.data}
                        mode="student"
                        gridClassName="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6 mb-8"
                    />
                ) : (
                    <div className="p-12 cyber-glass-card text-center text-xs text-[#A8E6E8]/60">
                        No materials published in this category yet.
                    </div>
                )}

                <Pagination links={resources.links} />
            </div>
        </AppLayout>
    );
}
