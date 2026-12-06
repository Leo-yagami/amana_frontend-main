// import React, { useState, useEffect, useRef } from "react";
// import { useTranslation } from "react-i18next";
// import {
//   X,
//   Plus,
//   Search,
//   Heart,
//   Loader2,
//   DollarSign,
//   Package,
//   Calendar,
//   Users,
//   Building2,
//   RotateCcw,
// } from "lucide-react";
// import { cn } from "@/lib/utils";
// import { formatDraftTime } from "@/utils/draftTimeFormat";
// import { supportHistoryApi, donorApi, familyApi } from "@/services/api.service";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Badge } from "@/components/ui/badge";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { useToast } from "@/hooks/use-toast";
// import { Donor, Family } from "@/types/api";

// // Shared UX Infrastructure
// import { useFormDraft } from "@/hooks/use-form-draft";
// import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
// import { useHaptics } from "@/hooks/use-haptics";
// import { scrollToFirstError } from "@/lib/form-accessibility";
// import { AccessibleFormField } from "@/components/form/AccessibleFormField";
// import { ResponsiveModal } from "@/components/form/ResponsiveModal";
// import { UnsavedChangesDialog } from "@/components/form/UnsavedChangesDialog";

// interface RecordEventSupportModalProps {
//   open: boolean;
//   onClose: () => void;
//   eventId: string;
//   eventName: string;
//   onSuccess: () => void;
// }

// const NS = "dashboard.recordEventSupport";

// interface SupportFormData {
//   supportType: string;
//   supportDate: string;
//   totalAmount: string;
//   distributeEqually: boolean;
//   currency: string;
//   deliveredBy: string;
//   donorId: string;
//   volunteerId: string;
//   description: string;
//   notes: string;
// }

// interface SupportItem {
//   name: string;
//   quantity: string;
//   unit: string;
// }

// const initialFormData: SupportFormData = {
//   supportType: "",
//   supportDate: new Date().toISOString().split("T")[0],
//   totalAmount: "",
//   distributeEqually: true,
//   currency: "ETB",
//   deliveredBy: "",
//   donorId: "",
//   volunteerId: "",
//   description: "",
//   notes: "",
// };

// const RecordEventSupportModal: React.FC<RecordEventSupportModalProps> = ({
//   open,
//   onClose,
//   eventId,
//   eventName,
//   onSuccess,
// }) => {
//   const { t } = useTranslation();
//   const { toast } = useToast();
//   const haptics = useHaptics();
//   const formRef = useRef<HTMLFormElement>(null);

//   const [loading, setLoading] = useState(false);
//   const [donors, setDonors] = useState<Donor[]>([]);
//   const [families, setFamilies] = useState<Family[]>([]);
//   const [loadingDonors, setLoadingDonors] = useState(false);
//   const [loadingFamilies, setLoadingFamilies] = useState(false);
//   const [familySearch, setFamilySearch] = useState("");
//   const [selectedFamilyIds, setSelectedFamilyIds] = useState<string[]>([]);

//   const [formData, setFormData] = useState<SupportFormData>(initialFormData);
//   const [items, setItems] = useState<SupportItem[]>([]);
//   const [currentItem, setCurrentItem] = useState<SupportItem>({
//     name: "",
//     quantity: "",
//     unit: "",
//   });

//   const [touched, setTouched] = useState<Record<string, boolean>>({});
//   const [submitAttempted, setSubmitAttempted] = useState(false);
//   const [itemError, setItemError] = useState("");

//   useEffect(() => {
//     if (open) {
//       fetchDonors();
//       fetchFamilies();
//     }
//   }, [open]);

//   const fetchDonors = async () => {
//     setLoadingDonors(true);
//     try {
//       const response = await donorApi.getAll({ page: 1, limit: 100 });
//       setDonors(response.data[0]?.data || []);
//     } catch (error) {
//       console.error("Failed to fetch donors", error);
//       toast({
//         title: t("common.error") || "Error",
//         description: t(`${NS}.loadDonorsErr`, "Failed to load donors"),
//         variant: "destructive",
//       });
//     } finally {
//       setLoadingDonors(false);
//     }
//   };

//   const fetchFamilies = async () => {
//     setLoadingFamilies(true);
//     try {
//       const response = await familyApi.getAll({ page: 1, limit: 100 });
//       setFamilies(response.data[0]?.data || []);
//     } catch (error) {
//       console.error("Failed to fetch families", error);
//       toast({
//         title: t("common.error") || "Error",
//         description: t(`${NS}.loadFamiliesErr`, "Failed to load families"),
//         variant: "destructive",
//       });
//     } finally {
//       setLoadingFamilies(false);
//     }
//   };

//   const isDirty = Boolean(
//     formData.supportType ||
//     formData.totalAmount ||
//     selectedFamilyIds.length > 0 ||
//     items.length > 0 ||
//     formData.description.trim() ||
//     formData.notes.trim() ||
//     formData.deliveredBy.trim()
//   );

//   // Draft autosave with restore banner
//   const {
//     showRestoreBanner,
//     draftTimestamp,
//     restoreDraft,
//     dismissRestoreBanner,
//     clearDraft,
//   } = useFormDraft<{
//     formData: SupportFormData;
//     items: SupportItem[];
//     selectedFamilyIds: string[];
//   }>({
//     key: `event_support_bulk_${eventId}`,
//     data: { formData, items, selectedFamilyIds },
//     isDirty,
//     enabled: open,
//     onRestore: (saved) => {
//       if (saved.formData) setFormData(saved.formData);
//       if (saved.items) setItems(saved.items);
//       if (saved.selectedFamilyIds) setSelectedFamilyIds(saved.selectedFamilyIds);
//       toast({
//         title: "Draft restored",
//         description: "Your previous support allocation session has been loaded.",
//       });
//     },
//   });

//   // Unsaved changes confirmation dialog
//   const {
//     showConfirmModal,
//     requestSafeClose,
//     confirmDiscard,
//     cancelDiscard,
//   } = useUnsavedChanges({
//     isDirty,
//     onConfirmDiscard: () => {
//       resetForm();
//       onClose();
//     },
//   });

//   const resetForm = () => {
//     setFormData(initialFormData);
//     setItems([]);
//     setCurrentItem({ name: "", quantity: "", unit: "" });
//     setSelectedFamilyIds([]);
//     setTouched({});
//     setSubmitAttempted(false);
//     setItemError("");
//   };

//   const handleBlur = (field: string) => {
//     setTouched((prev) => ({ ...prev, [field]: true }));
//   };

//   const getFieldError = (field: "supportType" | "supportDate" | "families"): string | null => {
//     const isTouched = touched[field] || submitAttempted;
//     if (!isTouched) return null;

//     if (field === "supportType" && !formData.supportType) {
//       return t(`${NS}.errSupportType`, "Support type is required");
//     }
//     if (field === "supportDate" && !formData.supportDate) {
//       return t(`${NS}.errDate`, "Distribution date is required");
//     }
//     if (field === "families" && selectedFamilyIds.length === 0) {
//       return t(`${NS}.selectFamily`, "Please select at least one recipient family");
//     }
//     return null;
//   };

//   const addItem = () => {
//     if (!currentItem.name.trim() || !currentItem.quantity.trim() || !currentItem.unit.trim()) {
//       setItemError("Please fill item name, quantity, and unit");
//       haptics.error();
//       return;
//     }
//     setItemError("");
//     setItems((prev) => [...prev, { ...currentItem, name: currentItem.name.trim() }]);
//     setCurrentItem({ name: "", quantity: "", unit: "" });
//     haptics.success();
//   };

