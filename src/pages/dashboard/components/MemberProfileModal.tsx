// import React, { useState, useEffect } from "react";
// import { useTranslation } from "react-i18next";
// import { Beneficiary } from "@/types/api";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
// } from "@/components/ui/dialog";
// import {
//   Sheet,
//   SheetContent,
//   SheetHeader,
//   SheetTitle,
//   SheetDescription,
// } from "@/components/ui/sheet";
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
// import { Switch } from "@/components/ui/switch";
// import {
//   User,
//   Edit2,
//   Save,
//   X,
//   Heart,
//   Accessibility,
//   Home,
//   Briefcase,
//   GraduationCap,
//   Activity,
//   DollarSign,
//   Calendar,
//   Sparkles,
//   Loader2,
//   Check,
//   ShieldCheck,
// } from "lucide-react";
// import { cn } from "@/lib/utils";
// import FamilyClassificationBadge from "@/components/FamilyClassificationBadge";
// import ImageUpload from "@/components/ImageUpload";
// import { SheetHandle } from "./verification/FamilyVerificationModal";
// import { useHaptics } from "@/hooks/use-haptics";
// import { useToast } from "@/hooks/use-toast";

// interface MemberProfileModalProps {
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   member: Beneficiary | null;
//   familyId?: string;
//   isHead?: boolean;
//   onSave?: (updatedMember: any) => Promise<void> | void;
//   canEdit?: boolean;
// }

// export const MemberProfileModal: React.FC<MemberProfileModalProps> = ({
//   open,
//   onOpenChange,
//   member,
//   familyId,
//   isHead = false,
//   onSave,
//   canEdit = true,
// }) => {
//   const { t } = useTranslation();
//   const haptics = useHaptics();
//   const { toast } = useToast();

//   const [mode, setMode] = useState<"view" | "edit">("view");
//   const [saving, setSaving] = useState(false);
//   const [isMobile, setIsMobile] = useState(false);

//   // Form state
//   const [formData, setFormData] = useState({
//     fullName: "",
//     ageGroup: "adult" as "child" | "teen" | "adult",
//     age: "",
//     gender: "other",
//     relationshipToHead: "other",
//     isFamilyHead: false,
//     educationStatus: "",
//     healthStatus: "",
//     occupation: "",
//     monthlyIncome: "",
//     photoUrl: "",
//     isOrphan: false,
//     orphanType: "none",
//     memberClassification: "",
//     notes: "",
//   });

//   const [validationError, setValidationError] = useState<string | null>(null);

//   // Responsive breakpoint tracking
//   useEffect(() => {
//     const checkMobile = () => setIsMobile(window.innerWidth < 768);
//     checkMobile();
//     window.addEventListener("resize", checkMobile);
//     return () => window.removeEventListener("resize", checkMobile);
//   }, []);

//   // Sync form state when member changes
//   useEffect(() => {
//     if (member) {
//       const anyMem = member as any;
//       setFormData({
//         fullName: member.fullName || "",
//         ageGroup: (member.ageGroup as any) || "adult",
//         age: anyMem.age ? String(anyMem.age) : "",
//         gender: member.gender || "other",
//         relationshipToHead: anyMem.relationshipToHead || (isHead || anyMem.isFamilyHead ? "self" : "other"),
//         isFamilyHead: Boolean(isHead || anyMem.isFamilyHead || anyMem.isHead),
//         educationStatus: anyMem.educationStatus || anyMem.education || "",
//         healthStatus: anyMem.healthStatus || "healthy",
//         occupation: anyMem.occupation || "",
//         monthlyIncome: anyMem.monthlyIncome ? String(anyMem.monthlyIncome) : "",
//         photoUrl: member.photoUrl || "",
//         isOrphan: Boolean(member.isOrphan),
//         orphanType: member.orphanType || "none",
//         memberClassification: anyMem.memberClassification || "",
//         notes: anyMem.notes || "",
//       });
//       setMode("view");
//       setValidationError(null);
//     }
//   }, [member, isHead, open]);

//   if (!member) return null;

//   const ageBadgeConfig = {
//     child: { label: "Child (0–12)", cls: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
//     teen: { label: "Teen (13–17)", cls: "text-purple-500 bg-purple-500/10 border-purple-500/20" },
//     adult: { label: "Adult (18+)", cls: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
//   }[formData.ageGroup] || { label: formData.ageGroup, cls: "text-muted-foreground bg-muted/20" };

//   const handleSave = async (e?: React.FormEvent) => {
//     if (e) e.preventDefault();
//     if (!formData.fullName.trim()) {
//       setValidationError("Full name is required");
//       haptics.error();
//       return;
//     }

//     setSaving(true);
//     try {
//       const isAdult = formData.ageGroup === "adult";
//       const payload: any = {
//         ...member,
//         fullName: formData.fullName.trim(),
//         ageGroup: formData.ageGroup,
//         age: formData.age ? parseInt(formData.age, 10) : undefined,
//         gender: formData.gender,
//         relationshipToHead: formData.relationshipToHead,
//         isFamilyHead: Boolean(formData.isFamilyHead),
//         isHead: Boolean(formData.isFamilyHead),
//         education: formData.educationStatus.trim() || undefined,
//         educationStatus: formData.educationStatus.trim() || undefined,
//         healthStatus: formData.healthStatus.trim() || undefined,
//         occupation: formData.occupation.trim() || undefined,
//         monthlyIncome: formData.monthlyIncome ? parseFloat(formData.monthlyIncome) : 0,
//         photoUrl: formData.photoUrl || undefined,
//         isOrphan: !isAdult ? Boolean(formData.isOrphan) : false,
//         orphanType: !isAdult && formData.isOrphan ? formData.orphanType : "none",
//         memberClassification: formData.memberClassification || undefined,
//         notes: formData.notes.trim() || undefined,
//       };

