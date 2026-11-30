import { useTranslation } from "react-i18next";

import { Badge } from "../../components/ui/Badge";
import type { IconName } from "../../components/ui/Icon";
import type { Tone } from "../../theme/tokens";
import type { DocumentStatus } from "./api";

const LOOK: Record<DocumentStatus, { tone: Tone; icon?: IconName }> = {
  UPLOADED: { tone: "primary" },
  QUEUED: { tone: "primary" },
  PROCESSING: { tone: "primary" },
  READY: { tone: "success", icon: "check" },
  FAILED: { tone: "danger", icon: "alert" },
  PAUSED_QUOTA: { tone: "warning", icon: "clock" },
  DELETING: { tone: "neutral" },
};

export function StatusBadge({ status }: { status: DocumentStatus }) {
  const { t } = useTranslation();
  const { tone, icon } = LOOK[status];
  return (
    <Badge
      label={t(`documents.status.${status}`)}
      tone={tone}
      {...(icon ? { icon } : {})}
    />
  );
}