//   const removeItem = (index: number) => {
//     setItems((prev) => prev.filter((_, i) => i !== index));
//   };

//   const toggleFamilySelection = (familyId: string) => {
//     setSelectedFamilyIds((prev) =>
//       prev.includes(familyId) ? prev.filter((id) => id !== familyId) : [...prev, familyId]
//     );
//   };

//   const filteredFamilies = families.filter((family) => {
//     if (!familySearch) return true;
//     const search = familySearch.toLowerCase();
//     return (
//       family.familyCode?.toLowerCase().includes(search) ||
//       family.familyName?.toLowerCase().includes(search) ||
//       family.region?.toLowerCase().includes(search)
//     );
//   });

//   const toggleSelectAll = () => {
//     if (selectedFamilyIds.length === filteredFamilies.length && filteredFamilies.length > 0) {
//       setSelectedFamilyIds([]);
//     } else {
//       setSelectedFamilyIds(filteredFamilies.map((f) => f._id));
//     }
//   };

//   const amountPerFamily =
//     formData.totalAmount && selectedFamilyIds.length > 0
//       ? formData.distributeEqually
//         ? (parseFloat(formData.totalAmount) / selectedFamilyIds.length).toFixed(2)
//         : formData.totalAmount
//       : "0";

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setSubmitAttempted(true);

//     const hasSupportType = !!formData.supportType;
//     const hasDate = !!formData.supportDate;
//     const hasFamilies = selectedFamilyIds.length > 0;

//     if (!hasSupportType || !hasDate || !hasFamilies) {
//       haptics.error();
//       scrollToFirstError(formRef.current);
//       toast({
//         title: t("common.validationError") || "Validation Error",
//         description: !hasFamilies
//           ? t(`${NS}.selectFamily`, "Please select at least one family")
//           : t("common.fixErrors", "Please complete all required fields"),
//         variant: "destructive",
//       });
//       return;
//     }

//     setLoading(true);

//     try {
//       const supportData: any = {
//         eventId,
//         familyIds: selectedFamilyIds,
//         supportType: formData.supportType,
//         supportDate: new Date(formData.supportDate).toISOString(),
//         totalAmount: formData.totalAmount ? parseFloat(formData.totalAmount) : undefined,
//         distributeEqually: formData.distributeEqually,
//         currency: formData.currency || undefined,
//         itemsProvided: items.length > 0 ? items : undefined,
//         deliveredBy: formData.deliveredBy || undefined,
//         donorId: formData.donorId || undefined,
//         volunteerId: formData.volunteerId || undefined,
//         description: formData.description || undefined,
//         notes: formData.notes || undefined,
//       };

//       const response = await supportHistoryApi.createBulk(supportData);

//       haptics.success();
//       toast({
//         title: t("common.success") || "Success",
//         description:
//           response.data?.message ||
//           t(`${NS}.success`, "Support recorded for {{count}} families", {
//             count: selectedFamilyIds.length,
//           }),
//       });

//       clearDraft();
//       resetForm();
//       onSuccess();
//       onClose();
//     } catch (error: any) {
//       haptics.error();
//       toast({
//         title: t("common.error") || "Error",
//         description: error?.response?.data?.message || t(`${NS}.recordErr`, "Failed to record support"),
//         variant: "destructive",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <>
//       <ResponsiveModal
//         open={open}
//         onOpenChange={(isOpen) => {
//           if (!isOpen) {
//             requestSafeClose(onClose);
//           }
//         }}
//         title={
//           <span className="flex items-center gap-2.5 min-w-0">
//             <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 border border-rose-500/25 text-rose-500">
//               <Heart className="h-4 w-4" />
//             </span>
//             <span className="truncate">{t(`${NS}.title`, "Record Support for Event")}</span>
//           </span>
//         }
//         description={
//           <span>
//             {t(`${NS}.desc`, 'Record support provided during "{{name}}" to multiple families', {
//               name: eventName,
//             })}
//           </span>
//         }
//         maxWidthClass="max-w-3xl"
//       >
//         <form
//           ref={formRef}
//           onSubmit={handleSubmit}
//           noValidate
//           className="space-y-5"
//           data-lenis-prevent
//         >
//           {/* Restore Draft Banner */}
//           {showRestoreBanner && draftTimestamp && (
//             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-primary/10 border border-primary/20 text-xs sm:text-sm animate-in fade-in-50 slide-in-from-top-1 duration-200">
//               <div className="flex items-start sm:items-center gap-2.5 min-w-0">
//                 <div className="p-1.5 rounded-lg bg-primary/15 text-primary shrink-0 mt-0.5 sm:mt-0">
//                   <RotateCcw className="h-4 w-4" />
//                 </div>
//                 <span className="leading-snug text-foreground/90">
//                   You have a saved support draft from{" "}
//                   <span className="font-semibold text-primary">
//                     {formatDraftTime(draftTimestamp)}
//                   </span>
//                   .
//                 </span>
//               </div>
//               <div className="flex items-center justify-end gap-2 shrink-0 w-full sm:w-auto pt-1.5 sm:pt-0 border-t border-primary/15 sm:border-t-0">
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant="plain"
//                   onClick={dismissRestoreBanner}
//                   className="form-btn-ghost h-8 px-3 rounded-xl text-xs font-medium touch-manipulation"
//                 >
//                   Dismiss
//                 </Button>
//                 <Button
//                   type="button"
//                   size="sm"
//                   variant="plain"
//                   onClick={restoreDraft}
//                   className="form-btn-primary h-8 px-3.5 rounded-xl text-xs font-medium touch-manipulation"
//                 >
//                   <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
//                   Restore Draft
//                 </Button>
//               </div>
//             </div>
//           )}

//           {/* Section 1: Support Type & Date */}
//           <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
//             <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
//               <Calendar className="h-3.5 w-3.5 text-primary" />
//               General Details
//             </h4>
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//               <AccessibleFormField
//                 id="supportType"
//                 label={t(`${NS}.supportType`, "Support Type")}
//                 required
//                 error={getFieldError("supportType")}
//               >
//                 {(fieldProps) => (
//                   <Select
//                     value={formData.supportType}
//                     onValueChange={(val) => {
//                       setFormData({ ...formData, supportType: val });
//                       if (touched.supportType) handleBlur("supportType");
//                     }}
//                     disabled={loading}
//                   >
//                     <SelectTrigger
//                       id={fieldProps.id}
//                       className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out"
//                     >
//                       <SelectValue placeholder={t(`${NS}.supportTypePh`, "Select type")} />
//                     </SelectTrigger>
//                     <SelectContent
//                       data-lenis-prevent
//                       className="origin-[var(--radix-select-content-transform-origin)] duration-150"
//                     >
//                       <SelectItem value="food">{t(`${NS}.type.food`, "Food Distribution")}</SelectItem>
//                       <SelectItem value="medical">{t(`${NS}.type.medical`, "Medical Aid")}</SelectItem>
//                       <SelectItem value="education">{t(`${NS}.type.education`, "Education Support")}</SelectItem>
//                       <SelectItem value="clothing">{t(`${NS}.type.clothing`, "Clothing")}</SelectItem>
//                       <SelectItem value="shelter">{t(`${NS}.type.shelter`, "Shelter/Housing")}</SelectItem>
//                       <SelectItem value="financial">{t(`${NS}.type.financial`, "Financial Aid")}</SelectItem>
//                       <SelectItem value="other">{t(`${NS}.type.other`, "Other")}</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 )}
//               </AccessibleFormField>