//       if (onSave) {
//         await onSave(payload);
//       }
//       haptics.success();
//       setMode("view");
//       toast({
//         title: "Member updated",
//         description: `${payload.fullName}'s information has been saved successfully.`,
//       });
//     } catch (err: any) {
//       haptics.error();
//       toast({
//         title: "Update failed",
//         description: err?.message || "Could not update member information",
//         variant: "destructive",
//       });
//     } finally {
//       setSaving(false);
//     }
//   };

//   const renderBody = () => {
//     if (mode === "edit") {
//       return (
//         <form
//           id="member-edit-form"
//           onSubmit={handleSave}
//           className="space-y-4 animate-in fade-in-0 duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
//         >
//           {validationError && (
//             <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium">
//               {validationError}
//             </div>
//           )}

//           {/* Full Legal Name */}
//           <div className="space-y-1.5">
//             <Label htmlFor="memEditName" className="text-xs font-semibold">
//               Full Legal Name *
//             </Label>
//             <Input
//               id="memEditName"
//               value={formData.fullName}
//               onChange={(e) => {
//                 setFormData({ ...formData, fullName: e.target.value });
//                 if (validationError) setValidationError(null);
//               }}
//               placeholder="e.g. Fatima Ahmed"
//               disabled={saving}
//               className="h-10 text-sm rounded-xl transition-[border-color,box-shadow,background-color] duration-150 ease-out"
//             />
//           </div>

//           {/* Photo */}
//           <div className="rounded-2xl bg-muted/15 border border-border/40 p-3">
//             <ImageUpload
//               label="Photo"
//               value={formData.photoUrl}
//               onChange={(url) => setFormData({ ...formData, photoUrl: url })}
//               disabled={saving}
//             />
//           </div>

//           {/* Age Group, Exact Age, Gender Grid */}
//           <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//             <div className="space-y-1.5">
//               <Label htmlFor="memEditAgeGroup" className="text-xs font-semibold">Age Group</Label>
//               <Select
//                 value={formData.ageGroup}
//                 onValueChange={(val: any) =>
//                   setFormData({
//                     ...formData,
//                     ageGroup: val,
//                     isOrphan: val === "adult" ? false : formData.isOrphan,
//                     memberClassification: val === "adult" ? formData.memberClassification : (formData.isOrphan ? "orphan" : ""),
//                   })
//                 }
//                 disabled={saving}
//               >
//                 <SelectTrigger id="memEditAgeGroup" className="h-10 text-sm sm:text-xs rounded-xl">
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent className="text-xs">
//                   <SelectItem value="child">Child (0–12)</SelectItem>
//                   <SelectItem value="teen">Teen (13–17)</SelectItem>
//                   <SelectItem value="adult">Adult (18+)</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-1.5">
//               <Label htmlFor="memEditExactAge" className="text-xs font-semibold">Exact Age</Label>
//               <Input
//                 id="memEditExactAge"
//                 type="number"
//                 inputMode="numeric"
//                 min="0"
//                 max="130"
//                 value={formData.age}
//                 onChange={(e) => setFormData({ ...formData, age: e.target.value })}
//                 placeholder="Years"
//                 disabled={saving}
//                 className="h-10 text-sm sm:text-xs rounded-xl tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none transition-[border-color,box-shadow,background-color] duration-150 ease-out"
//               />
//             </div>

//             <div className="space-y-1.5">
//               <Label htmlFor="memEditGender" className="text-xs font-semibold">Gender</Label>
//               <Select
//                 value={formData.gender}
//                 onValueChange={(val) => setFormData({ ...formData, gender: val })}
//                 disabled={saving}
//               >
//                 <SelectTrigger id="memEditGender" className="h-10 text-sm sm:text-xs rounded-xl">
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent className="text-xs">
//                   <SelectItem value="male">{t("common.male") || "Male"}</SelectItem>
//                   <SelectItem value="female">{t("common.female") || "Female"}</SelectItem>
//                   <SelectItem value="other">{t("common.other") || "Other"}</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>

//           {/* Relationship & Head of Family */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-muted/20 border border-border/40">
//             <div className="space-y-1.5">
//               <Label htmlFor="memEditRel" className="text-xs font-semibold">Relationship to Head</Label>
//               <Select
//                 value={formData.relationshipToHead}
//                 onValueChange={(val) => setFormData({ ...formData, relationshipToHead: val })}
//                 disabled={saving}
//               >
//                 <SelectTrigger id="memEditRel" className="h-10 text-sm sm:text-xs rounded-xl">
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent className="text-xs">
//                   <SelectItem value="self">Self (Household Head)</SelectItem>
//                   <SelectItem value="spouse">Spouse</SelectItem>
//                   <SelectItem value="child">Child / Dependent</SelectItem>
//                   <SelectItem value="parent">Parent</SelectItem>
//                   <SelectItem value="sibling">Sibling</SelectItem>
//                   <SelectItem value="other">Other Relative</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="flex items-center justify-between gap-3 pt-1 sm:pt-4">
//               <div className="space-y-0.5 min-w-0">
//                 <Label htmlFor="memEditIsHead" className="text-xs font-semibold cursor-pointer">
//                   Designate Household Head
//                 </Label>
//                 <p className="text-[11px] text-muted-foreground leading-snug">Makes this member primary contact.</p>
//               </div>
//               <Switch
//                 id="memEditIsHead"
//                 checked={formData.isFamilyHead}
//                 onCheckedChange={(checked) =>
//                   setFormData({
//                     ...formData,
//                     isFamilyHead: checked,
//                     relationshipToHead: checked ? "self" : formData.relationshipToHead,
//                   })
//                 }
//                 disabled={saving}
//               />
//             </div>
//           </div>

