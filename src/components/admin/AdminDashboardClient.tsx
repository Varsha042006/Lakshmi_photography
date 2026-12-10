"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Images,
  Briefcase,
  CalendarCheck,
  MessageSquareQuote,
  Settings as SettingsIcon,
  LogOut,
  ExternalLink,
  Upload,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  Check,
  X,
  Search,
  MessageCircle,
  Loader2,
  Menu,
  ArrowUp,
  ArrowDown,
  Plus,
  Star,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import {
  ENQUIRY_STATUSES,
  EVENT_TYPES,
  UPLOAD_CATEGORIES,
  type DashboardOverviewStats,
  type EnquiryItem,
  type EnquiryStatus,
  type GalleryItem,
  type ReviewItem,
  type ServiceItem,
  type SiteSettings,
} from "@/types";
import { buildAdminReplyWhatsAppUrl } from "@/lib/whatsapp";
import {
  SERVICE_COVER_IMAGES,
  getVideoPoster,
  isVideoUrl,
} from "@/lib/imagery";

type AdminTab =
  | "overview"
  | "gallery"
  | "services"
  | "enquiries"
  | "reviews"
  | "settings";

interface AdminDashboardClientProps {
  adminUser: {
    name: string;
    email: string;
  };
}

export function AdminDashboardClient({ adminUser }: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Data state
  const [stats, setStats] = useState<DashboardOverviewStats | null>(null);
  const [recentEnquiries, setRecentEnquiries] = useState<EnquiryItem[]>([]);
  const [photos, setPhotos] = useState<GalleryItem[]>([]);
  const [servicesList, setServicesList] = useState<ServiceItem[]>([]);
  const [enquiriesList, setEnquiriesList] = useState<EnquiryItem[]>([]);
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, galRes, srvRes, enqRes, revRes, setRes] = await Promise.all([
        fetch("/api/admin/overview"),
        fetch("/api/gallery?all=true"),
        fetch("/api/services?all=true"),
        fetch("/api/enquiries"),
        fetch("/api/reviews?all=true"),
        fetch("/api/settings"),
      ]);

      if (ovRes.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const [ovData, galData, srvData, enqData, revData, setData] =
        await Promise.all([
          ovRes.json(),
          galRes.json(),
          srvRes.json(),
          enqRes.json(),
          revRes.json(),
          setRes.json(),
        ]);

      setStats(ovData.stats || null);
      setRecentEnquiries(ovData.recentEnquiries || []);
      setPhotos(galData.photos || []);
      setServicesList(srvData.services || []);
      setEnquiriesList(enqData.enquiries || []);
      setReviewsList(revData.reviews || []);
      setSiteSettings(setData.settings || null);
    } catch {
      showToast("error", "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  };

  /* -------------------- GALLERY STATE & HANDLERS -------------------- */
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [uploadCategory, setUploadCategory] = useState<string>(
    UPLOAD_CATEGORIES[0]
  );
  const [uploadAspect, setUploadAspect] = useState<"landscape" | "portrait">(
    "portrait"
  );
  const [uploading, setUploading] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<GalleryItem | null>(null);

  const handleMultiFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setUploadFiles(Array.from(e.target.files));
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (uploadFiles.length === 0) {
      showToast("error", "Please select at least one photograph to upload.");
      return;
    }

    setUploading(true);
    try {
      let uploadedCount = 0;
      for (let i = 0; i < uploadFiles.length; i += 1) {
        const file = uploadFiles[i];
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "gallery");

        const upRes = await fetch("/api/upload", { method: "POST", body: fd });
        const upData = await upRes.json();
        if (!upRes.ok) {
          throw new Error(upData.error || `Failed uploading ${file.name}`);
        }

        const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
        const titleToUse =
          uploadFiles.length === 1 && uploadTitle.trim()
            ? uploadTitle.trim()
            : uploadTitle.trim()
            ? `${uploadTitle.trim()} (${i + 1})`
            : baseName || "Wedding Moment";

        const saveRes = await fetch("/api/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: titleToUse,
            description: uploadDescription,
            category: uploadCategory,
            imageUrl: upData.imageUrl,
            storagePath: upData.storagePath,
            aspectRatio: uploadAspect,
            isPublished: true,
          }),
        });
        if (!saveRes.ok) throw new Error("Failed saving gallery metadata");
        uploadedCount += 1;
      }

      showToast(
        "success",
        `Uploaded ${uploadedCount} photograph${uploadedCount > 1 ? "s" : ""} to the portfolio.`
      );
      setUploadFiles([]);
      setUploadTitle("");
      setUploadDescription("");
      await fetchAllData();
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const togglePhotoPublished = async (photo: GalleryItem) => {
    const res = await fetch(`/api/gallery/${photo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !photo.isPublished }),
    });
    if (res.ok) {
      showToast(
        "success",
        photo.isPublished ? "Photograph unpublished." : "Photograph published."
      );
      await fetchAllData();
    }
  };

  const saveEditedPhoto = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;
    const res = await fetch(`/api/gallery/${editingPhoto.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editingPhoto.title,
        description: editingPhoto.description,
        category: editingPhoto.category,
        aspectRatio: editingPhoto.aspectRatio,
        isPublished: editingPhoto.isPublished,
      }),
    });
    if (res.ok) {
      setEditingPhoto(null);
      showToast("success", "Photograph updated.");
      await fetchAllData();
    } else {
      showToast("error", "Failed to update photograph.");
    }
  };

  const [removingSamples, setRemovingSamples] = useState(false);

  const deletePhoto = async (id: number) => {
    if (!confirm("Delete this photograph permanently?")) return;
    const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("success", "Photograph deleted.");
      await fetchAllData();
    }
  };

  const removeSamplePhotos = async () => {
    const sampleCount = photos.filter((p) => p.isSample).length;
    if (sampleCount === 0) return;
    if (
      !confirm(
        `Remove all ${sampleCount} temporary sample photographs from the gallery? Your uploaded photographs will not be affected.`
      )
    ) {
      return;
    }
    setRemovingSamples(true);
    try {
      const res = await fetch("/api/gallery?samples=true", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Failed to remove sample photographs.");
        return;
      }
      showToast(
        "success",
        `Removed ${data.deletedCount ?? sampleCount} sample photographs.`
      );
      await fetchAllData();
    } catch {
      showToast("error", "Failed to remove sample photographs.");
    } finally {
      setRemovingSamples(false);
    }
  };

  /* -------------------- SERVICES STATE & HANDLERS -------------------- */
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [newServiceOpen, setNewServiceOpen] = useState(false);
  const [serviceDraft, setServiceDraft] = useState({
    title: "",
    description: "",
    imageUrl: "",
    featuresText: "",
  });
  const [serviceUploading, setServiceUploading] = useState(false);

  const handleServiceImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    target: "new" | "edit"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setServiceUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "services");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      if (target === "new") {
        setServiceDraft((prev) => ({ ...prev, imageUrl: data.imageUrl }));
      } else if (editingService) {
        setEditingService({ ...editingService, imageUrl: data.imageUrl });
      }
      showToast("success", "Service image uploaded.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setServiceUploading(false);
    }
  };

  const handleCreateService = async (e: FormEvent) => {
    e.preventDefault();
    const features = serviceDraft.featuresText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: serviceDraft.title,
        description: serviceDraft.description,
        imageUrl: serviceDraft.imageUrl || SERVICE_COVER_IMAGES["all-types-of-functions"],
        features,
      }),
    });

    if (res.ok) {
      setNewServiceOpen(false);
      setServiceDraft({ title: "", description: "", imageUrl: "", featuresText: "" });
      showToast("success", "Service added.");
      await fetchAllData();
    } else {
      const data = await res.json();
      showToast("error", data.error || "Failed to add service.");
    }
  };

  const handleSaveEditedService = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    const res = await fetch(`/api/services/${editingService.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editingService.title,
        description: editingService.description,
        imageUrl: editingService.imageUrl,
        features: editingService.features,
        isActive: editingService.isActive,
      }),
    });
    if (res.ok) {
      setEditingService(null);
      showToast("success", "Service updated.");
      await fetchAllData();
    } else {
      showToast("error", "Failed to update service.");
    }
  };

  const toggleServiceActive = async (svc: ServiceItem) => {
    const res = await fetch(`/api/services/${svc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !svc.isActive }),
    });
    if (res.ok) {
      showToast("success", svc.isActive ? "Service deactivated." : "Service activated.");
      await fetchAllData();
    }
  };

  const moveServiceOrder = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= servicesList.length) return;
    const current = servicesList[index];
    const swap = servicesList[targetIndex];
    await Promise.all([
      fetch(`/api/services/${current.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: swap.displayOrder }),
      }),
      fetch(`/api/services/${swap.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: current.displayOrder }),
      }),
    ]);
    await fetchAllData();
  };

  const deleteService = async (id: number) => {
    if (!confirm("Delete this service?")) return;
    const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("success", "Service deleted.");
      await fetchAllData();
    }
  };

  /* -------------------- ENQUIRIES STATE & HANDLERS -------------------- */
  const [enquirySearch, setEnquirySearch] = useState("");
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState("All");
  const [enquiryEventFilter, setEnquiryEventFilter] = useState("All");
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryItem | null>(
    null
  );

  const filteredEnquiries = enquiriesList.filter((item) => {
    if (enquiryStatusFilter !== "All" && item.status !== enquiryStatusFilter) {
      return false;
    }
    if (enquiryEventFilter !== "All" && item.eventType !== enquiryEventFilter) {
      return false;
    }
    if (enquirySearch.trim()) {
      const q = enquirySearch.toLowerCase();
      return (
        item.customerName.toLowerCase().includes(q) ||
        item.phone.includes(q) ||
        item.enquiryId.toLowerCase().includes(q) ||
        item.eventLocation.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const updateEnquiryRecord = async (
    id: number,
    updates: { status?: EnquiryStatus; adminNotes?: string }
  ) => {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const data = await res.json();
      setSelectedEnquiry(data.enquiry);
      showToast("success", "Enquiry updated.");
      await fetchAllData();
    } else {
      showToast("error", "Failed to update enquiry.");
    }
  };

  /* -------------------- REVIEWS HANDLERS -------------------- */
  const [reviewFilter, setReviewFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");

  const filteredReviews = reviewsList.filter((r) =>
    reviewFilter === "all" ? true : r.approvalStatus === reviewFilter
  );

  const moderateReview = async (
    id: number,
    approvalStatus: "approved" | "rejected"
  ) => {
    const res = await fetch(`/api/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalStatus }),
    });
    if (res.ok) {
      showToast("success", `Review ${approvalStatus}.`);
      await fetchAllData();
    }
  };

  const deleteReview = async (id: number) => {
    if (!confirm("Delete this review permanently?")) return;
    const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("success", "Review deleted.");
      await fetchAllData();
    }
  };

  /* -------------------- SETTINGS HANDLERS -------------------- */
  const [savingSettings, setSavingSettings] = useState(false);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!siteSettings) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(siteSettings),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Failed saving settings.");
        return;
      }
      setSiteSettings(data.settings);
      showToast("success", "Website settings saved.");
    } finally {
      setSavingSettings(false);
    }
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "gallery", label: "Gallery", icon: Images },
    { id: "services", label: "Services", icon: Briefcase },
    { id: "enquiries", label: "Enquiries", icon: CalendarCheck },
    { id: "reviews", label: "Reviews", icon: MessageSquareQuote },
    { id: "settings", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F2] text-[#29251F] flex flex-col lg:flex-row">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 text-xs tracking-wide shadow-lg border ${
            toast.type === "success"
              ? "bg-[#29251F] text-[#FAF8F2] border-[#B99A60]"
              : "bg-red-900 text-white border-red-400"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Mobile Topbar */}
      <header className="lg:hidden bg-white border-b border-[#EAE3D6] px-4 py-3.5 flex items-center justify-between sticky top-0 z-30">
        <Logo variant="compact" href="/admin/dashboard" />
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="p-2 border border-[#EAE3D6]"
          aria-label="Toggle admin menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? "fixed inset-0 z-40 flex" : "hidden"
        } lg:flex lg:w-68 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen flex-col justify-between bg-white border-r border-[#EAE3D6] p-6`}
      >
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <Logo variant="dark" href="/admin/dashboard" />
            {mobileMenuOpen && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden p-1.5"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-[0.16em] uppercase transition-colors ${
                    active
                      ? "bg-[#29251F] text-[#FAF8F2]"
                      : "text-[#29251F]/75 hover:bg-[#FAF8F2] hover:text-[#29251F]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      active ? "text-[#B99A60]" : "text-[#817363]"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-4 pt-6 border-t border-[#EAE3D6]">
          <div className="text-xs">
            <p className="font-medium text-[#29251F] truncate">{adminUser.name}</p>
            <p className="text-[#817363] truncate">{adminUser.email}</p>
          </div>
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-[#B99A60] hover:text-[#29251F]"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View Live Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-[#817363] hover:text-red-700"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 min-w-0">
        {loading && !stats ? (
          <div className="py-24 flex items-center justify-center gap-3 text-[#817363]">
            <Loader2 className="w-5 h-5 animate-spin text-[#B99A60]" />
            <span className="text-xs tracking-[0.2em] uppercase">
              Loading Studio Workspace
            </span>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-8">
            {/* OVERVIEW TAB */}
            {activeTab === "overview" && stats && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60]">
                      Studio Dashboard
                    </p>
                    <h1 className="font-playfair text-3xl font-normal">
                      Welcome, {adminUser.name}
                    </h1>
                  </div>
                  <div
                    className={`px-4 py-2 text-xs border ${
                      stats.firebaseConfigured
                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                        : "bg-white border-[#B99A60]/40 text-[#817363]"
                    }`}
                  >
                    {stats.firebaseConfigured
                      ? "Firebase Cloud Sync Active"
                      : "Local PostgreSQL Active (Add Firebase keys in .env for Cloud Sync)"}
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {[
                    { label: "Total Photographs", value: stats.totalPhotographs },
                    { label: "Total Enquiries", value: stats.totalEnquiries },
                    { label: "New Enquiries", value: stats.newEnquiries },
                    { label: "Confirmed Bookings", value: stats.confirmedBookings },
                    { label: "Pending Reviews", value: stats.pendingReviews },
                    { label: "Approved Reviews", value: stats.approvedReviews },
                  ].map((card) => (
                    <div
                      key={card.label}
                      className="bg-white border border-[#EAE3D6] p-6"
                    >
                      <p className="text-[10px] tracking-[0.22em] uppercase text-[#817363]">
                        {card.label}
                      </p>
                      <p className="font-playfair text-3xl sm:text-4xl text-[#29251F] mt-2">
                        {card.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-[#EAE3D6] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-playfair text-xl">Recent Enquiries</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("enquiries")}
                      className="text-xs tracking-[0.18em] uppercase text-[#B99A60] hover:text-[#29251F]"
                    >
                      View All &rarr;
                    </button>
                  </div>
                  {recentEnquiries.length === 0 ? (
                    <p className="text-sm text-[#817363] py-6">
                      No booking enquiries received yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#EAE3D6] text-[10px] tracking-[0.2em] uppercase text-[#817363]">
                            <th className="py-3 pr-4">Ref</th>
                            <th className="py-3 pr-4">Customer</th>
                            <th className="py-3 pr-4">Event</th>
                            <th className="py-3 pr-4">Date</th>
                            <th className="py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#FAF8F2]">
                          {recentEnquiries.map((enq) => (
                            <tr key={enq.id}>
                              <td className="py-3 pr-4 font-mono text-xs text-[#817363]">
                                {enq.enquiryId}
                              </td>
                              <td className="py-3 pr-4 font-medium">
                                {enq.customerName}
                              </td>
                              <td className="py-3 pr-4 text-[#817363]">
                                {enq.eventType}
                              </td>
                              <td className="py-3 pr-4 text-[#817363]">
                                {enq.eventDate}
                              </td>
                              <td className="py-3">
                                <span className="px-2.5 py-1 text-[10px] tracking-wider uppercase bg-[#FAF8F2] border border-[#B99A60]/40">
                                  {enq.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* GALLERY TAB */}
            {activeTab === "gallery" && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60]">
                      Portfolio Management
                    </p>
                    <h1 className="font-playfair text-3xl font-normal">
                      Gallery Photographs
                    </h1>
                  </div>

                  {photos.some((p) => p.isSample) && (
                    <button
                      type="button"
                      onClick={removeSamplePhotos}
                      disabled={removingSamples}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#B99A60] bg-white text-[#29251F] text-[11px] tracking-[0.18em] uppercase hover:bg-red-50 hover:border-red-700 hover:text-red-700 transition-colors disabled:opacity-50"
                    >
                      {removingSamples ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      Remove samples ({photos.filter((p) => p.isSample).length})
                    </button>
                  )}
                </div>

                {/* Upload Box */}
                <form
                  onSubmit={handleUploadSubmit}
                  className="bg-white border border-[#B99A60]/35 p-6 space-y-5"
                >
                  <h2 className="font-playfair text-xl flex items-center gap-2">
                    <Upload className="w-5 h-5 text-[#B99A60]" />
                    Upload New Photographs
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Category
                      </label>
                      <select
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value)}
                        className="w-full px-3 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      >
                        {UPLOAD_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Orientation
                      </label>
                      <select
                        value={uploadAspect}
                        onChange={(e) =>
                          setUploadAspect(
                            e.target.value as "landscape" | "portrait"
                          )
                        }
                        className="w-full px-3 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      >
                        <option value="portrait">Portrait (4:5)</option>
                        <option value="landscape">Landscape (4:3)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Title (Optional for multi-upload)
                      </label>
                      <input
                        type="text"
                        value={uploadTitle}
                        onChange={(e) => setUploadTitle(e.target.value)}
                        placeholder="e.g., Bride & Groom Mandap"
                        className="w-full px-3 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                      Description (Optional)
                    </label>
                    <input
                      type="text"
                      value={uploadDescription}
                      onChange={(e) => setUploadDescription(e.target.value)}
                      placeholder="Short story or caption for this photograph"
                      className="w-full px-3 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handleMultiFileSelect}
                      className="text-xs text-[#817363] file:mr-4 file:py-2 file:px-4 file:border file:border-[#B99A60] file:bg-[#FAF8F2] file:text-xs file:uppercase file:tracking-wider file:text-[#29251F]"
                    />

                    <button
                      type="submit"
                      disabled={uploading || uploadFiles.length === 0}
                      className="px-6 py-3 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.2em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
                    >
                      {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                      {uploading
                        ? "Uploading..."
                        : `Upload ${uploadFiles.length || ""} Photo${
                            uploadFiles.length === 1 ? "" : "s"
                          }`}
                    </button>
                  </div>
                </form>

                {/* Gallery Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="bg-white border border-[#EAE3D6] overflow-hidden flex flex-col"
                    >
                      <div className="aspect-[4/3] bg-[#EAE3D6] relative overflow-hidden">
                        {isVideoUrl(photo.imageUrl) ? (
                          <video
                            src={photo.imageUrl}
                            poster={getVideoPoster(photo.imageUrl)}
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={photo.imageUrl}
                            alt={photo.title}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute top-2 left-2 flex gap-1.5">
                          <span className="px-2 py-0.5 bg-[#29251F]/85 text-[#FAF8F2] text-[10px] tracking-wider uppercase">
                            {photo.category}
                          </span>
                          {photo.isSample && (
                            <span className="px-2 py-0.5 bg-[#B99A60] text-[#29251F] text-[10px] tracking-wider uppercase">
                              Sample
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <h3 className="font-playfair text-lg">{photo.title}</h3>
                          {photo.description && (
                            <p className="text-xs text-[#817363] mt-1 line-clamp-2">
                              {photo.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-[#FAF8F2]">
                          <button
                            type="button"
                            onClick={() => togglePhotoPublished(photo)}
                            className={`inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider ${
                              photo.isPublished
                                ? "text-emerald-700"
                                : "text-[#817363]"
                            }`}
                          >
                            {photo.isPublished ? (
                              <>
                                <Eye className="w-3.5 h-3.5" /> Published
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5" /> Hidden
                              </>
                            )}
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingPhoto(photo)}
                              aria-label="Edit photo"
                              className="p-1.5 border border-[#EAE3D6] hover:border-[#B99A60]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deletePhoto(photo.id)}
                              aria-label="Delete photo"
                              className="p-1.5 border border-[#EAE3D6] text-red-700 hover:border-red-700"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Edit Photo Modal */}
                {editingPhoto && (
                  <div className="fixed inset-0 z-50 bg-[#29251F]/70 flex items-center justify-center p-4">
                    <form
                      onSubmit={saveEditedPhoto}
                      className="bg-white max-w-md w-full p-6 space-y-4 border border-[#B99A60]"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-playfair text-xl">Edit Photograph</h3>
                        <button
                          type="button"
                          onClick={() => setEditingPhoto(null)}
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Title
                        </label>
                        <input
                          type="text"
                          required
                          value={editingPhoto.title}
                          onChange={(e) =>
                            setEditingPhoto({
                              ...editingPhoto,
                              title: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Category
                        </label>
                        <select
                          value={editingPhoto.category}
                          onChange={(e) =>
                            setEditingPhoto({
                              ...editingPhoto,
                              category: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                        >
                          {UPLOAD_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Description
                        </label>
                        <textarea
                          rows={3}
                          value={editingPhoto.description}
                          onChange={(e) =>
                            setEditingPhoto({
                              ...editingPhoto,
                              description: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                        />
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingPhoto(null)}
                          className="px-4 py-2 border border-[#EAE3D6] text-xs uppercase"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 bg-[#29251F] text-[#FAF8F2] text-xs uppercase tracking-wider"
                        >
                          Save Changes
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </>
            )}

            {/* SERVICES TAB */}
            {activeTab === "services" && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60]">
                      Offerings
                    </p>
                    <h1 className="font-playfair text-3xl font-normal">
                      Services Management
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNewServiceOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#29251F] text-[#FAF8F2] text-xs tracking-[0.18em] uppercase self-start"
                  >
                    <Plus className="w-4 h-4" /> Add Service
                  </button>
                </div>

                <div className="space-y-4">
                  {servicesList.map((svc, idx) => (
                    <div
                      key={svc.id}
                      className="bg-white border border-[#EAE3D6] p-5 flex flex-col md:flex-row gap-5 items-start md:items-center"
                    >
                      {isVideoUrl(svc.imageUrl) ? (
                        <video
                          src={svc.imageUrl}
                          poster={getVideoPoster(svc.imageUrl)}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="w-full md:w-28 h-28 object-cover bg-[#EAE3D6] shrink-0"
                        />
                      ) : (
                        <img
                          src={svc.imageUrl}
                          alt={svc.title}
                          className="w-full md:w-28 h-28 object-cover bg-[#EAE3D6] shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-playfair text-xl">{svc.title}</h3>
                          {!svc.isActive && (
                            <span className="px-2 py-0.5 bg-[#EAE3D6] text-[10px] uppercase">
                              Inactive
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#817363] line-clamp-2">
                          {svc.description}
                        </p>
                        <p className="text-xs text-[#B99A60]">
                          {svc.features.length} included features
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveServiceOrder(idx, -1)}
                          disabled={idx === 0}
                          className="p-2 border border-[#EAE3D6] disabled:opacity-30"
                          aria-label="Move up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveServiceOrder(idx, 1)}
                          disabled={idx === servicesList.length - 1}
                          className="p-2 border border-[#EAE3D6] disabled:opacity-30"
                          aria-label="Move down"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleServiceActive(svc)}
                          className="px-3 py-2 border border-[#EAE3D6] text-xs uppercase"
                        >
                          {svc.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingService(svc)}
                          className="p-2 border border-[#EAE3D6] hover:border-[#B99A60]"
                          aria-label="Edit service"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteService(svc.id)}
                          className="p-2 border border-[#EAE3D6] text-red-700 hover:border-red-700"
                          aria-label="Delete service"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Service Modal */}
                {newServiceOpen && (
                  <div className="fixed inset-0 z-50 bg-[#29251F]/70 flex items-center justify-center p-4">
                    <form
                      onSubmit={handleCreateService}
                      className="bg-white max-w-lg w-full p-6 space-y-4 border border-[#B99A60] max-h-[90vh] overflow-y-auto"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-playfair text-xl">Add Photography Service</h3>
                        <button
                          type="button"
                          onClick={() => setNewServiceOpen(false)}
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Service Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={serviceDraft.title}
                          onChange={(e) =>
                            setServiceDraft({
                              ...serviceDraft,
                              title: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Description *
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={serviceDraft.description}
                          onChange={(e) =>
                            setServiceDraft({
                              ...serviceDraft,
                              description: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Upload Cover Image
                        </label>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleServiceImageUpload(e, "new")}
                          className="text-xs"
                        />
                        {serviceUploading && (
                          <p className="text-xs text-[#B99A60] mt-1">Uploading...</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Features (One per line)
                        </label>
                        <textarea
                          rows={4}
                          value={serviceDraft.featuresText}
                          onChange={(e) =>
                            setServiceDraft({
                              ...serviceDraft,
                              featuresText: e.target.value,
                            })
                          }
                          placeholder={"Candid photography\nFamily portraits\nEvent highlights"}
                          className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                        />
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setNewServiceOpen(false)}
                          className="px-4 py-2 border border-[#EAE3D6] text-xs uppercase"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 bg-[#29251F] text-[#FAF8F2] text-xs uppercase"
                        >
                          Create Service
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Edit Service Modal */}
                {editingService && (
                  <div className="fixed inset-0 z-50 bg-[#29251F]/70 flex items-center justify-center p-4">
                    <form
                      onSubmit={handleSaveEditedService}
                      className="bg-white max-w-lg w-full p-6 space-y-4 border border-[#B99A60] max-h-[90vh] overflow-y-auto"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-playfair text-xl">Edit Service</h3>
                        <button
                          type="button"
                          onClick={() => setEditingService(null)}
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Service Title
                        </label>
                        <input
                          type="text"
                          required
                          value={editingService.title}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              title: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Description
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={editingService.description}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              description: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Change Service Photograph
                        </label>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleServiceImageUpload(e, "edit")}
                          className="text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Features (One per line)
                        </label>
                        <textarea
                          rows={5}
                          value={editingService.features.join("\n")}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              features: e.target.value.split("\n"),
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                        />
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingService(null)}
                          className="px-4 py-2 border border-[#EAE3D6] text-xs uppercase"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 bg-[#29251F] text-[#FAF8F2] text-xs uppercase"
                        >
                          Save Service
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </>
            )}

            {/* ENQUIRIES TAB */}
            {activeTab === "enquiries" && (
              <>
                <div>
                  <p className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60]">
                    Booking Leads
                  </p>
                  <h1 className="font-playfair text-3xl font-normal">
                    Enquiries Management
                  </h1>
                </div>

                <div className="bg-white border border-[#EAE3D6] p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#817363] absolute left-3 top-3" />
                    <input
                      type="text"
                      value={enquirySearch}
                      onChange={(e) => setEnquirySearch(e.target.value)}
                      placeholder="Search customer, phone, ref..."
                      className="w-full pl-9 pr-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                    />
                  </div>
                  <select
                    value={enquiryEventFilter}
                    onChange={(e) => setEnquiryEventFilter(e.target.value)}
                    className="px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                  >
                    <option value="All">All Event Types</option>
                    {EVENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    value={enquiryStatusFilter}
                    onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                    className="px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                  >
                    <option value="All">All Statuses</option>
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-white border border-[#EAE3D6] overflow-x-auto">
                  {filteredEnquiries.length === 0 ? (
                    <p className="p-8 text-sm text-[#817363] text-center">
                      No matching booking enquiries found.
                    </p>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#EAE3D6] text-[10px] tracking-[0.2em] uppercase text-[#817363]">
                          <th className="p-4">Ref ID</th>
                          <th className="p-4">Customer</th>
                          <th className="p-4">Event &amp; Date</th>
                          <th className="p-4">Location</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#FAF8F2]">
                        {filteredEnquiries.map((enq) => (
                          <tr key={enq.id} className="hover:bg-[#FAF8F2]/60">
                            <td className="p-4 font-mono text-xs text-[#817363]">
                              {enq.enquiryId}
                            </td>
                            <td className="p-4">
                              <p className="font-medium">{enq.customerName}</p>
                              <p className="text-xs text-[#817363]">{enq.phone}</p>
                            </td>
                            <td className="p-4">
                              <p>{enq.eventType}</p>
                              <p className="text-xs text-[#817363]">
                                {enq.eventDate}
                              </p>
                            </td>
                            <td className="p-4 text-[#817363]">
                              {enq.eventLocation}
                            </td>
                            <td className="p-4">
                              <select
                                value={enq.status}
                                onChange={(e) =>
                                  updateEnquiryRecord(enq.id, {
                                    status: e.target.value as EnquiryStatus,
                                  })
                                }
                                className="px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#B99A60]/40"
                              >
                                {ENQUIRY_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="p-4 text-right space-x-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedEnquiry(enq)}
                                className="px-3 py-1.5 border border-[#EAE3D6] text-xs uppercase hover:border-[#B99A60]"
                              >
                                Details
                              </button>
                              <a
                                href={buildAdminReplyWhatsAppUrl({
                                  customerPhone: enq.phone,
                                  customerName: enq.customerName,
                                  eventType: enq.eventType,
                                  eventDate: enq.eventDate,
                                  enquiryId: enq.enquiryId,
                                })}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#29251F] text-[#FAF8F2] text-xs uppercase hover:bg-[#B99A60] hover:text-[#29251F]"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                WhatsApp
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Enquiry Details Modal */}
                {selectedEnquiry && (
                  <div className="fixed inset-0 z-50 bg-[#29251F]/70 flex items-center justify-center p-4">
                    <div className="bg-white max-w-lg w-full p-6 space-y-4 border border-[#B99A60] max-h-[90vh] overflow-y-auto">
                      <div className="flex items-center justify-between border-b border-[#EAE3D6] pb-3">
                        <div>
                          <p className="text-[10px] tracking-[0.2em] uppercase text-[#B99A60]">
                            {selectedEnquiry.enquiryId}
                          </p>
                          <h3 className="font-playfair text-2xl">
                            {selectedEnquiry.customerName}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedEnquiry(null)}
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-xs text-[#817363] block">Phone</span>
                          <span>+91 {selectedEnquiry.phone}</span>
                        </div>
                        <div>
                          <span className="text-xs text-[#817363] block">Email</span>
                          <span>{selectedEnquiry.email || "Not provided"}</span>
                        </div>
                        <div>
                          <span className="text-xs text-[#817363] block">Event</span>
                          <span>{selectedEnquiry.eventType}</span>
                        </div>
                        <div>
                          <span className="text-xs text-[#817363] block">Date</span>
                          <span>{selectedEnquiry.eventDate}</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-xs text-[#817363] block">
                            Location
                          </span>
                          <span>{selectedEnquiry.eventLocation}</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-xs text-[#817363] block">
                            Requirements
                          </span>
                          <p className="text-[#29251F] mt-1 bg-[#FAF8F2] p-3 border border-[#EAE3D6]">
                            {selectedEnquiry.message || "None specified"}
                          </p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1">
                          Private Internal Admin Notes
                        </label>
                        <textarea
                          rows={3}
                          value={selectedEnquiry.adminNotes}
                          onChange={(e) =>
                            setSelectedEnquiry({
                              ...selectedEnquiry,
                              adminNotes: e.target.value,
                            })
                          }
                          placeholder="Add internal quote details, follow-up reminders..."
                          className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                        />
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <a
                          href={buildAdminReplyWhatsAppUrl({
                            customerPhone: selectedEnquiry.phone,
                            customerName: selectedEnquiry.customerName,
                            eventType: selectedEnquiry.eventType,
                            eventDate: selectedEnquiry.eventDate,
                            enquiryId: selectedEnquiry.enquiryId,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#B99A60] hover:text-[#29251F]"
                        >
                          <MessageCircle className="w-4 h-4" /> Reply via WhatsApp
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            updateEnquiryRecord(selectedEnquiry.id, {
                              adminNotes: selectedEnquiry.adminNotes,
                              status: selectedEnquiry.status,
                            })
                          }
                          className="px-5 py-2.5 bg-[#29251F] text-[#FAF8F2] text-xs uppercase tracking-wider"
                        >
                          Save Notes
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* REVIEWS TAB */}
            {activeTab === "reviews" && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60]">
                      Moderation
                    </p>
                    <h1 className="font-playfair text-3xl font-normal">
                      Customer Reviews
                    </h1>
                  </div>
                  <div className="flex gap-2">
                    {(["all", "pending", "approved", "rejected"] as const).map(
                      (tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setReviewFilter(tab)}
                          className={`px-3 py-1.5 text-xs uppercase tracking-wider border ${
                            reviewFilter === tab
                              ? "bg-[#29251F] text-[#FAF8F2] border-[#29251F]"
                              : "bg-white border-[#EAE3D6]"
                          }`}
                        >
                          {tab}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {filteredReviews.length === 0 ? (
                  <div className="bg-white border border-[#EAE3D6] p-10 text-center text-sm text-[#817363]">
                    No reviews in this category yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-white border border-[#EAE3D6] p-6 flex flex-col md:flex-row justify-between gap-5"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <span className="font-playfair text-lg">
                              {rev.customerName}
                            </span>
                            <span className="text-[10px] tracking-[0.18em] uppercase text-[#B99A60]">
                              {rev.eventType}
                            </span>
                            <span
                              className={`px-2 py-0.5 text-[10px] uppercase ${
                                rev.approvalStatus === "approved"
                                  ? "bg-emerald-50 text-emerald-800"
                                  : rev.approvalStatus === "rejected"
                                  ? "bg-red-50 text-red-800"
                                  : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {rev.approvalStatus}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating
                                    ? "fill-[#B99A60] text-[#B99A60]"
                                    : "text-[#EAE3D6]"
                                }`}
                              />
                            ))}
                          </div>
                          <p className="text-sm text-[#29251F]/85">
                            &ldquo;{rev.reviewText}&rdquo;
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                          {rev.approvalStatus !== "approved" && (
                            <button
                              type="button"
                              onClick={() => moderateReview(rev.id, "approved")}
                              className="inline-flex items-center gap-1 px-3 py-2 bg-[#29251F] text-[#FAF8F2] text-xs uppercase"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                          )}
                          {rev.approvalStatus !== "rejected" && (
                            <button
                              type="button"
                              onClick={() => moderateReview(rev.id, "rejected")}
                              className="inline-flex items-center gap-1 px-3 py-2 border border-[#EAE3D6] text-xs uppercase"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteReview(rev.id)}
                            className="p-2 border border-[#EAE3D6] text-red-700"
                            aria-label="Delete review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* SETTINGS TAB */}
            {activeTab === "settings" && siteSettings && (
              <>
                <div>
                  <p className="text-[11px] tracking-[0.26em] uppercase text-[#B99A60]">
                    Studio Configuration
                  </p>
                  <h1 className="font-playfair text-3xl font-normal">
                    Website Settings
                  </h1>
                </div>

                <form
                  onSubmit={handleSaveSettings}
                  className="bg-white border border-[#EAE3D6] p-6 sm:p-8 space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Business Name
                      </label>
                      <input
                        type="text"
                        value={siteSettings.businessName}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            businessName: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Brand Tagline
                      </label>
                      <input
                        type="text"
                        value={siteSettings.tagline}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            tagline: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        value={siteSettings.phone}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            phone: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        WhatsApp Number (With Country Code)
                      </label>
                      <input
                        type="text"
                        value={siteSettings.whatsapp}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            whatsapp: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Studio Email
                      </label>
                      <input
                        type="email"
                        value={siteSettings.email}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            email: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Location
                      </label>
                      <input
                        type="text"
                        value={siteSettings.location}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            location: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-[#EAE3D6]">
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Hero Headline
                      </label>
                      <input
                        type="text"
                        value={siteSettings.heroHeadline}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            heroHeadline: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Hero Subtitle
                      </label>
                      <input
                        type="text"
                        value={siteSettings.heroSubtitle}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            heroSubtitle: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        About Section Headline
                      </label>
                      <input
                        type="text"
                        value={siteSettings.aboutHeadline}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            aboutHeadline: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        About Studio Story
                      </label>
                      <textarea
                        rows={4}
                        value={siteSettings.aboutStory}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            aboutStory: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#EAE3D6]">
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Instagram URL
                      </label>
                      <input
                        type="url"
                        value={siteSettings.socialLinks?.instagram || ""}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            socialLinks: {
                              ...siteSettings.socialLinks,
                              instagram: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        Facebook URL
                      </label>
                      <input
                        type="url"
                        value={siteSettings.socialLinks?.facebook || ""}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            socialLinks: {
                              ...siteSettings.socialLinks,
                              facebook: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-[#817363] mb-1.5">
                        YouTube URL
                      </label>
                      <input
                        type="url"
                        value={siteSettings.socialLinks?.youtube || ""}
                        onChange={(e) =>
                          setSiteSettings({
                            ...siteSettings,
                            socialLinks: {
                              ...siteSettings.socialLinks,
                              youtube: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF8F2] border border-[#EAE3D6] text-sm"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="px-8 py-3.5 bg-[#29251F] text-[#FAF8F2] text-xs tracking-[0.2em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors inline-flex items-center gap-2"
                    >
                      {savingSettings && (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      )}
                      Save Settings
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