//               <AccessibleFormField
//                 id="supportDate"
//                 label={t(`${NS}.date`, "Distribution Date")}
//                 required
//                 error={getFieldError("supportDate")}
//               >
//                 {(fieldProps) => (
//                   <Input
//                     {...fieldProps}
//                     type="date"
//                     value={formData.supportDate}
//                     onChange={(e) => setFormData({ ...formData, supportDate: e.target.value })}
//                     onBlur={() => handleBlur("supportDate")}
//                     disabled={loading}
//                     className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
//                   />
//                 )}
//               </AccessibleFormField>
//             </div>
//           </div>

//           {/* Section 2: Family Selection */}
//           <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-3">
//             <div className="flex items-center justify-between gap-2">
//               <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 min-w-0">
//                 <Users className="h-3.5 w-3.5 text-primary shrink-0" />
//                 <span className="truncate">{t(`${NS}.selectFamilies`, "Select Recipient Families")}</span>
//                 <span className="text-destructive shrink-0">*</span>
//               </h4>
//               <Badge variant={selectedFamilyIds.length > 0 ? "default" : "secondary"} className="text-xs tabular-nums shrink-0">
//                 {t(`${NS}.selected`, "{{count}} selected", { count: selectedFamilyIds.length })}
//               </Badge>
//             </div>

//             {getFieldError("families") && (
//               <p role="alert" className="text-xs font-medium text-destructive flex items-center gap-1">
//                 <span className="inline-block w-1.5 h-1.5 rounded-full bg-destructive flex-shrink-0" />
//                 {getFieldError("families")}
//               </p>
//             )}

//             {/* Search Input */}
//             <div className="relative">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
//               <Input
//                 placeholder={t(`${NS}.searchPh`, "Search families by code, or name...")}
//                 value={familySearch}
//                 onChange={(e) => setFamilySearch(e.target.value)}
//                 className="h-11 sm:h-10 pl-10 pr-9 text-sm transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
//               />
//               {familySearch && (
//                 <Button
//                   type="button"
//                   variant="plain"
//                   size="icon"
//                   onClick={() => setFamilySearch("")}
//                   aria-label="Clear family search"
//                   className="form-btn-ghost absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full touch-manipulation"
//                 >
//                   <X className="h-3.5 w-3.5" />
//                 </Button>
//               )}
//             </div>

//             {/* Select All Row */}
//             <div className="flex items-center justify-between border-b border-border/40 pb-2 min-h-[36px]">
//               <div className="flex items-center space-x-2">
//                 <Checkbox
//                   id="select-all"
//                   checked={
//                     selectedFamilyIds.length === filteredFamilies.length && filteredFamilies.length > 0
//                   }
//                   onCheckedChange={toggleSelectAll}
//                 />
//                 <label
//                   htmlFor="select-all"
//                   className="text-xs font-medium leading-none cursor-pointer text-muted-foreground select-none touch-manipulation"
//                 >
//                   {t(`${NS}.selectAll`, "Select All ({{count}} families)", {
//                     count: filteredFamilies.length,
//                   })}
//                 </label>
//               </div>
//               {selectedFamilyIds.length > 0 && (
//                 <Button
//                   type="button"
//                   variant="plain"
//                   onClick={() => setSelectedFamilyIds([])}
//                   className="form-btn-ghost h-7 px-2.5 rounded-lg text-xs font-medium touch-manipulation"
//                 >
//                   Clear all
//                 </Button>
//               )}
//             </div>

//             {/* Scrollable List */}
//             <ScrollArea
//               data-lenis-prevent
//               className="h-[210px] rounded-xl border border-border/40 bg-background/50 p-2"
//             >
//               {loadingFamilies ? (
//                 <div className="flex items-center justify-center py-8">
//                   <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
//                 </div>
//               ) : filteredFamilies.length === 0 ? (
//                 <div className="text-center py-8 text-xs text-muted-foreground">
//                   {t(`${NS}.noFamilies`, "No families found")}
//                 </div>
//               ) : (
//                 <div className="space-y-1.5">
//                   {filteredFamilies.map((family) => {
//                     const isSelected = selectedFamilyIds.includes(family._id);
//                     return (
//                       <div
//                         key={family._id}
//                         role="button"
//                         tabIndex={0}
//                         aria-pressed={isSelected}
//                         data-selected={isSelected ? "true" : "false"}
//                         className={cn(
//                           "event-interactive-row flex items-center space-x-3 p-2.5 rounded-xl border cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
//                           isSelected
//                             ? "border-primary/40 bg-primary/5 text-foreground"
//                             : "border-transparent text-muted-foreground"
//                         )}
//                         onClick={() => toggleFamilySelection(family._id)}
//                         onKeyDown={(e) => {
//                           if (e.key === "Enter" || e.key === " ") {
//                             e.preventDefault();
//                             toggleFamilySelection(family._id);
//                           }
//                         }}
//                       >
//                         <Checkbox
//                           checked={isSelected}
//                           aria-label={`Select ${family.familyName}`}
//                           onCheckedChange={() => toggleFamilySelection(family._id)}
//                           onClick={(e) => e.stopPropagation()}
//                         />
//                         <div className="flex-1 min-w-0">
//                           <p className="font-medium text-xs sm:text-sm truncate text-foreground">
//                             {family.familyName}
//                           </p>
//                           <p className="text-[11px] text-muted-foreground truncate">
//                             {family.familyCode} • {family.region || "Unknown region"}
//                           </p>
//                         </div>
//                         {family.urgencyLevel && (
//                           <Badge variant="outline" className="text-[10px] uppercase font-mono shrink-0">
//                             {family.urgencyLevel}
//                           </Badge>
//                         )}
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </ScrollArea>
//           </div>

//           {/* Section 3: Financial Aid Allocation */}
//           <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
//             <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
//               <DollarSign className="h-3.5 w-3.5 text-primary" />
//               {t(`${NS}.financial`, "Financial Support (Optional)")}
//             </h4>

//             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//               <div className="sm:col-span-2">
//                 <AccessibleFormField
//                   id="totalAmount"
//                   label={t(`${NS}.totalAmount`, "Total Support Budget")}
//                   optionalLabel="Optional"
//                 >
//                   {(fieldProps) => (
//                     <Input
//                       {...fieldProps}
//                       type="number"
//                       step="0.01"
//                       min="0"
//                       value={formData.totalAmount}
//                       onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
//                       placeholder="e.g., 10000.00"
//                       disabled={loading}
//                       className="h-11 sm:h-10 tabular-nums transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
//                     />
//                   )}
//                 </AccessibleFormField>
//               </div>

//               <div>
//                 <AccessibleFormField
//                   id="currency"
//                   label={t(`${NS}.currency`, "Currency")}
//                   optionalLabel="Default ETB"
//                 >
//                   {(fieldProps) => (
//                     <Select
//                       value={formData.currency}
//                       onValueChange={(value) => setFormData({ ...formData, currency: value })}
//                       disabled={loading}
//                     >
//                       <SelectTrigger
//                         id={fieldProps.id}
//                         className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out"
//                       >
//                         <SelectValue />
//                       </SelectTrigger>
//                       <SelectContent
//                         data-lenis-prevent
//                         className="origin-[var(--radix-select-content-transform-origin)] duration-150"
//                       >
//                         <SelectItem value="ETB">{t(`${NS}.cur.etb`, "ETB (Birr)")}</SelectItem>
//                         <SelectItem value="USD">{t(`${NS}.cur.usd`, "USD ($)")}</SelectItem>
//                         <SelectItem value="EUR">{t(`${NS}.cur.eur`, "EUR (€)")}</SelectItem>
//                       </SelectContent>
//                     </Select>
//                   )}
//                 </AccessibleFormField>
//               </div>
//             </div>