//           {/* Orphan Condition (Child/Teen) */}
//           {formData.ageGroup !== "adult" && (
//             <div className="p-3.5 rounded-2xl bg-blue-500/5 border border-blue-500/20 space-y-3">
//               <div className="flex items-center justify-between gap-3">
//                 <div>
//                   <Label htmlFor="memEditOrphan" className="text-xs font-semibold text-blue-600 dark:text-blue-400">
//                     Orphan Status
//                   </Label>
//                   <p className="text-[11px] text-muted-foreground">Mark if child has lost one or both parents.</p>
//                 </div>
//                 <Switch
//                   id="memEditOrphan"
//                   checked={formData.isOrphan}
//                   onCheckedChange={(checked) =>
//                     setFormData({
//                       ...formData,
//                       isOrphan: checked,
//                       orphanType: checked ? formData.orphanType : "none",
//                       memberClassification: checked ? "orphan" : "",
//                     })
//                   }
//                   disabled={saving}
//                 />
//               </div>

//               {formData.isOrphan && (
//                 <div className="space-y-1.5 pt-1">
//                   <Label htmlFor="memEditOrphanType" className="text-xs font-medium">Orphan Type</Label>
//                   <Select
//                     value={formData.orphanType}
//                     onValueChange={(val) => setFormData({ ...formData, orphanType: val, memberClassification: "orphan" })}
//                     disabled={saving}
//                   >
//                     <SelectTrigger id="memEditOrphanType" className="h-10 text-sm sm:text-xs rounded-xl">
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent className="text-xs">
//                       <SelectItem value="mother">Lost Mother</SelectItem>
//                       <SelectItem value="father">Lost Father</SelectItem>
//                       <SelectItem value="both">Lost Both Parents</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Adult Vulnerability Classification */}
//           {formData.ageGroup === "adult" && (
//             <div className="space-y-1.5">
//               <Label htmlFor="memEditClass" className="text-xs font-semibold">Special Vulnerability Category</Label>
//               <Select
//                 value={formData.memberClassification || "none"}
//                 onValueChange={(val) => setFormData({ ...formData, memberClassification: val === "none" ? "" : val })}
//                 disabled={saving}
//               >
//                 <SelectTrigger id="memEditClass" className="h-10 text-sm sm:text-xs rounded-xl">
//                   <SelectValue placeholder="None" />
//                 </SelectTrigger>
//                 <SelectContent className="text-xs">
//                   <SelectItem value="none">None</SelectItem>
//                   <SelectItem value="disabled_disease">
//                     <span className="flex items-center gap-2">
//                       <Heart className="h-3.5 w-3.5 text-pink-500" /> Disabled / Chronic Disease
//                     </span>
//                   </SelectItem>
//                   <SelectItem value="old_age">
//                     <span className="flex items-center gap-2">
//                       <Accessibility className="h-3.5 w-3.5 text-purple-500" /> Elderly Headed
//                     </span>
//                   </SelectItem>
//                   <SelectItem value="single_mother">
//                     <span className="flex items-center gap-2">
//                       <Home className="h-3.5 w-3.5 text-amber-500" /> Single Mother
//                     </span>
//                   </SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>
//           )}

//           {/* Education & Health */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//             <div className="space-y-1.5">
//               <Label htmlFor="memEditEdu" className="text-xs font-semibold">Education Level</Label>
//               <Input
//                 id="memEditEdu"
//                 value={formData.educationStatus}
//                 onChange={(e) => setFormData({ ...formData, educationStatus: e.target.value })}
//                 placeholder="e.g. Primary, High School"
//                 disabled={saving}
//                 className="h-10 text-sm sm:text-xs rounded-xl transition-[border-color,box-shadow,background-color] duration-150 ease-out"
//               />
//             </div>
//             <div className="space-y-1.5">
//               <Label htmlFor="memEditHealth" className="text-xs font-semibold">Health Condition</Label>
//               <Input
//                 id="memEditHealth"
//                 value={formData.healthStatus}
//                 onChange={(e) => setFormData({ ...formData, healthStatus: e.target.value })}
//                 placeholder="e.g. Healthy, Diabetes"
//                 disabled={saving}
//                 className="h-10 text-sm sm:text-xs rounded-xl transition-[border-color,box-shadow,background-color] duration-150 ease-out"
//               />
//             </div>
//           </div>

//           {/* Occupation & Monthly Income */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//             <div className="space-y-1.5">
//               <Label htmlFor="memEditOcc" className="text-xs font-semibold">Occupation</Label>
//               <Input
//                 id="memEditOcc"
//                 value={formData.occupation}
//                 onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
//                 placeholder="e.g. Day Laborer, Trader"
//                 disabled={saving}
//                 className="h-10 text-sm sm:text-xs rounded-xl transition-[border-color,box-shadow,background-color] duration-150 ease-out"
//               />
//             </div>
//             <div className="space-y-1.5">
//               <Label htmlFor="memEditIncome" className="text-xs font-semibold">Monthly Income (ETB)</Label>
//               <Input
//                 id="memEditIncome"
//                 type="number"
//                 inputMode="numeric"
//                 min="0"
//                 value={formData.monthlyIncome}
//                 onChange={(e) => setFormData({ ...formData, monthlyIncome: e.target.value })}
//                 placeholder="e.g. 3000"
//                 disabled={saving}
//                 className="h-10 text-sm sm:text-xs rounded-xl tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none transition-[border-color,box-shadow,background-color] duration-150 ease-out"
//               />
//             </div>
//           </div>

//           {/* Notes */}
//           <div className="space-y-1.5">
//             <Label htmlFor="memEditNotes" className="text-xs font-semibold">Caseworker Notes</Label>
//             <Textarea
//               id="memEditNotes"
//               rows={2}
//               value={formData.notes}
//               onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
//               placeholder="Internal notes regarding special care or schooling..."
//               disabled={saving}
//               className="text-sm sm:text-xs rounded-xl resize-none transition-[border-color,box-shadow,background-color] duration-150 ease-out"
//             />
//           </div>
//         </form>
//       );
//     }

