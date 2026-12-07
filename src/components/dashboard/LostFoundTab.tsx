'use client';

import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Phone,
  Search,
  Tag,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { LostFoundItem } from '@/types/campus';

interface LostFoundTabProps {
  items: LostFoundItem[];
  isSupabaseLive: boolean;
  onCreateItem: (
    payload: Omit<LostFoundItem, 'id' | 'status' | 'claimed_by' | 'claimed_contact' | 'claimed_at' | 'created_at'>,
    imageFile: File | null
  ) => Promise<void>;
  onClaimItem: (id: string, claimedBy: string, claimedContact: string) => Promise<void>;
}

export function LostFoundTab({
  items,
  isSupabaseLive,
  onCreateItem,
  onClaimItem,
}: LostFoundTabProps) {
  const [filterType, setFilterType] = useState<'all' | 'lost' | 'found' | 'claimed'>('all');
  const [query, setQuery] = useState('');

  // Post form state
  const [title, setTitle] = useState('');
  const [itemType, setItemType] = useState<'lost' | 'found'>('found');
  const [category, setCategory] = useState('Electronics');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Claim modal state
  const [claimingItem, setClaimingItem] = useState<LostFoundItem | null>(null);
  const [claimerName, setClaimerName] = useState('');
  const [claimerContact, setClaimerContact] = useState('');
  const [claiming, setClaiming] = useState(false);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filterType === 'lost' && item.item_type !== 'lost') return false;
      if (filterType === 'found' && item.item_type !== 'found') return false;
      if (filterType === 'claimed' && item.status !== 'claimed') return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, filterType, query]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPreviewUrl(typeof reader.result === 'string' ? reader.result : null);
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim() || !contactName.trim() || !contactInfo.trim()) return;
    setSubmitting(true);
    try {
      await onCreateItem(
        {
          title: title.trim(),
          item_type: itemType,
          category,
          location: location.trim(),
          description: description.trim() || 'Contact owner/finder for details.',
          image_url: previewUrl,
          contact_name: contactName.trim(),
          contact_info: contactInfo.trim(),
        },
        imageFile
      );
      setTitle('');
      setLocation('');
      setDescription('');
      setImageFile(null);
      setPreviewUrl(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimingItem || !claimerName.trim() || !claimerContact.trim()) return;
    setClaiming(true);
    try {
      await onClaimItem(claimingItem.id, claimerName.trim(), claimerContact.trim());
      setClaimingItem(null);
      setClaimerName('');
      setClaimerContact('');
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Post Lost/Found Item with Real Photo Upload */}
      <div className="glass-panel rounded-3xl p-6 lg:col-span-4">
        <div className="mb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-300">
            <Upload className="h-3 w-3" />
            {isSupabaseLive ? 'Supabase Storage Upload' : 'Photo Upload Ready'}
          </span>
          <h3 className="mt-2 text-lg font-bold text-white">Report Lost or Found Item</h3>
          <p className="text-xs text-slate-400">
            Uploads real photos &amp; syncs live so any student can claim on another device.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setItemType('found')}
              className={`rounded-xl py-2 font-bold transition ${
                itemType === 'found'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              I Found Something
            </button>
            <button
              type="button"
              onClick={() => setItemType('lost')}
              className={`rounded-xl py-2 font-bold transition ${
                itemType === 'lost'
                  ? 'bg-rose-500 text-white'
                  : 'border border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              I Lost Something
            </button>
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Item Name (e.g. Boat AirPods / Blue Bottle)"
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400"
          />

          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2.5 text-xs text-white outline-none"
            >
              <option>Electronics</option>
              <option>ID / Documents</option>
              <option>Keys / Wallet</option>
              <option>Books / Lab Coat</option>
              <option>Accessories</option>
            </select>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g. Library 2F)"
              className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2.5 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Identifying marks, color, or pickup instructions..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-xs text-white outline-none focus:border-amber-400"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Your Name & Year"
              className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
            />
            <input
              type="text"
              required
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="Phone / Hostel / Email"
              className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 p-4 text-center transition hover:border-amber-400/60">
            <ImagePlus className="mb-1.5 h-5 w-5 text-amber-300" />
            <span className="font-semibold text-slate-200">
              {imageFile ? imageFile.name : 'Upload Real Item Photo (PNG/JPG)'}
            </span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            {previewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Preview"
                className="mt-2 h-24 w-full rounded-xl object-cover"
              />
            )}
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Publish to Live Board
          </button>
        </form>
      </div>

      {/* Right: Live Lost & Found Feed */}
      <div className="space-y-4 lg:col-span-8">
        <div className="glass-panel flex flex-col gap-3 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All Items' },
                { id: 'found', label: 'Found' },
                { id: 'lost', label: 'Lost' },
                { id: 'claimed', label: 'Claimed' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  filterType === f.id
                    ? 'bg-indigo-500 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search item or location..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 py-2 pr-3 pl-9 text-xs text-white outline-none focus:border-indigo-400 sm:w-56"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="glass-panel flex flex-col justify-between overflow-hidden rounded-3xl p-5"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      item.item_type === 'found'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {item.item_type}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      item.status === 'claimed'
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {item.status === 'claimed' ? 'CLAIMED LIVE' : 'OPEN'}
                  </span>
                </div>

                {item.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="mb-3 h-40 w-full rounded-2xl border border-slate-800 object-cover"
                  />
                )}

                <h4 className="text-base font-bold text-white">{item.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.description}</p>

                <div className="mt-3 space-y-1.5 text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-amber-400" />
                    <span>{item.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-indigo-400" />
                    <span>{item.category}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-200">
                    <Phone className="h-3.5 w-3.5 text-emerald-400" />
                    <span>
                      {item.contact_name} • {item.contact_info}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-800 pt-3">
                {item.status === 'claimed' ? (
                  <div className="flex items-center gap-2 rounded-xl bg-cyan-500/10 p-2.5 text-xs text-cyan-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                    <span>
                      Claimed by <strong>{item.claimed_by}</strong> ({item.claimed_contact})
                    </span>
                  </div>
                ) : (
                  <button
                    onClick={() => setClaimingItem(item)}
                    className="w-full rounded-xl bg-indigo-500/20 py-2 text-xs font-bold text-indigo-200 ring-1 ring-indigo-500/40 transition hover:bg-indigo-500 hover:text-white"
                  >
                    Claim / Verify Ownership Live
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Claim Modal */}
      {claimingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6">
            <h3 className="text-lg font-bold text-white">Claim Item: {claimingItem.title}</h3>
            <p className="mt-1 text-xs text-slate-400">
              Your claim updates live across all connected student devices.
            </p>
            <form onSubmit={handleClaimSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={claimerName}
                onChange={(e) => setClaimerName(e.target.value)}
                placeholder="Your Full Name & Roll No"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
              />
              <input
                type="text"
                required
                value={claimerContact}
                onChange={(e) => setClaimerContact(e.target.value)}
                placeholder="Phone / Email for handover"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-400"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setClaimingItem(null)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={claiming}
                  className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950"
                >
                  {claiming ? 'Updating...' : 'Confirm Live Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
