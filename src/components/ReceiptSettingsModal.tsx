"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  RotateCcw,
  Save,
  Settings,
  X,
} from "lucide-react";
import {
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
  getStoreSettings,
  resetStoreSettings,
  saveStoreSettings,
} from "@/lib/storeSettings";

interface ReceiptSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (settings: StoreSettings) => void;
}

export const ReceiptSettingsModal: React.FC<ReceiptSettingsModalProps> = ({
  isOpen,
  onClose,
  onSaved,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [form, setForm] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setForm(getStoreSettings());
      setSavedNotice(false);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleNativeClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleNativeClose);

    return () => {
      dialog.removeEventListener("close", handleNativeClose);
    };
  }, [onClose]);

  const updateField = <K extends keyof StoreSettings>(
    key: K,
    value: StoreSettings[K]
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      // Automatically keep rekeningText in sync when bankName or bankAccountNumber changes
      // if rekeningText previously matched the "BANK NUMBER" pattern
      if (key === "bankName" || key === "bankAccountNumber") {
        const prevCombined = `${prev.bankName} ${prev.bankAccountNumber}`.trim();
        if (
          !prev.rekeningText.trim() ||
          prev.rekeningText.trim() === prevCombined
        ) {
          next.rekeningText = `${next.bankName} ${next.bankAccountNumber}`.trim();
        }
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveStoreSettings({
      ...form,
      name: form.name.trim() || DEFAULT_STORE_SETTINGS.name,
      address: form.address.trim() || DEFAULT_STORE_SETTINGS.address,
      phone: form.phone.trim() || DEFAULT_STORE_SETTINGS.phone,
      bankName: form.bankName.trim() || DEFAULT_STORE_SETTINGS.bankName,
      bankAccountNumber:
        form.bankAccountNumber.trim() ||
        DEFAULT_STORE_SETTINGS.bankAccountNumber,
      bankAccountHolder:
        form.bankAccountHolder.trim() ||
        DEFAULT_STORE_SETTINGS.bankAccountHolder,
      rekeningText:
        form.rekeningText.trim() ||
        `${form.bankName.trim() || "BRI"} ${form.bankAccountNumber.trim()}`.trim(),
      dept: form.dept.trim() || DEFAULT_STORE_SETTINGS.dept,
      defaultCustomer:
        form.defaultCustomer.trim() || DEFAULT_STORE_SETTINGS.defaultCustomer,
      defaultAddress:
        form.defaultAddress.trim() || DEFAULT_STORE_SETTINGS.defaultAddress,
      footerNote: form.footerNote.trim(),
      copyLabel: form.copyLabel.trim(),
      thermalGreeting:
        form.thermalGreeting.trim() || DEFAULT_STORE_SETTINGS.thermalGreeting,
      thermalFooterNote: form.thermalFooterNote.trim(),
      instagram: form.instagram.trim(),
    });
    setForm(saved);
    setSavedNotice(true);
    onSaved?.(saved);
    setTimeout(() => {
      dialogRef.current?.close();
    }, 550);
  };

  const handleReset = () => {
    const reset = resetStoreSettings();
    setForm(reset);
    onSaved?.(reset);
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      aria-labelledby={titleId}
      className="no-print w-[95vw] sm:w-full max-w-3xl max-h-[92dvh] overflow-y-auto m-auto my-auto rounded-3xl bg-white p-0 text-slate-900 shadow-2xl border border-slate-200 backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#0F2942] text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-xs">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 id={titleId} className="text-base sm:text-lg font-extrabold">
              Pengaturan Data Nota &amp; Struk
            </h2>
            <p className="text-xs text-slate-300">
              Ubah nama toko, alamat, nomor WA, rekening, dan catatan nota langsung di sini
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Tutup pengaturan"
          className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6">
        {/* Live Preview Header Nota */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
              Pratinjau Header Faktur / Nota
            </span>
            <span className="text-[10px] font-semibold text-slate-400">
              Berlaku otomatis untuk Faktur A4, Dot Matrix &amp; Struk Thermal
            </span>
          </div>
          <div className="bg-white border border-slate-300 rounded-xl p-3.5 text-black space-y-1.5 shadow-2xs">
            <div className="flex items-start gap-3 pb-2 border-b-2 border-black">
              <img
                src="/logo-banong-bw.png"
                alt="Logo"
                className="w-12 h-12 object-contain shrink-0"
              />
              <div className="min-w-0 flex-1 leading-tight space-y-0.5">
                <div className="text-sm font-black uppercase">FAKTUR PENJUALAN</div>
                <div className="text-xs font-extrabold uppercase">
                  {form.name || "NAMA TOKO"}
                </div>
                <div className="text-[10px] uppercase text-slate-800">
                  {form.address || "Alamat toko"}
                </div>
                <div className="text-[10px] text-slate-800">
                  Telp/WA: {form.phone || "-"}
                </div>
              </div>
              <div className="hidden sm:block text-[10px] text-right shrink-0 space-y-0.5">
                <div>
                  <span className="font-bold">Pelanggan:</span> {form.defaultCustomer}
                </div>
                <div>
                  <span className="font-bold">Alamat:</span> {form.defaultAddress}
                </div>
                <div>
                  <span className="font-bold">Dept:</span> {form.dept}
                </div>
              </div>
            </div>
            <div className="text-[11px] font-black pt-0.5">
              Rekening Pembayaran : {form.rekeningText || "-"}
            </div>
          </div>
        </div>

        {/* Section 1: Identitas Toko */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm border-b border-slate-100 pb-2">
            <Building2 className="w-4 h-4 text-emerald-700" />
            <span>Identitas Toko &amp; Alamat</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Toko / Perusahaan *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Contoh: CV. BANONG FARMS AJIBARANG"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Alamat Lengkap Toko *
              </label>
              <textarea
                rows={2}
                required
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
                placeholder="Jl. Tambakan, Ajibarang Kulon..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nomor Telp / WhatsApp *
              </label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+62 857-2608-0086"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kode Departemen / Cabang
              </label>
              <input
                type="text"
                value={form.dept}
                onChange={(e) => updateField("dept", e.target.value)}
                placeholder="UTM"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-600 uppercase"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Rekening Pembayaran */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm border-b border-slate-100 pb-2">
            <CreditCard className="w-4 h-4 text-emerald-700" />
            <span>Rekening Pembayaran</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Bank Utama
              </label>
              <input
                type="text"
                value={form.bankName}
                onChange={(e) => updateField("bankName", e.target.value)}
                placeholder="BRI"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nomor Rekening
              </label>
              <input
                type="text"
                value={form.bankAccountNumber}
                onChange={(e) => updateField("bankAccountNumber", e.target.value)}
                placeholder="660101014146539"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Atas Nama (a.n.)
              </label>
              <input
                type="text"
                value={form.bankAccountHolder}
                onChange={(e) => updateField("bankAccountHolder", e.target.value)}
                placeholder="CV. Banong Farms Ajibarang"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Teks Rekening yang Tampil di Nota (Bisa Isi 1 atau Lebih Rekening)
              </label>
              <input
                type="text"
                value={form.rekeningText}
                onChange={(e) => updateField("rekeningText", e.target.value)}
                placeholder="Contoh: BRI 660101014146539"
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50/30 text-sm font-extrabold text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Default Pelanggan & Catatan Kaki Nota */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm border-b border-slate-100 pb-2">
            <FileText className="w-4 h-4 text-emerald-700" />
            <span>Default Pelanggan &amp; Catatan Bawah Nota</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Pelanggan Default
              </label>
              <input
                type="text"
                value={form.defaultCustomer}
                onChange={(e) => updateField("defaultCustomer", e.target.value)}
                placeholder="PELANGGAN UMUM"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Alamat Pelanggan Default
              </label>
              <input
                type="text"
                value={form.defaultAddress}
                onChange={(e) => updateField("defaultAddress", e.target.value)}
                placeholder="AJIBARANG"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Catatan Kaki Faktur (A4 &amp; Dot Matrix)
              </label>
              <input
                type="text"
                value={form.footerNote}
                onChange={(e) => updateField("footerNote", e.target.value)}
                placeholder="* Catatan: Barang yang sudah dibeli tidak dapat ditukar/dikembalikan..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Keterangan Lembar (Kanan Bawah Faktur)
              </label>
              <input
                type="text"
                value={form.copyLabel}
                onChange={(e) => updateField("copyLabel", e.target.value)}
                placeholder="Lembar 1: Kantor/Kasir | Lembar 2: Pelanggan"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ucapan Footer Struk Thermal (80mm / 58mm)
              </label>
              <input
                type="text"
                value={form.thermalGreeting}
                onChange={(e) => updateField("thermalGreeting", e.target.value)}
                placeholder="Terima Kasih Telah Berbelanja di CV Banong Farms!"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset ke Default</span>
          </button>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md shadow-emerald-700/20 active:scale-95 transition cursor-pointer"
            >
              {savedNotice ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Tersimpan!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan Pengaturan</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
};
