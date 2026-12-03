import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import {
    Video,
    Image as ImageIcon,
    FileText,
    BookOpen,
    Folder,
    Eye,
    Download,
    ArrowRight,
    Edit3,
    ChevronRight,
    Calendar,
    HardDrive
} from 'lucide-react';

const TYPE_BADGE_CLASSES = {
    video: 'bg-[#0B6E8A]/90 text-[#F4FBFC] border-[#2EC4D6]/40',
    illustration: 'bg-sky-500/90 text-white border-sky-400/40',
    pdf: 'bg-emerald-600/90 text-white border-emerald-400/40',
    text: 'bg-amber-600/90 text-white border-amber-400/40',
    other: 'bg-amber-600/90 text-white border-amber-400/40',
};

function ResourceTypeIcon({ type, className = 'w-10 h-10' }) {
    if (type === 'video') return <Video className={`${className} text-[#2EC4D6]`} />;
    if (type === 'pdf') return <FileText className={`${className} text-emerald-400`} />;
    if (type === 'text') return <BookOpen className={`${className} text-amber-400`} />;
    if (type === 'illustration') return <ImageIcon className={`${className} text-sky-400`} />;
    return <Folder className={`${className} text-[#A8E6E8]/50`} />;
}

export default function ResourceGrid({
    resources = [],
    mode = 'admin',
    gridClassName = 'grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-6 mb-8',
}) {
    const [selectedResource, setSelectedResource] = useState(null);
    const isAdmin = mode === 'admin';
    const baseUrl = isAdmin ? '/admin/resources' : '/student/resources';

    const renderMediaPreview = (res, iconSize = 'w-7 h-7 sm:w-10 sm:h-10') => {
        if (res.thumbnail_url) {
            return (
                <img
                    src={res.thumbnail_url}
                    alt={res.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
            );
        }
        if (res.resource_type === 'illustration' && res.file_url) {
            return (
                <img
                    src={res.file_url}
                    alt={res.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
            );
        }
        return (
            <div className="text-[#A8E6E8]/40 flex flex-col items-center">
                <ResourceTypeIcon type={res.resource_type} className={iconSize} />
            </div>
        );
    };

    return (
        <>
            <div className={gridClassName}>
                {resources.map((res) => {
                    const badgeClass = TYPE_BADGE_CLASSES[res.resource_type] || TYPE_BADGE_CLASSES.other;

                    return (
                        <div
                            key={res.id}
                            className="relative cyber-glass-card cyber-glass-card-hover rounded-xl sm:rounded-2xl overflow-hidden flex flex-col group"
                        >
                            {/* Mobile-only full-card tap target to open complete details modal */}
                            <button
                                type="button"
                                onClick={() => setSelectedResource(res)}
                                className="sm:hidden absolute inset-0 z-10 w-full h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2EC4D6]"
                                aria-label={`Inspect details for ${res.title}`}
                            />

                            {/* Card Media Preview Header */}
                            <div className="relative aspect-[4/3] sm:aspect-video bg-[#061923] overflow-hidden flex items-center justify-center border-b border-[#A8E6E8]/15">
                                {renderMediaPreview(res)}

                                <span className={`absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 px-1.5 sm:px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase rounded-md shadow-md border ${badgeClass}`}>
                                    {res.resource_type}
                                </span>

                                {isAdmin && res.visibility && (
                                    <span className={`absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[10px] font-bold rounded-md uppercase tracking-wider backdrop-blur-md border ${
                                        res.visibility === 'published'
                                            ? 'bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
                                            : 'bg-[#061923]/80 text-[#A8E6E8]/70 border-[#A8E6E8]/20'
                                    }`}>
                                        <span className="hidden sm:inline">{res.visibility}</span>
                                        <span className="sm:hidden">{res.visibility === 'published' ? 'PUB' : res.visibility.slice(0, 3)}</span>
                                    </span>
                                )}
                            </div>

                            {/* Content: Minimal on Mobile, Full Summary on Desktop */}
                            <div className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between">
                                <div>
                                    {(res.category?.name || res.folder?.name) && (
                                        <div className="hidden sm:block text-[11px] font-semibold text-[#2EC4D6] uppercase tracking-wider mb-1 truncate">
                                            {res.category?.name} {res.folder ? `› ${res.folder.name}` : ''}
                                        </div>
                                    )}

                                    {/* Mobile Title (non-link, handled by tap overlay) */}
                                    <h3 className="sm:hidden text-xs font-bold text-[#F4FBFC] line-clamp-2 leading-snug">
                                        {res.title}
                                    </h3>

                                    {/* Desktop Title Link */}
                                    <Link
                                        href={`${baseUrl}/${res.id}`}
                                        className="hidden sm:block text-sm font-bold text-[#F4FBFC] hover:text-[#2EC4D6] transition-colors line-clamp-1"
                                    >
                                        {res.title}
                                    </Link>

                                    <p className="hidden sm:block text-xs text-[#A8E6E8]/70 mt-1 line-clamp-2 leading-relaxed">
                                        {res.description || (isAdmin ? 'No description provided.' : 'Curriculum resource material.')}
                                    </p>
                                </div>

                                {/* Mobile Minimal Meta Row */}
                                <div className="sm:hidden mt-2 pt-1.5 border-t border-[#A8E6E8]/10 flex items-center justify-between text-[10px] text-[#A8E6E8]/70">
                                    <span className="truncate font-medium text-[#2EC4D6]/90">
                                        {res.formatted_file_size !== '—' ? res.formatted_file_size : (res.category?.name || 'Details')}
                                    </span>
                                    <ChevronRight className="w-3.5 h-3.5 text-[#2EC4D6] shrink-0" />
                                </div>

                                {/* Desktop Full Stats Row */}
                                <div className="hidden sm:flex mt-4 pt-3 border-t border-[#A8E6E8]/15 items-center justify-between text-xs text-[#A8E6E8]/70 font-medium">
                                    <span className="flex items-center gap-1">
                                        <Eye className="w-3.5 h-3.5 text-[#2EC4D6]" />
                                        {res.views_count}{!isAdmin ? ' views' : ''}
                                    </span>
                                    {isAdmin && (
                                        <span className="flex items-center gap-1">
                                            <Download className="w-3.5 h-3.5 text-[#2EC4D6]" />
                                            {res.downloads_count}
                                        </span>
                                    )}
                                    <span className="text-[11px] font-mono text-[#A8E6E8]">
                                        {res.formatted_file_size}
                                    </span>
                                </div>
                            </div>

                            {/* Desktop Action Bar */}
                            <div className="hidden sm:flex px-5 py-3 bg-[#061923]/60 border-t border-[#A8E6E8]/15 items-center justify-between">
                                <Link
                                    href={`${baseUrl}/${res.id}`}
                                    className="text-xs font-bold text-[#2EC4D6] hover:text-[#A8E6E8] inline-flex items-center gap-1 transition-colors"
                                >
                                    {isAdmin ? 'View Details' : 'Access Resource'}
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                                <div className="flex items-center gap-1">
                                    {isAdmin ? (
                                        <Link
                                            href={`/admin/resources/${res.id}/edit`}
                                            className="p-1 text-[#A8E6E8] hover:text-[#2EC4D6] hover:bg-[#0B6E8A]/30 rounded transition-colors"
                                            title="Edit"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                        </Link>
                                    ) : (
                                        <a
                                            href={`/student/resources/${res.id}/download`}
                                            className="p-1 text-[#A8E6E8]/60 hover:text-[#2EC4D6] rounded transition-colors"
                                            title="Download"
                                        >
                                            <Download className="w-4 h-4" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Mobile Tap-to-View Full Resource Details Modal */}
            <Modal
                isOpen={Boolean(selectedResource)}
                onClose={() => setSelectedResource(null)}
                title="Resource Details"
                maxWidth="max-w-lg"
                footer={
                    selectedResource && (
                        <div className="flex items-center gap-2.5 w-full">
                            {isAdmin ? (
                                <>
                                    <Link
                                        href={`/admin/resources/${selectedResource.id}/edit`}
                                        onClick={() => setSelectedResource(null)}
                                        className="cyber-oauth-btn px-4 py-2.5 text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 shrink-0"
                                    >
                                        <Edit3 className="w-3.5 h-3.5 text-[#2EC4D6]" />
                                        Edit
                                    </Link>
                                    <Link
                                        href={`/admin/resources/${selectedResource.id}`}
                                        onClick={() => setSelectedResource(null)}
                                        className="cyber-glow-btn flex-1 px-4 py-2.5 text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5"
                                    >
                                        <span>Open Full Resource</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <a
                                        href={`/student/resources/${selectedResource.id}/download`}
                                        className="cyber-oauth-btn px-4 py-2.5 text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 shrink-0"
                                    >
                                        <Download className="w-3.5 h-3.5 text-[#2EC4D6]" />
                                        Download
                                    </a>
                                    <Link
                                        href={`/student/resources/${selectedResource.id}`}
                                        onClick={() => setSelectedResource(null)}
                                        className="cyber-glow-btn flex-1 px-4 py-2.5 text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5"
                                    >
                                        <span>Access Resource</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </>
                            )}
                        </div>
                    )
                }
            >
                {selectedResource && (
                    <div className="space-y-4">
                        {/* Full Preview Banner */}
                        <div className="relative aspect-video rounded-xl bg-[#061923] overflow-hidden flex items-center justify-center border border-[#A8E6E8]/20">
                            {renderMediaPreview(selectedResource, 'w-12 h-12')}

                            <span className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-md shadow-md border ${
                                TYPE_BADGE_CLASSES[selectedResource.resource_type] || TYPE_BADGE_CLASSES.other
                            }`}>
                                {selectedResource.resource_type}
                            </span>

                            {isAdmin && selectedResource.visibility && (
                                <span className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 text-[10px] font-bold rounded-md uppercase tracking-wider backdrop-blur-md border ${
                                    selectedResource.visibility === 'published'
                                        ? 'bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
                                        : 'bg-[#061923]/80 text-[#A8E6E8]/70 border-[#A8E6E8]/20'
                                }`}>
                                    {selectedResource.visibility}
                                </span>
                            )}
                        </div>

                        {/* Category & Title */}
                        <div>
                            {(selectedResource.category?.name || selectedResource.folder?.name) && (
                                <div className="text-[11px] font-semibold text-[#2EC4D6] uppercase tracking-wider mb-1">
                                    {selectedResource.category?.name}
                                    {selectedResource.folder ? ` › ${selectedResource.folder.name}` : ''}
                                </div>
                            )}
                            <h3 className="text-base sm:text-lg font-extrabold text-[#F4FBFC] leading-snug break-words">
                                {selectedResource.title}
                            </h3>
                        </div>

                        {/* Complete Description */}
                        <div className="p-3.5 rounded-xl bg-[#061923]/55 border border-[#A8E6E8]/15">
                            <p className="text-[10px] font-bold text-[#A8E6E8]/60 uppercase tracking-wider mb-1">
                                Description
                            </p>
                            <p className="text-xs text-[#A8E6E8]/90 leading-relaxed whitespace-pre-line break-words">
                                {selectedResource.description || 'No description provided.'}
                            </p>
                        </div>

                        {/* Full Metrics Grid */}
                        <div className="grid grid-cols-3 gap-2">
                            <div className="p-2.5 rounded-xl bg-[#0A3D4F]/45 border border-[#A8E6E8]/15 text-center">
                                <div className="flex items-center justify-center gap-1 text-[#2EC4D6] text-[10px] font-bold uppercase">
                                    <Eye className="w-3 h-3" />
                                    Views
                                </div>
                                <p className="text-sm font-black text-[#F4FBFC] mt-0.5">
                                    {selectedResource.views_count ?? 0}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-[#0A3D4F]/45 border border-[#A8E6E8]/15 text-center">
                                <div className="flex items-center justify-center gap-1 text-[#2EC4D6] text-[10px] font-bold uppercase">
                                    <Download className="w-3 h-3" />
                                    Downloads
                                </div>
                                <p className="text-sm font-black text-[#F4FBFC] mt-0.5">
                                    {selectedResource.downloads_count ?? 0}
                                </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-[#0A3D4F]/45 border border-[#A8E6E8]/15 text-center">
                                <div className="flex items-center justify-center gap-1 text-[#2EC4D6] text-[10px] font-bold uppercase">
                                    <HardDrive className="w-3 h-3" />
                                    Size
                                </div>
                                <p className="text-xs font-mono font-bold text-[#F4FBFC] mt-1">
                                    {selectedResource.formatted_file_size}
                                </p>
                            </div>
                        </div>

                        {selectedResource.created_at && (
                            <div className="flex items-center gap-1.5 text-[11px] text-[#A8E6E8]/60 pt-1">
                                <Calendar className="w-3.5 h-3.5 text-[#2EC4D6]/80" />
                                <span>
                                    Uploaded {new Date(selectedResource.created_at).toLocaleDateString([], {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </>
    );
}
