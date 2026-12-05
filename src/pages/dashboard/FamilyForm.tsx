import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users, UserCheck } from "lucide-react";
import ComprehensiveFamilyForm from "./components/ComprehensiveFamilyForm";
import ComprehensiveFamilyEditForm from "./components/ComprehensiveFamilyEditForm";

const FamilyForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isEditMode = Boolean(id);

  return (
    <div className="w-full min-h-full pt-4 pb-0 sm:py-6 px-4 sm:px-6 lg:px-8 space-y-6 max-w-5xl mx-auto">
      {/* Top Header Card with Glassmorphic Accent */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 sm:p-5 rounded-2xl border border-border/60 dark:border-border/40 bg-card/75 dark:bg-card/60 backdrop-blur-xl shadow-sm">
        <div className="flex items-center gap-3.5 min-w-0">
          <Button
            type="button"
            variant="plain"
            size="icon"
            onClick={() =>
              navigate(isEditMode ? `/dashboard/families/${id}` : "/dashboard/families")
            }
            className="form-btn-cancel h-9 w-9 rounded-xl flex-shrink-0"
            aria-label="Back to families list"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              {isEditMode ? (
                <>
                  <UserCheck className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="truncate">{t("familyForm.editFamily") || "Edit Family"}</span>
                </>
              ) : (
                <>
                  <Users className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="truncate">{t("familyForm.registerNew") || "Register New Family"}</span>
                </>
              )}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 line-clamp-2 sm:line-clamp-1">
              {isEditMode
                ? "Update household records, document uploads, and member statuses."
                : "Register a family and all living household members in one intake."}
            </p>
          </div>
        </div>
      </div>

      {/* Embedded Form Body */}
      {isEditMode && id ? (
        <ComprehensiveFamilyEditForm familyId={id} />
      ) : (
        <ComprehensiveFamilyForm />
      )}
    </div>
  );
};

export default FamilyForm;