//             {formData.totalAmount && selectedFamilyIds.length > 0 && (
//               <div className="flex items-center justify-between p-2.5 rounded-xl bg-background/60 border border-border/40 text-xs">
//                 <span className="text-muted-foreground">Allocation Per Family:</span>
//                 <span className="font-semibold text-primary tabular-nums">
//                   {formData.distributeEqually ? "≈ " : ""}
//                   {t(`${NS}.perFamily`, "ETB {{amount}} per family", { amount: amountPerFamily })}
//                 </span>
//               </div>
//             )}

//             <label
//               htmlFor="distributeEqually"
//               className={cn(
//                 "flex items-center gap-3 p-3 rounded-xl border cursor-pointer select-none min-h-[44px] transition-[background-color,border-color] duration-150 ease-out touch-manipulation",
//                 formData.distributeEqually
//                   ? "border-primary/40 bg-primary/10 text-foreground"
//                   : "border-border/60 bg-background/50 dark:bg-white/[0.03] text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/35"
//               )}
//             >
//               <Checkbox
//                 id="distributeEqually"
//                 checked={formData.distributeEqually}
//                 onCheckedChange={(checked) =>
//                   setFormData({ ...formData, distributeEqually: Boolean(checked) })
//                 }
//                 className="h-4 w-4 rounded-[4px]"
//               />
//               <span className="text-xs font-medium leading-snug text-foreground/90">
//                 {t(`${NS}.distributeEqually`, "Distribute total amount equally among selected families")}
//               </span>
//             </label>
//           </div>

//           {/* Section 4: In-Kind Items Provided */}
//           <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
//             <div className="flex items-center justify-between">
//               <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
//                 <Package className="h-3.5 w-3.5 text-primary" />
//                 {t(`${NS}.items`, "Items Provided (Optional)")}
//               </h4>
//               {items.length > 0 && (
//                 <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full tabular-nums">
//                   {items.length} item{items.length > 1 ? "s" : ""}
//                 </span>
//               )}
//             </div>

//             {items.length > 0 && (
//               <div className="space-y-2">
//                 {items.map((item, index) => (
//                   <div
//                     key={index}
//                     className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-border/50 bg-background/60 backdrop-blur-sm text-xs"
//                   >
//                     <span className="font-medium text-foreground min-w-0 truncate">
//                       {item.name} —{" "}
//                       <span className="text-muted-foreground font-normal tabular-nums">
//                         {item.quantity} {item.unit}
//                       </span>
//                     </span>
//                     <Button
//                       type="button"
//                       variant="plain"
//                       size="icon"
//                       onClick={() => removeItem(index)}
//                       disabled={loading}
//                       className="form-btn-destructive-ghost h-8 w-8 sm:h-7 sm:w-7 rounded-full shrink-0 touch-manipulation"
//                       aria-label={`Remove ${item.name}`}
//                     >
//                       <X className="h-3.5 w-3.5" />
//                     </Button>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {/* Add Item Row */}
//             <div className="grid grid-cols-12 gap-2 pt-1 items-end">
//               <div className="col-span-12 sm:col-span-5 space-y-1">
//                 <Label htmlFor="itemName" className="text-xs font-medium text-muted-foreground">
//                   {t(`${NS}.itemName`, "Item Name")}
//                 </Label>
//                 <Input
//                   id="itemName"
//                   value={currentItem.name}
//                   onChange={(e) => {
//                     setCurrentItem({ ...currentItem, name: e.target.value });
//                     if (itemError) setItemError("");
//                   }}
//                   placeholder={t(`${NS}.itemNamePh`, "e.g., Rice, Flour")}
//                   disabled={loading}
//                   className="h-11 sm:h-10 text-sm sm:text-xs transition-[border-color,box-shadow] duration-150 ease-out"
//                 />
//               </div>
//               <div className="col-span-5 sm:col-span-3 space-y-1">
//                 <Label htmlFor="quantity" className="text-xs font-medium text-muted-foreground">
//                   {t(`${NS}.quantity`, "Quantity")}
//                 </Label>
//                 <Input
//                   id="quantity"
//                   type="number"
//                   step="0.01"
//                   value={currentItem.quantity}
//                   onChange={(e) => {
//                     setCurrentItem({ ...currentItem, quantity: e.target.value });
//                     if (itemError) setItemError("");
//                   }}
//                   placeholder={t(`${NS}.quantityPh`, "10")}
//                   disabled={loading}
//                   className="h-11 sm:h-10 text-sm sm:text-xs tabular-nums transition-[border-color,box-shadow] duration-150 ease-out"
//                 />
//               </div>
//               <div className="col-span-5 sm:col-span-3 space-y-1">
//                 <Label htmlFor="unit" className="text-xs font-medium text-muted-foreground">
//                   {t(`${NS}.unit`, "Unit")}
//                 </Label>
//                 <Input
//                   id="unit"
//                   value={currentItem.unit}
//                   onChange={(e) => {
//                     setCurrentItem({ ...currentItem, unit: e.target.value });
//                     if (itemError) setItemError("");
//                   }}
//                   placeholder={t(`${NS}.unitPh`, "kg, bags")}
//                   disabled={loading}
//                   className="h-11 sm:h-10 text-sm sm:text-xs transition-[border-color,box-shadow] duration-150 ease-out"
//                 />
//               </div>
//               <div className="col-span-2 sm:col-span-1">
//                 <Button
//                   type="button"
//                   variant="plain"
//                   size="icon"
//                   onClick={addItem}
//                   disabled={loading}
//                   aria-label="Add item"
//                   title="Add item"
//                   className="form-btn-secondary w-full h-11 sm:h-10 rounded-md touch-manipulation"
//                 >
//                   <Plus className="h-4 w-4" />
//                 </Button>
//               </div>
//             </div>

//             {itemError && <p className="text-xs text-destructive">{itemError}</p>}
//           </div>

//           {/* Section 5: Delivery & Sourcing */}
//           <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
//             <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
//               <Building2 className="h-3.5 w-3.5 text-primary" />
//               {t(`${NS}.delivery`, "Delivery & Sourcing (Optional)")}
//             </h4>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//               <AccessibleFormField
//                 id="donorId"
//                 label={t(`${NS}.donor`, "Associated Donor")}
//                 optionalLabel="Optional"
//               >
//                 {(fieldProps) => (
//                   <Select
//                     value={formData.donorId}
//                     onValueChange={(val) => setFormData({ ...formData, donorId: val })}
//                     disabled={loading || loadingDonors}
//                   >
//                     <SelectTrigger
//                       id={fieldProps.id}
//                       className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out"
//                     >
//                       <SelectValue placeholder={t(`${NS}.donorPh`, "Select donor (optional)")} />
//                     </SelectTrigger>
//                     <SelectContent
//                       data-lenis-prevent
//                       className="origin-[var(--radix-select-content-transform-origin)] duration-150"
//                     >
//                       {donors.map((donor) => (
//                         <SelectItem key={donor.id} value={donor.id}>
//                           {donor.name}
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 )}
//               </AccessibleFormField>

//               <AccessibleFormField
//                 id="deliveredBy"
//                 label={t(`${NS}.deliveredBy`, "Delivered By")}
//                 optionalLabel="Optional"
//               >
//                 {(fieldProps) => (
//                   <Input
//                     {...fieldProps}
//                     value={formData.deliveredBy}
//                     onChange={(e) => setFormData({ ...formData, deliveredBy: e.target.value })}
//                     placeholder={t(`${NS}.deliveredByPh`, "Name of person / agency")}
//                     disabled={loading}
//                     className="h-11 sm:h-10 text-sm transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
//                   />
//                 )}
//               </AccessibleFormField>
//             </div>
//           </div>

