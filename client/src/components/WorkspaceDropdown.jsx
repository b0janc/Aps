import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Plus, Building2 } from "lucide-react"; // Saya tambah icon Building2 untuk placeholder gambar
import { useDispatch } from "react-redux"; 
import { setCurrentWorkspace } from "../features/workspaceSlice";
import { useNavigate } from "react-router-dom";
import { useClerk, useOrganizationList, useOrganization } from "@clerk/clerk-react"; 

function WorkspaceDropdown() {

    // --- LOGIC START (TIDAK DIUBAH) ---
    const { setActive, userMemberships, isLoaded: isOrganizationListLoaded } = useOrganizationList({ userMemberships: true });
    const { organization: activeOrganization, isLoaded: isOrganizationLoaded } = useOrganization();
    const { openCreateOrganization } = useClerk();

    const currentWorkspace = activeOrganization;
    const isLoaded = isOrganizationListLoaded && isOrganizationLoaded; 

    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const workspaceCount = userMemberships.data?.length || 0;

    const onSelectWorkspace = (organizationId) => {
        const selectedMembership = userMemberships.data.find(m => m.organization.id === organizationId);
        const selectedOrganization = selectedMembership?.organization;

        if (selectedOrganization) {
            setActive({ organization: organizationId });
            dispatch(setCurrentWorkspace({
                id: selectedOrganization.id,
                name: selectedOrganization.name,
                image_url: selectedOrganization.imageUrl,
            }));

            setIsOpen(false);
            navigate('/');
        }
    }

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (activeOrganization && isLoaded) {
            dispatch(setCurrentWorkspace({
                id: activeOrganization.id,
                name: activeOrganization.name,
                image_url: activeOrganization.imageUrl,
            }));
        }
    }, [activeOrganization, isLoaded, dispatch]);
    // --- LOGIC END ---


    // --- TAMPILAN BARU (VISUAL UPGRADE) ---
    return (
        <div className="relative w-full" ref={dropdownRef}>
            
            {/* TRIGGER BUTTON */}
            <button 
                onClick={() => setIsOpen(prev => !prev)} 
                disabled={!isLoaded}
                className={`
                    group w-full flex items-center justify-between p-2 rounded-xl transition-all duration-200
                    border border-transparent hover:border-gray-200 dark:hover:border-zinc-700
                    hover:bg-gray-50 dark:hover:bg-zinc-900
                    ${isOpen ? 'bg-gray-50 dark:bg-zinc-900 border-gray-200 dark:border-zinc-700' : ''}
                    ${!isLoaded ? 'opacity-70 cursor-wait' : ''}
                `}
            >
                <div className="flex items-center gap-3 min-w-0">
                    {/* Image / Placeholder */}
                    {isLoaded && currentWorkspace ? (
                        <div className="w-9 h-9 rounded-lg overflow-hidden border border-gray-200 dark:border-zinc-700 shadow-sm flex-shrink-0">
                             <img 
                                src={currentWorkspace.imageUrl} 
                                alt={currentWorkspace.name} 
                                className="w-full h-full object-cover" 
                            />
                        </div>
                    ) : (
                        // Loading Skeleton
                        <div className="w-9 h-9 rounded-lg bg-gray-200 dark:bg-zinc-800 animate-pulse flex-shrink-0" />
                    )}

                    {/* Text Info */}
                    <div className="min-w-0 flex-1 text-left">
                        {isLoaded ? (
                            <>
                                <p className="font-semibold text-gray-900 dark:text-white text-sm truncate leading-tight">
                                    {currentWorkspace?.name || "Pilih Workspace"}
                                </p>
                                <p className="text-[10px] text-gray-500 dark:text-zinc-400 truncate mt-0.5 font-medium">
                                    {workspaceCount} {workspaceCount !== 1 ? "Workspaces" : "Workspace"}
                                </p>
                            </>
                        ) : (
                            // Text Loading Skeleton
                            <div className="space-y-1.5">
                                <div className="h-3 w-24 bg-gray-200 dark:bg-zinc-800 rounded animate-pulse" />
                                <div className="h-2 w-16 bg-gray-200 dark:bg-zinc-800 rounded animate-pulse" />
                            </div>
                        )}
                    </div>
                </div>
                
                {/* Chevron */}
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* DROPDOWN CONTENT */}
            {isOpen && isLoaded && (
                <div className="absolute z-50 left-0 right-0 mt-2 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-xl shadow-gray-200/50 dark:shadow-black/50 overflow-hidden ring-1 ring-black/5 animate-in fade-in zoom-in-95 duration-100 origin-top">
                    
                    {/* Header Kecil */}
                    <div className="px-3 py-2 bg-gray-50/50 dark:bg-zinc-900/50 border-b border-gray-100 dark:border-zinc-800">
                        <p className="text-[10px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider">
                            Daftar Workspace
                        </p>
                    </div>

                    {/* Scrollable List */}
                    <div className="p-1.5 max-h-[280px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-zinc-800">
                        {userMemberships.data.map(({ organization }) => (
                            <div 
                                key={organization.id} 
                                onClick={() => onSelectWorkspace(organization.id)} 
                                className={`
                                    flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors mb-1
                                    ${currentWorkspace?.id === organization.id 
                                        ? 'bg-blue-50 dark:bg-blue-900/20' 
                                        : 'hover:bg-gray-50 dark:hover:bg-zinc-900'
                                    }
                                `}
                            >
                                {/* List Item Image */}
                                <div className="w-8 h-8 rounded-md overflow-hidden border border-gray-200 dark:border-zinc-700 flex-shrink-0">
                                    <img src={organization.imageUrl} alt={organization.name} className="w-full h-full object-cover" />
                                </div>
                                
                                {/* List Item Text */}
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-medium truncate ${currentWorkspace?.id === organization.id ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-zinc-300'}`}>
                                        {organization.name}
                                    </p>
                                    <p className="text-[10px] text-gray-500 dark:text-zinc-500 truncate flex items-center gap-1">
                                        <Building2 size={10} />
                                        {organization.membersCount || 0} anggota
                                    </p>
                                </div>

                                {/* Active Indicator */}
                                {currentWorkspace?.id === organization.id && (
                                    <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Footer Create Action */}
                    <div className="p-2 border-t border-gray-100 dark:border-zinc-800 bg-gray-50/30 dark:bg-zinc-900/30">
                        <button 
                            onClick={() => { openCreateOrganization(); setIsOpen(false); }} 
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-zinc-800 border border-transparent hover:border-gray-200 dark:hover:border-zinc-700 transition-all shadow-sm"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Buat Workspace Baru
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default WorkspaceDropdown;