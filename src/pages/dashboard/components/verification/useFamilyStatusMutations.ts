import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Family } from "@/types/api";
import { familyApi } from "@/services/api.service";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

/**
 * Builds a safe payload for reverting a family to "pending" status
 * while strictly retaining all existing familyClassification and member classifications.
 */
export function buildPendingPayload(family: Family): Partial<Family> {
  const existingClasses = Array.isArray(family.familyClassification)
    ? family.familyClassification
    : [];

  const membersPayload = (family.members || []).map((m: any) => ({
    fullName: m.fullName,
    gender: m.gender || undefined,
    ageGroup: m.ageGroup,
    beneficiaryType: m.beneficiaryType || (m.ageGroup === "adult" ? "adult" : "child"),
    photoUrl: m.photoUrl || undefined,
    isOrphan: m.isOrphan || false,
    orphanType: m.orphanType || "none",
    memberClassification: m.memberClassification || null,
  }));

  return {
    isVerified: false,
    registrationStatus: "pending",
    familyClassification: existingClasses,
    members: membersPayload,
  };
}

export function useFamilyStatusMutations() {
  const { toast } = useToast();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const invalidateFamilyQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["families"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] });
  }, [queryClient]);

  const revertToPending = useCallback(
    async (family: Family): Promise<boolean> => {
      try {
        const payload = buildPendingPayload(family);
        await familyApi.update(family._id, payload);

        toast({
          title: t("common.success") || "Status Updated",
          description: `Family status returned to Pending. Classifications preserved.`,
        });

        invalidateFamilyQueries();
        return true;
      } catch (err: any) {
        toast({
          title: t("common.error") || "Error",
          description: err?.response?.data?.message || "Could not change status to pending",
          variant: "destructive",
        });
        return false;
      }
    },
    [toast, t, invalidateFamilyQueries]
  );

  const batchRevertToPending = useCallback(
    async (families: Family[]): Promise<boolean> => {
      if (families.length === 0) return true;

      try {
        await Promise.all(
          families.map((fam) => {
            const payload = buildPendingPayload(fam);
            return familyApi.update(fam._id, payload);
          })
        );

        toast({
          title: t("common.success") || "Success",
          description: `Marked ${families.length} families as Pending. Classifications preserved.`,
        });

        invalidateFamilyQueries();
        return true;
      } catch (err: any) {
        toast({
          title: t("common.error") || "Error",
          description: err?.response?.data?.message || "Bulk update failed",
          variant: "destructive",
        });
        return false;
      }
    },
    [toast, t, invalidateFamilyQueries]
  );

  return {
    revertToPending,
    batchRevertToPending,
    invalidateFamilyQueries,
  };
}