//           {/* Section 6: Notes & Description */}
//           <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
//             <AccessibleFormField
//               id="description"
//               label={t(`${NS}.description`, "Description")}
//               optionalLabel="Optional"
//             >
//               {(fieldProps) => (
//                 <Textarea
//                   {...fieldProps}
//                   value={formData.description}
//                   onChange={(e) => setFormData({ ...formData, description: e.target.value })}
//                   placeholder={t(`${NS}.descriptionPh`, "Brief description of the aid distribution")}
//                   rows={2}
//                   disabled={loading}
//                   className="resize-y transition-[border-color,box-shadow] duration-150 ease-out"
//                 />
//               )}
//             </AccessibleFormField>

//             <AccessibleFormField
//               id="notes"
//               label={t(`${NS}.notes`, "Internal Notes")}
//               optionalLabel="Optional"
//             >
//               {(fieldProps) => (
//                 <Textarea
//                   {...fieldProps}
//                   value={formData.notes}
//                   onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
//                   placeholder={t(`${NS}.notesPh`, "Logistics, observation notes, receipts...")}
//                   rows={2}
//                   disabled={loading}
//                   className="resize-y transition-[border-color,box-shadow] duration-150 ease-out"
//                 />
//               )}
//             </AccessibleFormField>
//           </div>

//           {/* Form Actions */}
//           <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-3.5 border-t border-border/50">
//             <Button
//               type="button"
//               variant="plain"
//               onClick={() => requestSafeClose(onClose)}
//               disabled={loading}
//               className="form-btn-cancel w-full sm:w-auto h-11 sm:h-9 px-4 rounded-xl text-sm font-medium touch-manipulation"
//             >
//               {t(`${NS}.cancel`, "Cancel")}
//             </Button>
//             <Button
//               type="submit"
//               variant="plain"
//               disabled={loading || selectedFamilyIds.length === 0}
//               className="form-btn-primary w-full sm:w-auto min-w-[170px] h-11 sm:h-9 px-5 rounded-xl text-sm font-semibold touch-manipulation"
//             >
//               {loading ? (
//                 <>
//                   <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                   {t(`${NS}.recording`, "Recording...")}
//                 </>
//               ) : (
//                 <>
//                   <Heart className="mr-2 h-4 w-4 text-current" />
//                   {t(`${NS}.submit`, "Record Support ({{count}} families)", {
//                     count: selectedFamilyIds.length,
//                   })}
//                 </>
//               )}
//             </Button>
//           </div>
//         </form>
//       </ResponsiveModal>

//       {/* Unsaved changes confirmation dialog */}
//       <UnsavedChangesDialog
//         open={showConfirmModal}
//         title="Discard event aid distribution?"
//         description="You have unsaved changes in this event support form. Discarding will clear the entered distribution details."
//         confirmLabel="Discard & Close"
//         cancelLabel="Keep Editing"
//         onConfirm={confirmDiscard}
//         onCancel={cancelDiscard}
//       />
//     </>
//   );
// };

// export default RecordEventSupportModal;

import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  X,
  Plus,
  Search,
  Heart,
  Loader2,
  DollarSign,
  Package,
  Calendar,
  Users,
  Building2,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDraftTime } from "@/utils/draftTimeFormat";
import { supportHistoryApi, donorApi, familyApi } from "@/services/api.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Donor, Family } from "@/types/api";

// Shared UX Infrastructure
import { useFormDraft } from "@/hooks/use-form-draft";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useHaptics } from "@/hooks/use-haptics";
import { scrollToFirstError } from "@/lib/form-accessibility";
import { AccessibleFormField } from "@/components/form/AccessibleFormField";
import { ResponsiveModal } from "@/components/form/ResponsiveModal";
import { UnsavedChangesDialog } from "@/components/form/UnsavedChangesDialog";

interface RecordEventSupportModalProps {
  open: boolean;
  onClose: () => void;
  eventId: string;
  eventName: string;
  onSuccess: () => void;
}

const NS = "dashboard.recordEventSupport";

interface SupportFormData {
  supportType: string;
  supportDate: string;
  totalAmount: string;
  distributeEqually: boolean;
  currency: string;
  deliveredBy: string;
  donorId: string;
  volunteerId: string;
  description: string;
  notes: string;
}

interface SupportItem {
  name: string;
  quantity: string;
  unit: string;
}

const initialFormData: SupportFormData = {
  supportType: "",
  supportDate: new Date().toISOString().split("T")[0],
  totalAmount: "",
  distributeEqually: true,
  currency: "ETB",
  deliveredBy: "",
  donorId: "",
  volunteerId: "",
  description: "",
  notes: "",
};

