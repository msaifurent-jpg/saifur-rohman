import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { GraphicSubCategory } from '../data/portfolioData';

interface SubCategoryManagerProps {
  subCategories: GraphicSubCategory[];
  counts: Record<string, number>;
  onAdd: (name: string) => void;
  onRename: (oldName: string, newName: string) => void;
  onDelete: (name: string) => void;
  onClose?: () => void;
  compact?: boolean;
}

export const SubCategoryManager: React.FC<SubCategoryManagerProps> = ({
  subCategories,
  counts,
  onAdd,
  onRename,
  onDelete,
  onClose,
  compact = false,
}) => {
  const [newName, setNewName] = useState('');
  const [editingName, setEditingName] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newName.trim();
    if (!cleaned) {
      setErrorMsg('Tuliskan nama sub kategori baru terlebih dahulu.');
      return;
    }
    const exists = subCategories.some(
      (s) => s.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) {
      setErrorMsg('Sub kategori dengan nama tersebut sudah ada.');
      return;
    }
    setErrorMsg('');
    onAdd(cleaned);
    setNewName('');
  };

  const startEdit = (name: string) => {
    setErrorMsg('');
    setPendingDelete(null);
    setEditingName(name);
    setDraftName(name);
  };

  const saveEdit = (oldName: string) => {
    const cleaned = draftName.trim();
    if (!cleaned) {
      setErrorMsg('Nama sub kategori tidak boleh kosong.');
      return;
    }
    const duplicate = subCategories.some(
      (s) => s !== oldName && s.toLowerCase() === cleaned.toLowerCase()
    );
    if (duplicate) {
      setErrorMsg('Nama sub kategori tersebut sudah digunakan.');
      return;
    }
    setErrorMsg('');
    if (cleaned !== oldName) {
      onRename(oldName, cleaned);
    }
    setEditingName(null);
  };

  const canDelete = subCategories.length > 1;

  return (
    <div
      className={`rounded-xl border border-slate-300/70 bg-white/85 backdrop-blur-sm dark:border-white/15 dark:bg-[#13202B]/88 ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Kelola Sub Kategori Desain Grafis
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Tambah, ubah nama, atau hapus kelompok sesuai kebutuhan portofolio Anda. Karya
            dalam sub kategori yang diubah namanya akan ikut berpindah otomatis.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengelola sub kategori"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-white/15 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Form tambah sub kategori */}
      <form
        onSubmit={handleAddSubmit}
        className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => {
            setNewName(e.target.value);
            if (errorMsg) setErrorMsg('');
          }}
          placeholder="Nama baru, mis. Desain Undangan atau Banner"
          className="min-h-[40px] flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400"
        />
        <button
          type="submit"
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tambah Sub Menu</span>
        </button>
      </form>

      {errorMsg && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
          {errorMsg}
        </p>
      )}

      {/* Daftar sub kategori */}
      <ul className="mt-4 divide-y divide-zinc-200/80 dark:divide-white/10">
        {subCategories.map((sub) => {
          const isEditing = editingName === sub;
          const isConfirmingDelete = pendingDelete === sub;
          const count = counts[sub] ?? 0;

          return (
            <li
              key={sub}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5"
            >
              {isEditing ? (
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        saveEdit(sub);
                      } else if (e.key === 'Escape') {
                        setEditingName(null);
                      }
                    }}
                    autoFocus
                    className="min-h-[36px] flex-1 rounded-lg border border-zinc-400 bg-white px-2.5 py-1.5 text-xs text-zinc-950 focus:border-zinc-900 focus:outline-none dark:border-zinc-500 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(sub)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Simpan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingName(null)}
                    className="inline-flex min-h-[36px] items-center rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                      {sub}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-400 tabular-nums dark:text-zinc-500">
                      {count} karya
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isConfirmingDelete ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(sub);
                            setPendingDelete(null);
                          }}
                          className="inline-flex min-h-[32px] items-center rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-red-700"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(null)}
                          className="inline-flex min-h-[32px] items-center rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(sub)}
                          aria-label={`Ubah nama ${sub}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => {
                              setErrorMsg('');
                              setPendingDelete(sub);
                            }}
                            aria-label={`Hapus sub kategori ${sub}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:border-red-300 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-red-800 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
