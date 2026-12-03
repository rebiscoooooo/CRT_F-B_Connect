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

export default function StudentFolderView({ folder, subfolders = [], resources = { data: [] }, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(`/student/resources/folder/${folder.id}`, { search }, { preserveState: true });
    };

    return (
        <AppLayout title={folder.name}>
            <Head title={`${folder.name} — CRT F&B Connect`} />

            {/* Breadcrumb Navigation Flow */}
            <nav className="flex items-center gap-2 text-xs font-semibold text-[#A8E6E8]/70 mb-6 flex-wrap">
                <Link href="/student/resources" className="hover:text-[#2EC4D6] transition-colors">
                    All Materials
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-[#A8E6E8]/40" />
                <Link href={`/student/resources/category/${folder.category?.slug}`} className="hover:text-[#2EC4D6] transition-colors">
                    {folder.category?.name}
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-[#A8E6E8]/40" />
                <span className="text-[#F4FBFC] font-bold">{folder.name}</span>
            </nav>

            {/* Folder Header */}
            <div className="cyber-glass-card p-6 sm:p-8 mb-8">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#2EC4D6] bg-[#0B6E8A]/40 px-3 py-1 rounded-full border border-[#2EC4D6]/30">
                    Curriculum Folder
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-[#F4FBFC] tracking-tight mt-3">
                    {folder.name}
                </h1>
                <p className="text-xs sm:text-sm text-[#A8E6E8]/70 mt-2 max-w-2xl leading-relaxed">
                    {folder.description || 'Instructional materials organized for this course unit.'}
                </p>
            </div>

            {/* Nested Subfolders if any */}
            {subfolders.length > 0 && (
                <div className="mb-8">
                    <h3 className="text-sm font-bold text-[#F4FBFC] mb-3 flex items-center gap-2">
                        <Folder className="w-4 h-4 text-[#2EC4D6]" />
                        Subfolders ({subfolders.length})
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
                        {subfolders.map((sub) => (
                            <Link
                                key={sub.id}
                                href={`/student/resources/folder/${sub.id}`}
                                className="p-4 cyber-glass-card cyber-glass-card-hover flex items-center justify-between group"
                            >
                                <div className="flex items-center gap-2.5 overflow-hidden">
                                    <Folder className="w-4 h-4 text-[#2EC4D6] flex-shrink-0" />
                                    <span className="text-xs font-bold text-[#F4FBFC] group-hover:text-[#2EC4D6] truncate">{sub.name}</span>
                                </div>
                                <span className="text-[11px] font-semibold text-[#A8E6E8]/70">{sub.resources_count}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Resources list in folder */}
            <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <h3 className="text-base font-bold text-[#F4FBFC]">
                        Materials in this Unit ({resources.total || resources.data?.length || 0})
                    </h3>

                    <form onSubmit={handleSearch} className="flex items-center gap-2">
                        <div className="relative">
                            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#A8E6E8]/50" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search in this folder..."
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
                        No resources in this folder yet.
                    </div>
                )}

                <Pagination links={resources.links} />
            </div>
        </AppLayout>
    );
}