//     // Default View Mode
//     return (
//       <div className="space-y-5 animate-in fade-in-0 duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none">
//         {/* Header Profile Card */}
//         <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/25 border border-border/40">
//           <div className="w-16 h-16 rounded-2xl overflow-hidden bg-background/50 border border-border/50 flex items-center justify-center shrink-0 shadow-xs">
//             {formData.photoUrl ? (
//               <img src={formData.photoUrl} alt={formData.fullName} className="w-full h-full object-cover" />
//             ) : (
//               <User className="w-8 h-8 text-muted-foreground/40" />
//             )}
//           </div>
//           <div className="min-w-0 flex-1">
//             <div className="flex items-center gap-2 flex-wrap">
//               <h3 className="text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
//                 {formData.fullName}
//               </h3>
//               {formData.isFamilyHead && (
//                 <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-primary/15 text-primary px-2.5 py-0.5 rounded-full border border-primary/20">
//                   <ShieldCheck className="w-3 h-3" />
//                   Head of Family
//                 </span>
//               )}
//             </div>
//             <p className="text-xs text-muted-foreground mt-0.5 capitalize flex items-center gap-2">
//               <span>{formData.relationshipToHead === "self" ? "Household Head" : formData.relationshipToHead}</span>
//               <span>•</span>
//               <span>{formData.gender}</span>
//               {formData.age && (
//                 <>
//                   <span>•</span>
//                   <span className="font-semibold text-foreground tabular-nums">{formData.age} years</span>
//                 </>
//               )}
//             </p>
//           </div>
//         </div>

//         {/* Tags Row */}
//         <div className="flex flex-wrap gap-2">
//           <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full border", ageBadgeConfig.cls)}>
//             {ageBadgeConfig.label}
//           </span>
//           {formData.isOrphan && (
//             <span className="text-xs font-semibold px-2.5 py-1 rounded-full border text-rose-500 bg-rose-500/10 border-rose-500/20">
//               Orphan ({formData.orphanType})
//             </span>
//           )}
//           {formData.memberClassification && (
//             <FamilyClassificationBadge classification={formData.memberClassification} t={t} />
//           )}
//         </div>

//         {/* Socio-Economic Grid */}
//         <div className="grid grid-cols-2 gap-3 text-xs">
//           <div className="p-3 rounded-xl bg-background/30 border border-border/40 space-y-1">
//             <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
//               <GraduationCap className="w-3.5 h-3.5 text-primary" />
//               Education
//             </span>
//             <p className="font-semibold text-foreground truncate">
//               {formData.educationStatus || "Not recorded"}
//             </p>
//           </div>

//           <div className="p-3 rounded-xl bg-background/30 border border-border/40 space-y-1">
//             <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
//               <Activity className="w-3.5 h-3.5 text-pink-500" />
//               Health Status
//             </span>
//             <p className="font-semibold text-foreground truncate capitalize">
//               {formData.healthStatus || "Healthy"}
//             </p>
//           </div>

//           <div className="p-3 rounded-xl bg-background/30 border border-border/40 space-y-1">
//             <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
//               <Briefcase className="w-3.5 h-3.5 text-primary" />
//               Occupation
//             </span>
//             <p className="font-semibold text-foreground truncate">
//               {formData.occupation || "Unemployed / Dependent"}
//             </p>
//           </div>

//           <div className="p-3 rounded-xl bg-background/30 border border-border/40 space-y-1">
//             <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
//               <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
//               Monthly Income
//             </span>
//             <p className="font-semibold text-foreground truncate tabular-nums">
//               {formData.monthlyIncome ? `${Number(formData.monthlyIncome).toLocaleString()} ETB` : "0 ETB"}
//             </p>
//           </div>
//         </div>

//         {/* Notes */}
//         {formData.notes && (
//           <div className="p-3 rounded-xl bg-background/30 border border-border/40 space-y-1 text-xs">
//             <span className="text-muted-foreground text-[11px]">Caseworker Notes</span>
//             <p className="text-foreground leading-relaxed whitespace-pre-wrap">{formData.notes}</p>
//           </div>
//         )}
//       </div>
//     );
//   };

//   const renderFooter = () => {
//     if (mode === "edit") {
//       return (
//         <div className="shrink-0 flex items-center justify-end gap-2.5 border-t border-border/40 bg-card/95 px-5 sm:px-6 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:py-4">
//           <Button
//             type="button"
//             variant="plain"
//             onClick={() => {
//               setMode("view");
//               setValidationError(null);
//             }}
//             disabled={saving}
//             className="form-btn-cancel h-10 sm:h-9 px-4 rounded-xl text-xs font-medium touch-manipulation"
//           >
//             Cancel
//           </Button>
//           <Button
//             type="submit"
//             form="member-edit-form"
//             variant="plain"
//             disabled={saving}
//             className="form-btn-primary h-10 sm:h-9 px-4 rounded-xl text-xs font-semibold touch-manipulation"
//           >
//             {saving ? (
//               <>
//                 <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
//                 Saving...
//               </>
//             ) : (
//               <>
//                 <Save className="w-3.5 h-3.5 mr-1.5" />
//                 Save Changes
//               </>
//             )}
//           </Button>
//         </div>
//       );
//     }

//     return (
//       <div className="shrink-0 flex items-center justify-between gap-2.5 border-t border-border/40 bg-card/95 px-5 sm:px-6 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:py-4">
//         <Button
//           type="button"
//           variant="plain"
//           size="sm"
//           onClick={() => onOpenChange(false)}
//           className="form-btn-ghost h-10 sm:h-9 px-3.5 rounded-xl text-xs touch-manipulation"
//         >
//           Close
//         </Button>

