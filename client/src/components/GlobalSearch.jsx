import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { PROJECT_STATUS, TASK_STATUS, fmtDate, isOverdue, projectUrl, taskUrl } from "../lib/taskMeta";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

// Searches the workspace already in Redux — no extra request, instant results.
export default function GlobalSearch({ autoFocus = false, onNavigate }) {
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const boxRef = useRef(null);
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);

    const projects = useSelector((s) => s.workspace?.currentWorkspace?.projects || []);

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return [];
        const projectHits = projects
            .filter((p) => p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q))
            .slice(0, 4)
            .map((p) => ({ kind: "project", id: p.id, title: p.name, url: projectUrl(p.id), meta: PROJECT_STATUS[p.status]?.label }));
        const taskHits = projects
            .flatMap((p) => (p.tasks || []).map((t) => ({ t, p })))
            .filter(({ t }) => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q))
            // open tasks first, then most recently changed
            .sort((a, b) => (a.t.status === "DONE") - (b.t.status === "DONE") || new Date(b.t.updatedAt) - new Date(a.t.updatedAt))
            .slice(0, 6)
            .map(({ t, p }) => ({
                kind: "task", id: t.id, title: t.title, url: taskUrl(t), done: t.status === "DONE",
                meta: `${p.name} · ${TASK_STATUS[t.status]?.label}${t.due_date ? ` · ${fmtDate(t.due_date, "d MMM")}` : ""}`,
                late: isOverdue(t),
            }));
        return [...projectHits, ...taskHits];
    }, [query, projects]);

    useEffect(() => setActive(0), [query]);

    // ⌘K / Ctrl+K focuses search from anywhere; "/" too when not typing.
    useEffect(() => {
        const onKey = (e) => {
            const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
            if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
                e.preventDefault();
                inputRef.current?.focus();
                setOpen(true);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    useEffect(() => {
        const onClick = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
        document.addEventListener("mousedown", onClick);
        return () => document.removeEventListener("mousedown", onClick);
    }, []);

    const go = (item) => {
        navigate(item.url);
        setQuery("");
        setOpen(false);
        inputRef.current?.blur();
        onNavigate?.();
    };

    const onKeyDown = (e) => {
        if (e.key === "Escape") { setOpen(false); inputRef.current?.blur(); return; }
        if (!results.length) return;
        if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % results.length); }
        if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i - 1 + results.length) % results.length); }
        if (e.key === "Enter") { e.preventDefault(); go(results[active]); }
    };

    return (
        <div ref={boxRef} className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400 pointer-events-none" strokeWidth={1.75} />
            <input
                ref={inputRef}
                autoFocus={autoFocus}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
                onFocus={() => setOpen(true)}
                onKeyDown={onKeyDown}
                type="search"
                role="combobox"
                aria-expanded={open && query.length > 0}
                aria-controls="global-search-results"
                placeholder="Cari tugas atau project"
                className="w-full h-9 pl-9 pr-14 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-zinc-900 dark:focus:border-zinc-400 outline-none focus-visible:outline-none rounded-md text-sm text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-500"
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 hidden lg:inline-block px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 border border-zinc-200 dark:border-zinc-700 rounded pointer-events-none">
                {isMac ? "⌘K" : "Ctrl K"}
            </kbd>

            {open && query.trim() && (
                <div id="global-search-results" role="listbox" className="absolute z-50 left-0 right-0 mt-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-lg overflow-hidden">
                    {results.length === 0 ? (
                        <p className="px-4 py-5 text-sm text-zinc-500">Tidak ada project atau tugas yang cocok dengan “{query.trim()}”.</p>
                    ) : (
                        <ul className="py-1 max-h-[60vh] overflow-y-auto">
                            {results.map((item, i) => {
                                const firstOfKind = i === 0 || results[i - 1].kind !== item.kind;
                                return (
                                    <li key={`${item.kind}-${item.id}`}>
                                        {firstOfKind && <p className="eyebrow px-4 pt-2.5 pb-1">{item.kind === "project" ? "Project" : "Tugas"}</p>}
                                        <button
                                            role="option"
                                            aria-selected={i === active}
                                            onMouseEnter={() => setActive(i)}
                                            onClick={() => go(item)}
                                            className={`w-full text-left px-4 py-2 ${i === active ? "bg-zinc-100 dark:bg-zinc-800" : ""}`}
                                        >
                                            <span className={`block text-sm truncate ${item.done ? "text-zinc-400 line-through" : "text-zinc-900 dark:text-zinc-100"}`}>{item.title}</span>
                                            <span className={`block text-xs truncate ${item.late ? "text-red-600 dark:text-red-400" : "text-zinc-500"}`}>{item.meta}</span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    <p className="px-4 py-2 border-t border-zinc-100 dark:border-zinc-800 text-[11px] text-zinc-400 font-mono">↑↓ pilih · Enter buka · Esc tutup</p>
                </div>
            )}
        </div>
    );
}