const RecordEventSupportModal: React.FC<RecordEventSupportModalProps> = ({
  open,
  onClose,
  eventId,
  eventName,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const haptics = useHaptics();
  const formRef = useRef<HTMLFormElement>(null);

  const [loading, setLoading] = useState(false);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [families, setFamilies] = useState<Family[]>([]);
  const [loadingDonors, setLoadingDonors] = useState(false);
  const [loadingFamilies, setLoadingFamilies] = useState(false);
  const [familySearch, setFamilySearch] = useState("");
  const [selectedFamilyIds, setSelectedFamilyIds] = useState<string[]>([]);

  const [formData, setFormData] = useState<SupportFormData>(initialFormData);
  const [items, setItems] = useState<SupportItem[]>([]);
  const [currentItem, setCurrentItem] = useState<SupportItem>({
    name: "",
    quantity: "",
    unit: "",
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [itemError, setItemError] = useState("");

  useEffect(() => {
    if (open) {
      fetchDonors();
      fetchFamilies();
    }
  }, [open]);

  const fetchDonors = async () => {
    setLoadingDonors(true);
    try {
      const response = await donorApi.getAll({ page: 1, limit: 100 });
      setDonors(response.data[0]?.data || []);
    } catch (error) {
      console.error("Failed to fetch donors", error);
      toast({
        title: t("common.error") || "Error",
        description: t(`${NS}.loadDonorsErr`, "Failed to load donors"),
        variant: "destructive",
      });
    } finally {
      setLoadingDonors(false);
    }
  };

  const fetchFamilies = async () => {
    setLoadingFamilies(true);
    try {
      const response = await familyApi.getAll({ page: 1, limit: 100 });
      setFamilies(response.data[0]?.data || []);
    } catch (error) {
      console.error("Failed to fetch families", error);
      toast({
        title: t("common.error") || "Error",
        description: t(`${NS}.loadFamiliesErr`, "Failed to load families"),
        variant: "destructive",
      });
    } finally {
      setLoadingFamilies(false);
    }
  };

  const isDirty = Boolean(
    formData.supportType ||
    formData.totalAmount ||
    selectedFamilyIds.length > 0 ||
    items.length > 0 ||
    formData.description.trim() ||
    formData.notes.trim() ||
    formData.deliveredBy.trim()
  );

  // Draft autosave with restore banner
  const {
    showRestoreBanner,
    draftTimestamp,
    restoreDraft,
    dismissRestoreBanner,
    clearDraft,
  } = useFormDraft<{
    formData: SupportFormData;
    items: SupportItem[];
    selectedFamilyIds: string[];
  }>({
    key: `event_support_bulk_${eventId}`,
    data: { formData, items, selectedFamilyIds },
    isDirty,
    enabled: open,
    onRestore: (saved) => {
      if (saved.formData) setFormData(saved.formData);
      if (saved.items) setItems(saved.items);
      if (saved.selectedFamilyIds) setSelectedFamilyIds(saved.selectedFamilyIds);
      toast({
        title: "Draft restored",
        description: "Your previous support allocation session has been loaded.",
      });
    },
  });

  // Unsaved changes confirmation dialog
  const {
    showConfirmModal,
    requestSafeClose,
    confirmDiscard,
    cancelDiscard,
  } = useUnsavedChanges({
    isDirty,
    onConfirmDiscard: () => {
      resetForm();
      onClose();
    },
  });

  const resetForm = () => {
    setFormData(initialFormData);
    setItems([]);
    setCurrentItem({ name: "", quantity: "", unit: "" });
    setSelectedFamilyIds([]);
    setTouched({});
    setSubmitAttempted(false);
    setItemError("");
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const getFieldError = (field: "supportType" | "supportDate" | "families"): string | null => {
    const isTouched = touched[field] || submitAttempted;
    if (!isTouched) return null;

    if (field === "supportType" && !formData.supportType) {
      return t(`${NS}.errSupportType`, "Support type is required");
    }
    if (field === "supportDate" && !formData.supportDate) {
      return t(`${NS}.errDate`, "Distribution date is required");
    }
    if (field === "families" && selectedFamilyIds.length === 0) {
      return t(`${NS}.selectFamily`, "Please select at least one recipient family");
    }
    return null;
  };

  const addItem = () => {
    if (!currentItem.name.trim() || !currentItem.quantity.trim() || !currentItem.unit.trim()) {
      setItemError("Please fill item name, quantity, and unit");
      haptics.error();
      return;
    }
    setItemError("");
    setItems((prev) => [...prev, { ...currentItem, name: currentItem.name.trim() }]);
    setCurrentItem({ name: "", quantity: "", unit: "" });
    haptics.success();
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleFamilySelection = (familyId: string) => {
    setSelectedFamilyIds((prev) =>
      prev.includes(familyId) ? prev.filter((id) => id !== familyId) : [...prev, familyId]
    );
  };

  const filteredFamilies = families.filter((family) => {
    if (!familySearch) return true;
    const search = familySearch.toLowerCase();
    return (
      family.familyCode?.toLowerCase().includes(search) ||
      family.familyName?.toLowerCase().includes(search) ||
      family.region?.toLowerCase().includes(search)
    );
  });

  const toggleSelectAll = () => {
    if (selectedFamilyIds.length === filteredFamilies.length && filteredFamilies.length > 0) {
      setSelectedFamilyIds([]);
    } else {
      setSelectedFamilyIds(filteredFamilies.map((f) => f._id));
    }
  };

  const amountPerFamily =
    formData.totalAmount && selectedFamilyIds.length > 0
      ? formData.distributeEqually
        ? (parseFloat(formData.totalAmount) / selectedFamilyIds.length).toFixed(2)
        : formData.totalAmount
      : "0";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const hasSupportType = !!formData.supportType;
    const hasDate = !!formData.supportDate;
    const hasFamilies = selectedFamilyIds.length > 0;

    if (!hasSupportType || !hasDate || !hasFamilies) {
      haptics.error();
      scrollToFirstError(formRef.current);
      toast({
        title: t("common.validationError") || "Validation Error",
        description: !hasFamilies
          ? t(`${NS}.selectFamily`, "Please select at least one family")
          : t("common.fixErrors", "Please complete all required fields"),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const supportData: any = {
        eventId,
        familyIds: selectedFamilyIds,
        supportType: formData.supportType,
        supportDate: new Date(formData.supportDate).toISOString(),
        totalAmount: formData.totalAmount ? parseFloat(formData.totalAmount) : undefined,
        distributeEqually: formData.distributeEqually,
        currency: formData.currency || undefined,
        itemsProvided: items.length > 0 ? items : undefined,
        deliveredBy: formData.deliveredBy || undefined,
        donorId: formData.donorId || undefined,
        volunteerId: formData.volunteerId || undefined,
        description: formData.description || undefined,
        notes: formData.notes || undefined,
      };

      const response = await supportHistoryApi.createBulk(supportData);

      haptics.success();
      toast({
        title: t("common.success") || "Success",
        description:
          response.data?.message ||
          t(`${NS}.success`, "Support recorded for {{count}} families", {
            count: selectedFamilyIds.length,
          }),
      });

      clearDraft();
      resetForm();
      onSuccess();
      onClose();
    } catch (error: any) {
      haptics.error();
      toast({
        title: t("common.error") || "Error",
        description: error?.response?.data?.message || t(`${NS}.recordErr`, "Failed to record support"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ResponsiveModal
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            requestSafeClose(onClose);
          }
        }}
        title={
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 border border-rose-500/25 text-rose-500">
              <Heart className="h-4 w-4" />
            </span>
            <span className="truncate">{t(`${NS}.title`, "Record Support for Event")}</span>
          </span>
        }
        description={
          <span>
            {t(`${NS}.desc`, 'Record support provided during "{{name}}" to multiple families', {
              name: eventName,
            })}
          </span>
        }
        maxWidthClass="max-w-3xl"
      >
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5"
          data-lenis-prevent
        >
          {/* Restore Draft Banner */}
          {showRestoreBanner && draftTimestamp && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-primary/10 border border-primary/20 text-xs sm:text-sm animate-in fade-in-50 slide-in-from-top-1 duration-200">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <div className="p-1.5 rounded-lg bg-primary/15 text-primary shrink-0 mt-0.5 sm:mt-0">
                  <RotateCcw className="h-4 w-4" />
                </div>
                <span className="leading-snug text-foreground/90">
                  You have a saved support draft from{" "}
                  <span className="font-semibold text-primary">
                    {formatDraftTime(draftTimestamp)}
                  </span>
                  .
                </span>
              </div>
              <div className="flex items-center justify-end gap-2 shrink-0 w-full sm:w-auto pt-1.5 sm:pt-0 border-t border-primary/15 sm:border-t-0">
                <Button
                  type="button"
                  size="sm"
                  variant="plain"
                  onClick={dismissRestoreBanner}
                  className="form-btn-ghost h-8 px-3 rounded-xl text-xs font-medium touch-manipulation"
                >
                  Dismiss
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="plain"
                  onClick={restoreDraft}
                  className="form-btn-primary h-8 px-3.5 rounded-xl text-xs font-medium touch-manipulation"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Restore Draft
                </Button>
              </div>
            </div>
          )}

          {/* Section 1: Support Type & Date */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              General Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleFormField
                id="supportType"
                label={t(`${NS}.supportType`, "Support Type")}
                required
                error={getFieldError("supportType")}
              >
                {(fieldProps) => (
                  <Select
                    value={formData.supportType}
                    onValueChange={(val) => {
                      setFormData({ ...formData, supportType: val });
                      if (touched.supportType) handleBlur("supportType");
                    }}
                    disabled={loading}
                  >
                    <SelectTrigger
                      id={fieldProps.id}
                      className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out"
                    >
                      <SelectValue placeholder={t(`${NS}.supportTypePh`, "Select type")} />
                    </SelectTrigger>
                    <SelectContent
                      data-lenis-prevent
                      className="origin-[var(--radix-select-content-transform-origin)] duration-150"
                    >
                      <SelectItem value="food">{t(`${NS}.type.food`, "Food Distribution")}</SelectItem>
                      <SelectItem value="medical">{t(`${NS}.type.medical`, "Medical Aid")}</SelectItem>
                      <SelectItem value="education">{t(`${NS}.type.education`, "Education Support")}</SelectItem>
                      <SelectItem value="clothing">{t(`${NS}.type.clothing`, "Clothing")}</SelectItem>
                      <SelectItem value="shelter">{t(`${NS}.type.shelter`, "Shelter/Housing")}</SelectItem>
                      <SelectItem value="financial">{t(`${NS}.type.financial`, "Financial Aid")}</SelectItem>
                      <SelectItem value="other">{t(`${NS}.type.other`, "Other")}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>

              <AccessibleFormField
                id="supportDate"
                label={t(`${NS}.date`, "Distribution Date")}
                required
                error={getFieldError("supportDate")}
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    type="date"
                    value={formData.supportDate}
                    onChange={(e) => setFormData({ ...formData, supportDate: e.target.value })}
                    onBlur={() => handleBlur("supportDate")}
                    disabled={loading}
                    className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
                  />
                )}
              </AccessibleFormField>
            </div>
          </div>

          {/* Section 2: Family Selection */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 min-w-0">
                <Users className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate">{t(`${NS}.selectFamilies`, "Select Recipient Families")}</span>
                <span className="text-destructive shrink-0">*</span>
              </h4>
              <Badge variant={selectedFamilyIds.length > 0 ? "default" : "secondary"} className="text-xs tabular-nums shrink-0">
                {t(`${NS}.selected`, "{{count}} selected", { count: selectedFamilyIds.length })}
              </Badge>
            </div>

            {getFieldError("families") && (
              <p role="alert" className="text-xs font-medium text-destructive flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-destructive flex-shrink-0" />
                {getFieldError("families")}
              </p>
            )}

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder={t(`${NS}.searchPh`, "Search families by code, or name...")}
                value={familySearch}
                onChange={(e) => setFamilySearch(e.target.value)}
                className="h-11 sm:h-10 pl-10 pr-9 text-sm transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
              />
              {familySearch && (
                <Button
                  type="button"
                  variant="plain"
                  size="icon"
                  onClick={() => setFamilySearch("")}
                  aria-label="Clear family search"
                  className="form-btn-ghost absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full touch-manipulation"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>

            {/* Select All Row */}
            <div className="flex items-center justify-between border-b border-border/40 pb-2 min-h-[36px]">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="select-all"
                  checked={
                    selectedFamilyIds.length === filteredFamilies.length && filteredFamilies.length > 0
                  }
                  onCheckedChange={toggleSelectAll}
                />
                <label
                  htmlFor="select-all"
                  className="text-xs font-medium leading-none cursor-pointer text-muted-foreground select-none touch-manipulation"
                >
                  {t(`${NS}.selectAll`, "Select All ({{count}} families)", {
                    count: filteredFamilies.length,
                  })}
                </label>
              </div>
              {selectedFamilyIds.length > 0 && (
                <Button
                  type="button"
                  variant="plain"
                  onClick={() => setSelectedFamilyIds([])}
                  className="form-btn-ghost h-7 px-2.5 rounded-lg text-xs font-medium touch-manipulation"
                >
                  Clear all
                </Button>
              )}
            </div>

            {/* Scrollable List */}
            <ScrollArea
              data-lenis-prevent
              className="h-[210px] rounded-xl border border-border/40 bg-background/50 p-2"
            >
              {loadingFamilies ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : filteredFamilies.length === 0 ? (
                <div className="text-center py-8 text-xs text-muted-foreground">
                  {t(`${NS}.noFamilies`, "No families found")}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {filteredFamilies.map((family) => {
                    const isSelected = selectedFamilyIds.includes(family._id);
                    return (
                      <div
                        key={family._id}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSelected}
                        data-selected={isSelected ? "true" : "false"}
                        className={cn(
                          "event-interactive-row flex items-center space-x-3 p-2.5 rounded-xl border cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                          isSelected
                            ? "border-primary/40 bg-primary/5 text-foreground"
                            : "border-transparent text-muted-foreground"
                        )}
                        onClick={() => toggleFamilySelection(family._id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleFamilySelection(family._id);
                          }
                        }}
                      >
                        {/*
                          Radix Checkbox inside a <form> renders a hidden BubbleInput and
                          dispatches a bubbling `click` on it whenever `checked` changes.
                          Without this wrapper that click reaches the row's onClick, which
                          toggles again -> checked changes -> another click -> infinite loop.
                          The wrapper swallows every click (real or synthetic) before it
                          reaches the row; Checkbox's own onCheckedChange still handles
                          direct clicks on the box.
                        */}
                        <span
                          className="flex shrink-0 items-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Checkbox
                            checked={isSelected}
                            aria-label={`Select ${family.familyName}`}
                            onCheckedChange={() => toggleFamilySelection(family._id)}
                          />
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-xs sm:text-sm truncate text-foreground">
                            {family.familyName}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {family.familyCode} • {family.region || "Unknown region"}
                          </p>
                        </div>
                        {family.urgencyLevel && (
                          <Badge variant="outline" className="text-[10px] uppercase font-mono shrink-0">
                            {family.urgencyLevel}
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Section 3: Financial Aid Allocation */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 text-primary" />
              {t(`${NS}.financial`, "Financial Support (Optional)")}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <AccessibleFormField
                  id="totalAmount"
                  label={t(`${NS}.totalAmount`, "Total Support Budget")}
                  optionalLabel="Optional"
                >
                  {(fieldProps) => (
                    <Input
                      {...fieldProps}
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.totalAmount}
                      onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                      placeholder="e.g., 10000.00"
                      disabled={loading}
                      className="h-11 sm:h-10 tabular-nums transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
                    />
                  )}
                </AccessibleFormField>
              </div>

              <div>
                <AccessibleFormField
                  id="currency"
                  label={t(`${NS}.currency`, "Currency")}
                  optionalLabel="Default ETB"
                >
                  {(fieldProps) => (
                    <Select
                      value={formData.currency}
                      onValueChange={(value) => setFormData({ ...formData, currency: value })}
                      disabled={loading}
                    >
                      <SelectTrigger
                        id={fieldProps.id}
                        className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent
                        data-lenis-prevent
                        className="origin-[var(--radix-select-content-transform-origin)] duration-150"
                      >
                        <SelectItem value="ETB">{t(`${NS}.cur.etb`, "ETB (Birr)")}</SelectItem>
                        <SelectItem value="USD">{t(`${NS}.cur.usd`, "USD ($)")}</SelectItem>
                        <SelectItem value="EUR">{t(`${NS}.cur.eur`, "EUR (€)")}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </AccessibleFormField>
              </div>
            </div>

            {formData.totalAmount && selectedFamilyIds.length > 0 && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-background/60 border border-border/40 text-xs">
                <span className="text-muted-foreground">Allocation Per Family:</span>
                <span className="font-semibold text-primary tabular-nums">
                  {formData.distributeEqually ? "≈ " : ""}
                  {t(`${NS}.perFamily`, "ETB {{amount}} per family", { amount: amountPerFamily })}
                </span>
              </div>
            )}

            <label
              htmlFor="distributeEqually"
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border cursor-pointer select-none min-h-[44px] transition-[background-color,border-color] duration-150 ease-out touch-manipulation",
                formData.distributeEqually
                  ? "border-primary/40 bg-primary/10 text-foreground"
                  : "border-border/60 bg-background/50 dark:bg-white/[0.03] text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/35"
              )}
            >
              <Checkbox
                id="distributeEqually"
                checked={formData.distributeEqually}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, distributeEqually: Boolean(checked) })
                }
                className="h-4 w-4 rounded-[4px]"
              />
              <span className="text-xs font-medium leading-snug text-foreground/90">
                {t(`${NS}.distributeEqually`, "Distribute total amount equally among selected families")}
              </span>
            </label>
          </div>

          {/* Section 4: In-Kind Items Provided */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-primary" />
                {t(`${NS}.items`, "Items Provided (Optional)")}
              </h4>
              {items.length > 0 && (
                <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full tabular-nums">
                  {items.length} item{items.length > 1 ? "s" : ""}
                </span>
              )}
            </div>

            {items.length > 0 && (
              <div className="space-y-2">
                {items.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-border/50 bg-background/60 backdrop-blur-sm text-xs"
                  >
                    <span className="font-medium text-foreground min-w-0 truncate">
                      {item.name} —{" "}
                      <span className="text-muted-foreground font-normal tabular-nums">
                        {item.quantity} {item.unit}
                      </span>
                    </span>
                    <Button
                      type="button"
                      variant="plain"
                      size="icon"
                      onClick={() => removeItem(index)}
                      disabled={loading}
                      className="form-btn-destructive-ghost h-8 w-8 sm:h-7 sm:w-7 rounded-full shrink-0 touch-manipulation"
                      aria-label={`Remove ${item.name}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Add Item Row */}
            <div className="grid grid-cols-12 gap-2 pt-1 items-end">
              <div className="col-span-12 sm:col-span-5 space-y-1">
                <Label htmlFor="itemName" className="text-xs font-medium text-muted-foreground">
                  {t(`${NS}.itemName`, "Item Name")}
                </Label>
                <Input
                  id="itemName"
                  value={currentItem.name}
                  onChange={(e) => {
                    setCurrentItem({ ...currentItem, name: e.target.value });
                    if (itemError) setItemError("");
                  }}
                  placeholder={t(`${NS}.itemNamePh`, "e.g., Rice, Flour")}
                  disabled={loading}
                  className="h-11 sm:h-10 text-sm sm:text-xs transition-[border-color,box-shadow] duration-150 ease-out"
                />
              </div>
              <div className="col-span-5 sm:col-span-3 space-y-1">
                <Label htmlFor="quantity" className="text-xs font-medium text-muted-foreground">
                  {t(`${NS}.quantity`, "Quantity")}
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  step="0.01"
                  value={currentItem.quantity}
                  onChange={(e) => {
                    setCurrentItem({ ...currentItem, quantity: e.target.value });
                    if (itemError) setItemError("");
                  }}
                  placeholder={t(`${NS}.quantityPh`, "10")}
                  disabled={loading}
                  className="h-11 sm:h-10 text-sm sm:text-xs tabular-nums transition-[border-color,box-shadow] duration-150 ease-out"
                />
              </div>
              <div className="col-span-5 sm:col-span-3 space-y-1">
                <Label htmlFor="unit" className="text-xs font-medium text-muted-foreground">
                  {t(`${NS}.unit`, "Unit")}
                </Label>
                <Input
                  id="unit"
                  value={currentItem.unit}
                  onChange={(e) => {
                    setCurrentItem({ ...currentItem, unit: e.target.value });
                    if (itemError) setItemError("");
                  }}
                  placeholder={t(`${NS}.unitPh`, "kg, bags")}
                  disabled={loading}
                  className="h-11 sm:h-10 text-sm sm:text-xs transition-[border-color,box-shadow] duration-150 ease-out"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Button
                  type="button"
                  variant="plain"
                  size="icon"
                  onClick={addItem}
                  disabled={loading}
                  aria-label="Add item"
                  title="Add item"
                  className="form-btn-secondary w-full h-11 sm:h-10 rounded-md touch-manipulation"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {itemError && <p className="text-xs text-destructive">{itemError}</p>}
          </div>

          {/* Section 5: Delivery & Sourcing */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-primary" />
              {t(`${NS}.delivery`, "Delivery & Sourcing (Optional)")}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleFormField
                id="donorId"
                label={t(`${NS}.donor`, "Associated Donor")}
                optionalLabel="Optional"
              >
                {(fieldProps) => (
                  <Select
                    value={formData.donorId}
                    onValueChange={(val) => setFormData({ ...formData, donorId: val })}
                    disabled={loading || loadingDonors}
                  >
                    <SelectTrigger
                      id={fieldProps.id}
                      className="h-11 sm:h-10 transition-[border-color,box-shadow] duration-150 ease-out"
                    >
                      <SelectValue placeholder={t(`${NS}.donorPh`, "Select donor (optional)")} />
                    </SelectTrigger>
                    <SelectContent
                      data-lenis-prevent
                      className="origin-[var(--radix-select-content-transform-origin)] duration-150"
                    >
                      {donors.map((donor) => (
                        <SelectItem key={donor.id} value={donor.id}>
                          {donor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </AccessibleFormField>

              <AccessibleFormField
                id="deliveredBy"
                label={t(`${NS}.deliveredBy`, "Delivered By")}
                optionalLabel="Optional"
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    value={formData.deliveredBy}
                    onChange={(e) => setFormData({ ...formData, deliveredBy: e.target.value })}
                    placeholder={t(`${NS}.deliveredByPh`, "Name of person / agency")}
                    disabled={loading}
                    className="h-11 sm:h-10 text-sm transition-[border-color,box-shadow] duration-150 ease-out focus-visible:ring-2"
                  />
                )}
              </AccessibleFormField>
            </div>
          </div>

          {/* Section 6: Notes & Description */}
          <div className="p-4 rounded-2xl border border-border/60 bg-muted/20 dark:bg-muted/10 space-y-4">
            <AccessibleFormField
              id="description"
              label={t(`${NS}.description`, "Description")}
              optionalLabel="Optional"
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={t(`${NS}.descriptionPh`, "Brief description of the aid distribution")}
                  rows={2}
                  disabled={loading}
                  className="resize-y transition-[border-color,box-shadow] duration-150 ease-out"
                />
              )}
            </AccessibleFormField>

            <AccessibleFormField
              id="notes"
              label={t(`${NS}.notes`, "Internal Notes")}
              optionalLabel="Optional"
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder={t(`${NS}.notesPh`, "Logistics, observation notes, receipts...")}
                  rows={2}
                  disabled={loading}
                  className="resize-y transition-[border-color,box-shadow] duration-150 ease-out"
                />
              )}
            </AccessibleFormField>
          </div>

          {/* Form Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-3.5 border-t border-border/50">
            <Button
              type="button"
              variant="plain"
              onClick={() => requestSafeClose(onClose)}
              disabled={loading}
              className="form-btn-cancel w-full sm:w-auto h-11 sm:h-9 px-4 rounded-xl text-sm font-medium touch-manipulation"
            >
              {t(`${NS}.cancel`, "Cancel")}
            </Button>
            <Button
              type="submit"
              variant="plain"
              disabled={loading || selectedFamilyIds.length === 0}
              className="form-btn-primary w-full sm:w-auto min-w-[170px] h-11 sm:h-9 px-5 rounded-xl text-sm font-semibold touch-manipulation"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t(`${NS}.recording`, "Recording...")}
                </>
              ) : (
                <>
                  <Heart className="mr-2 h-4 w-4 text-current" />
                  {t(`${NS}.submit`, "Record Support ({{count}} families)", {
                    count: selectedFamilyIds.length,
                  })}
                </>
              )}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Unsaved changes confirmation dialog */}
      <UnsavedChangesDialog
        open={showConfirmModal}
        title="Discard event aid distribution?"
        description="You have unsaved changes in this event support form. Discarding will clear the entered distribution details."
        confirmLabel="Discard & Close"
        cancelLabel="Keep Editing"
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />
    </>
  );
};

export default RecordEventSupportModal;