//         {canEdit && (
//           <Button
//             type="button"
//             variant="plain"
//             size="sm"
//             onClick={() => setMode("edit")}
//             className="form-btn-primary h-10 sm:h-9 px-4 rounded-xl text-xs font-semibold touch-manipulation"
//           >
//             <Edit2 className="w-3.5 h-3.5 mr-1.5" />
//             Edit Member
//           </Button>
//         )}
//       </div>
//     );
//   };

//   // Mobile Bottom Sheet
//   if (isMobile) {
//     return (
//       <Sheet open={open} onOpenChange={onOpenChange}>
//         <SheetContent
//           side="bottom"
//           className="rounded-t-3xl border-t border-border/60 p-0 max-h-[92svh] flex flex-col overflow-hidden [&>button]:hidden"
//           data-lenis-prevent
//         >
//           <SheetHandle onClose={() => onOpenChange(false)} />
//           <SheetHeader className="shrink-0 text-left px-5 pt-1 pb-3 border-b border-border/40">
//             <SheetTitle className="text-base font-bold">
//               {mode === "edit" ? "Edit Household Member" : "Member Profile"}
//             </SheetTitle>
//             <SheetDescription className="text-xs">
//               {mode === "edit" ? "Update member socio-economic record." : "Household demographic and support details."}
//             </SheetDescription>
//           </SheetHeader>
//           <div
//             data-lenis-prevent
//             className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//           >
//             {renderBody()}
//           </div>
//           {renderFooter()}
//         </SheetContent>
//       </Sheet>
//     );
//   }

//   // Desktop Centered Dialog
//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent
//         data-lenis-prevent
//         className="max-w-lg w-[calc(100vw-2rem)] p-0 gap-0 rounded-2xl border-border/60 bg-card/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden max-h-[min(88dvh,760px)]"
//       >
//         <DialogHeader className="shrink-0 text-left px-6 pt-5 pb-3.5 border-b border-border/40">
//           <DialogTitle className="text-lg font-bold tracking-tight">
//             {mode === "edit" ? "Edit Household Member" : "Member Profile"}
//           </DialogTitle>
//           <DialogDescription className="text-xs">
//             {mode === "edit" ? "Update member socio-economic record." : "Household demographic and welfare assessment details."}
//           </DialogDescription>
//         </DialogHeader>
//         <div
//           data-lenis-prevent
//           className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
//         >
//           {renderBody()}
//         </div>
//         {renderFooter()}
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default MemberProfileModal;

import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Beneficiary } from "@/types/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
import { Switch } from "@/components/ui/switch";
import {
  User,
  Edit2,
  Save,
  X,
  Heart,
  Accessibility,
  Home,
  Briefcase,
  GraduationCap,
  Activity,
  DollarSign,
  Calendar,
  Sparkles,
  Loader2,
  Check,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import FamilyClassificationBadge from "@/components/FamilyClassificationBadge";
import ImageUpload from "@/components/ImageUpload";
import { SheetHandle } from "./verification/FamilyVerificationModal";
import { useHaptics } from "@/hooks/use-haptics";
import { useToast } from "@/hooks/use-toast";

interface MemberProfileModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: Beneficiary | null;
  familyId?: string;
  isHead?: boolean;
  onSave?: (updatedMember: any) => Promise<void> | void;
  canEdit?: boolean;
}

export const MemberProfileModal: React.FC<MemberProfileModalProps> = ({
  open,
  onOpenChange,
  member,
  familyId,
  isHead = false,
  onSave,
  canEdit = true,
}) => {
  const { t } = useTranslation();
  const haptics = useHaptics();
  const { toast } = useToast();

  const [mode, setMode] = useState<"view" | "edit">("view");
  const [saving, setSaving] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    fullName: "",
    ageGroup: "adult" as "child" | "teen" | "adult",
    age: "",
    gender: "other",
    relationshipToHead: "other",
    isFamilyHead: false,
    educationStatus: "",
    healthStatus: "",
    occupation: "",
    monthlyIncome: "",
    photoUrl: "",
    isOrphan: false,
    orphanType: "none",
    memberClassification: "",
    notes: "",
  });

  const [validationError, setValidationError] = useState<string | null>(null);

  // Responsive breakpoint tracking
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Stable identity for the selected member. Depending on the object reference
  // itself made this effect re-run on every parent re-render, which reset the
  // modal back to "view" and wiped whatever you were typing.
  const memberKey = (member as any)?._id ?? (member as any)?.id ?? null;

  // Sync form state only when the modal opens or a different member is selected
  useEffect(() => {
    if (member) {
      const anyMem = member as any;
      setFormData({
        fullName: member.fullName || "",
        ageGroup: (member.ageGroup as any) || "adult",
        age: anyMem.age ? String(anyMem.age) : "",
        gender: member.gender || "other",
        relationshipToHead: anyMem.relationshipToHead || (isHead || anyMem.isFamilyHead ? "self" : "other"),
        isFamilyHead: Boolean(isHead || anyMem.isFamilyHead || anyMem.isHead),
        educationStatus: anyMem.educationStatus || anyMem.education || "",
        healthStatus: anyMem.healthStatus || "healthy",
        occupation: anyMem.occupation || "",
        monthlyIncome: anyMem.monthlyIncome ? String(anyMem.monthlyIncome) : "",
        photoUrl: member.photoUrl || "",
        isOrphan: Boolean(member.isOrphan),
        orphanType: member.orphanType || "none",
        memberClassification: anyMem.memberClassification || "",
        notes: anyMem.notes || "",
      });
      setMode("view");
      setValidationError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberKey, open]);

  if (!member) return null;

  const ageBadgeConfig = {
    child: { label: "Child (0–12)", cls: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
    teen: { label: "Teen (13–17)", cls: "text-purple-500 bg-purple-500/10 border-purple-500/20" },
    adult: { label: "Adult (18+)", cls: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
  }[formData.ageGroup] || { label: formData.ageGroup, cls: "text-muted-foreground bg-muted/20" };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData.fullName.trim()) {
      setValidationError("Full name is required");
      haptics.error();
      return;
    }

    setSaving(true);
    try {
      const isAdult = formData.ageGroup === "adult";
      const payload: any = {
        ...member,
        fullName: formData.fullName.trim(),
        ageGroup: formData.ageGroup,
        age: formData.age ? parseInt(formData.age, 10) : undefined,
        gender: formData.gender,
        relationshipToHead: formData.relationshipToHead,
        isFamilyHead: Boolean(formData.isFamilyHead),
        isHead: Boolean(formData.isFamilyHead),
        education: formData.educationStatus.trim() || undefined,
        educationStatus: formData.educationStatus.trim() || undefined,
        healthStatus: formData.healthStatus.trim() || undefined,
        occupation: formData.occupation.trim() || undefined,
        monthlyIncome: formData.monthlyIncome ? parseFloat(formData.monthlyIncome) : 0,
        photoUrl: formData.photoUrl || undefined,
        isOrphan: !isAdult ? Boolean(formData.isOrphan) : false,
        orphanType: !isAdult && formData.isOrphan ? formData.orphanType : "none",
        memberClassification: formData.memberClassification || undefined,
        notes: formData.notes.trim() || undefined,
      };

      if (onSave) {
        await onSave(payload);
      }
      haptics.success();
      setMode("view");
      toast({
        title: "Member updated",
        description: `${payload.fullName}'s information has been saved successfully.`,
      });
    } catch (err: any) {
      haptics.error();
      toast({
        title: "Update failed",
        description: err?.message || "Could not update member information",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const renderBody = () => {
    if (mode === "edit") {
      return (
        <form
          key="member-edit-form"
          id="member-edit-form"
          onSubmit={handleSave}
          className="space-y-4 animate-in fade-in-0 duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
        >
          {validationError && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium">
              {validationError}
            </div>
          )}

          {/* Full Legal Name */}
          <div className="space-y-1.5">
            <Label htmlFor="memEditName" className="text-xs font-semibold">
              Full Legal Name *
            </Label>
            <Input
              id="memEditName"
              value={formData.fullName}
              onChange={(e) => {
                setFormData({ ...formData, fullName: e.target.value });
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g. Fatima Ahmed"
              disabled={saving}
              className="h-10 text-sm rounded-xl transition-[border-color,box-shadow,background-color] duration-150 ease-out"
            />
          </div>

          {/* Photo */}
          <div className="rounded-2xl bg-muted/15 border border-border/40 p-3">
            <ImageUpload
              label="Photo"
              value={formData.photoUrl}
              onChange={(url) => setFormData({ ...formData, photoUrl: url })}
              disabled={saving}
            />
          </div>

          {/* Age Group, Exact Age, Gender Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="memEditAgeGroup" className="text-xs font-semibold">Age Group</Label>
              <Select
                value={formData.ageGroup}
                onValueChange={(val: any) =>
                  setFormData({
                    ...formData,
                    ageGroup: val,
                    isOrphan: val === "adult" ? false : formData.isOrphan,
                    memberClassification: val === "adult" ? formData.memberClassification : (formData.isOrphan ? "orphan" : ""),
                  })
                }
                disabled={saving}
              >
                <SelectTrigger id="memEditAgeGroup" className="h-10 text-sm sm:text-xs rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="text-xs">
                  <SelectItem value="child">Child (0–12)</SelectItem>
                  <SelectItem value="teen">Teen (13–17)</SelectItem>
                  <SelectItem value="adult">Adult (18+)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="memEditExactAge" className="text-xs font-semibold">Exact Age</Label>
              <Input
                id="memEditExactAge"
                type="number"
                inputMode="numeric"
                min="0"
                max="130"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                placeholder="Years"
                disabled={saving}
                className="h-10 text-sm sm:text-xs rounded-xl tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none transition-[border-color,box-shadow,background-color] duration-150 ease-out"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="memEditGender" className="text-xs font-semibold">Gender</Label>
              <Select
                value={formData.gender}
                onValueChange={(val) => setFormData({ ...formData, gender: val })}
                disabled={saving}
              >
                <SelectTrigger id="memEditGender" className="h-10 text-sm sm:text-xs rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="text-xs">
                  <SelectItem value="male">{t("common.male") || "Male"}</SelectItem>
                  <SelectItem value="female">{t("common.female") || "Female"}</SelectItem>
                  <SelectItem value="other">{t("common.other") || "Other"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Relationship & Head of Family */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-muted/20 border border-border/40">
            <div className="space-y-1.5">
              <Label htmlFor="memEditRel" className="text-xs font-semibold">Relationship to Head</Label>
              <Select
                value={formData.relationshipToHead}
                onValueChange={(val) => setFormData({ ...formData, relationshipToHead: val })}
                disabled={saving}
              >
                <SelectTrigger id="memEditRel" className="h-10 text-sm sm:text-xs rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="text-xs">
                  <SelectItem value="self">Self (Household Head)</SelectItem>
                  <SelectItem value="spouse">Spouse</SelectItem>
                  <SelectItem value="child">Child / Dependent</SelectItem>
                  <SelectItem value="parent">Parent</SelectItem>
                  <SelectItem value="sibling">Sibling</SelectItem>
                  <SelectItem value="other">Other Relative</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1 sm:pt-4">
              <div className="space-y-0.5 min-w-0">
                <Label htmlFor="memEditIsHead" className="text-xs font-semibold cursor-pointer">
                  Designate Household Head
                </Label>
                <p className="text-[11px] text-muted-foreground leading-snug">Makes this member primary contact.</p>
              </div>
              <Switch
                id="memEditIsHead"
                checked={formData.isFamilyHead}
                onCheckedChange={(checked) =>
                  setFormData({
                    ...formData,
                    isFamilyHead: checked,
                    relationshipToHead: checked ? "self" : formData.relationshipToHead,
                  })
                }
                disabled={saving}
              />
            </div>
          </div>

          {/* Orphan Condition (Child/Teen) */}
          {formData.ageGroup !== "adult" && (
            <div className="p-3.5 rounded-2xl bg-blue-500/5 border border-blue-500/20 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <Label htmlFor="memEditOrphan" className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    Orphan Status
                  </Label>
                  <p className="text-[11px] text-muted-foreground">Mark if child has lost one or both parents.</p>
                </div>
                <Switch
                  id="memEditOrphan"
                  checked={formData.isOrphan}
                  onCheckedChange={(checked) =>
                    setFormData({
                      ...formData,
                      isOrphan: checked,
                      orphanType: checked ? formData.orphanType : "none",
                      memberClassification: checked ? "orphan" : "",
                    })
                  }
                  disabled={saving}
                />
              </div>

              {formData.isOrphan && (
                <div className="space-y-1.5 pt-1">
                  <Label htmlFor="memEditOrphanType" className="text-xs font-medium">Orphan Type</Label>
                  <Select
                    value={formData.orphanType}
                    onValueChange={(val) => setFormData({ ...formData, orphanType: val, memberClassification: "orphan" })}
                    disabled={saving}
                  >
                    <SelectTrigger id="memEditOrphanType" className="h-10 text-sm sm:text-xs rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="text-xs">
                      <SelectItem value="mother">Lost Mother</SelectItem>
                      <SelectItem value="father">Lost Father</SelectItem>
                      <SelectItem value="both">Lost Both Parents</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}

          {/* Adult Vulnerability Classification */}
          {formData.ageGroup === "adult" && (
            <div className="space-y-1.5">
              <Label htmlFor="memEditClass" className="text-xs font-semibold">Special Vulnerability Category</Label>
              <Select
                value={formData.memberClassification || "none"}
                onValueChange={(val) => setFormData({ ...formData, memberClassification: val === "none" ? "" : val })}
                disabled={saving}
              >
                <SelectTrigger id="memEditClass" className="h-10 text-sm sm:text-xs rounded-xl">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent className="text-xs">
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="disabled_disease">
                    <span className="flex items-center gap-2">
                      <Heart className="h-3.5 w-3.5 text-pink-500" /> Disabled / Chronic Disease
                    </span>
                  </SelectItem>
                  <SelectItem value="old_age">
                    <span className="flex items-center gap-2">
                      <Accessibility className="h-3.5 w-3.5 text-purple-500" /> Elderly Headed
                    </span>
                  </SelectItem>
                  <SelectItem value="single_mother">
                    <span className="flex items-center gap-2">
                      <Home className="h-3.5 w-3.5 text-amber-500" /> Single Mother
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Education & Health */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="memEditEdu" className="text-xs font-semibold">Education Level</Label>
              <Input
                id="memEditEdu"
                value={formData.educationStatus}
                onChange={(e) => setFormData({ ...formData, educationStatus: e.target.value })}
                placeholder="e.g. Primary, High School"
                disabled={saving}
                className="h-10 text-sm sm:text-xs rounded-xl transition-[border-color,box-shadow,background-color] duration-150 ease-out"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="memEditHealth" className="text-xs font-semibold">Health Condition</Label>
              <Input
                id="memEditHealth"
                value={formData.healthStatus}
                onChange={(e) => setFormData({ ...formData, healthStatus: e.target.value })}
                placeholder="e.g. Healthy, Diabetes"
                disabled={saving}
                className="h-10 text-sm sm:text-xs rounded-xl transition-[border-color,box-shadow,background-color] duration-150 ease-out"
              />
            </div>
          </div>

          {/* Occupation & Monthly Income */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="memEditOcc" className="text-xs font-semibold">Occupation</Label>
              <Input
                id="memEditOcc"
                value={formData.occupation}
                onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                placeholder="e.g. Day Laborer, Trader"
                disabled={saving}
                className="h-10 text-sm sm:text-xs rounded-xl transition-[border-color,box-shadow,background-color] duration-150 ease-out"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="memEditIncome" className="text-xs font-semibold">Monthly Income (ETB)</Label>
              <Input
                id="memEditIncome"
                type="number"
                inputMode="numeric"
                min="0"
                value={formData.monthlyIncome}
                onChange={(e) => setFormData({ ...formData, monthlyIncome: e.target.value })}
                placeholder="e.g. 3000"
                disabled={saving}
                className="h-10 text-sm sm:text-xs rounded-xl tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none transition-[border-color,box-shadow,background-color] duration-150 ease-out"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="memEditNotes" className="text-xs font-semibold">Caseworker Notes</Label>
            <Textarea
              id="memEditNotes"
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Internal notes regarding special care or schooling..."
              disabled={saving}
              className="text-sm sm:text-xs rounded-xl resize-none transition-[border-color,box-shadow,background-color] duration-150 ease-out"
            />
          </div>
        </form>
      );
    }

    // Default View Mode
    return (
      <div
        key="member-view"
        className="space-y-5 animate-in fade-in-0 duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
      >
        {/* Header Profile Card */}
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/25 border border-border/40">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-background/50 border border-border/50 flex items-center justify-center shrink-0 shadow-xs">
            {formData.photoUrl ? (
              <img src={formData.photoUrl} alt={formData.fullName} className="w-full h-full object-cover" />
            ) : (
              <User className="w-8 h-8 text-muted-foreground/40" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
                {formData.fullName}
              </h3>
              {formData.isFamilyHead && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-primary/15 text-primary px-2.5 py-0.5 rounded-full border border-primary/20">
                  <ShieldCheck className="w-3 h-3" />
                  Head of Family
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 capitalize flex items-center gap-2">
              <span>{formData.relationshipToHead === "self" ? "Household Head" : formData.relationshipToHead}</span>
              <span>•</span>
              <span>{formData.gender}</span>
              {formData.age && (
                <>
                  <span>•</span>
                  <span className="font-semibold text-foreground tabular-nums">{formData.age} years</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Tags Row */}
        <div className="flex flex-wrap gap-2">
          <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full border", ageBadgeConfig.cls)}>
            {ageBadgeConfig.label}
          </span>
          {formData.isOrphan && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full border text-rose-500 bg-rose-500/10 border-rose-500/20">
              Orphan ({formData.orphanType})
            </span>
          )}
          {formData.memberClassification && (
            <FamilyClassificationBadge classification={formData.memberClassification} t={t} />
          )}
        </div>

        {/* Socio-Economic Grid */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-background/30 border border-border/40 space-y-1">
            <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
              <GraduationCap className="w-3.5 h-3.5 text-primary" />
              Education
            </span>
            <p className="font-semibold text-foreground truncate">
              {formData.educationStatus || "Not recorded"}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-background/30 border border-border/40 space-y-1">
            <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
              <Activity className="w-3.5 h-3.5 text-pink-500" />
              Health Status
            </span>
            <p className="font-semibold text-foreground truncate capitalize">
              {formData.healthStatus || "Healthy"}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-background/30 border border-border/40 space-y-1">
            <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
              <Briefcase className="w-3.5 h-3.5 text-primary" />
              Occupation
            </span>
            <p className="font-semibold text-foreground truncate">
              {formData.occupation || "Unemployed / Dependent"}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-background/30 border border-border/40 space-y-1">
            <span className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
              <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
              Monthly Income
            </span>
            <p className="font-semibold text-foreground truncate tabular-nums">
              {formData.monthlyIncome ? `${Number(formData.monthlyIncome).toLocaleString()} ETB` : "0 ETB"}
            </p>
          </div>
        </div>

        {/* Notes */}
        {formData.notes && (
          <div className="p-3 rounded-xl bg-background/30 border border-border/40 space-y-1 text-xs">
            <span className="text-muted-foreground text-[11px]">Caseworker Notes</span>
            <p className="text-foreground leading-relaxed whitespace-pre-wrap">{formData.notes}</p>
          </div>
        )}
      </div>
    );
  };

  const renderFooter = () => {
    if (mode === "edit") {
      return (
        <div
          key="footer-edit"
          className="shrink-0 flex items-center justify-end gap-2.5 border-t border-border/40 bg-card/95 px-5 sm:px-6 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:py-4"
        >
          <Button
            key="cancel"
            type="button"
            variant="plain"
            onClick={() => {
              setMode("view");
              setValidationError(null);
            }}
            disabled={saving}
            className="form-btn-cancel h-10 sm:h-9 px-4 rounded-xl text-xs font-medium touch-manipulation"
          >
            Cancel
          </Button>
          <Button
            key="save"
            type="submit"
            form="member-edit-form"
            variant="plain"
            disabled={saving}
            className="form-btn-primary h-10 sm:h-9 px-4 rounded-xl text-xs font-semibold touch-manipulation"
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5 mr-1.5" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      );
    }

    return (
      <div
        key="footer-view"
        className="shrink-0 flex items-center justify-between gap-2.5 border-t border-border/40 bg-card/95 px-5 sm:px-6 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:py-4"
      >
        <Button
          key="close"
          type="button"
          variant="plain"
          size="sm"
          onClick={() => onOpenChange(false)}
          className="form-btn-ghost h-10 sm:h-9 px-3.5 rounded-xl text-xs touch-manipulation"
        >
          Close
        </Button>

        {canEdit && (
          <Button
            key="edit"
            type="button"
            variant="plain"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              setMode("edit");
            }}
            className="form-btn-primary h-10 sm:h-9 px-4 rounded-xl text-xs font-semibold touch-manipulation"
          >
            <Edit2 className="w-3.5 h-3.5 mr-1.5" />
            Edit Member
          </Button>
        )}
      </div>
    );
  };

  // Mobile Bottom Sheet
  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl border-t border-border/60 p-0 max-h-[92svh] flex flex-col overflow-hidden [&>button]:hidden"
          data-lenis-prevent
        >
          <SheetHandle onClose={() => onOpenChange(false)} />
          <SheetHeader className="shrink-0 text-left px-5 pt-1 pb-3 border-b border-border/40">
            <SheetTitle className="text-base font-bold">
              {mode === "edit" ? "Edit Household Member" : "Member Profile"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              {mode === "edit" ? "Update member socio-economic record." : "Household demographic and support details."}
            </SheetDescription>
          </SheetHeader>
          <div
            data-lenis-prevent
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {renderBody()}
          </div>
          {renderFooter()}
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop Centered Dialog
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-lenis-prevent
        className="max-w-lg w-[calc(100vw-2rem)] p-0 gap-0 rounded-2xl border-border/60 bg-card/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden max-h-[min(88dvh,760px)]"
      >
        <DialogHeader className="shrink-0 text-left px-6 pt-5 pb-3.5 border-b border-border/40">
          <DialogTitle className="text-lg font-bold tracking-tight">
            {mode === "edit" ? "Edit Household Member" : "Member Profile"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {mode === "edit" ? "Update member socio-economic record." : "Household demographic and welfare assessment details."}
          </DialogDescription>
        </DialogHeader>
        <div
          data-lenis-prevent
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {renderBody()}
        </div>
        {renderFooter()}
      </DialogContent>
    </Dialog>
  );
};

export default MemberProfileModal;