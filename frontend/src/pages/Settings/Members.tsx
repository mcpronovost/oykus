import { IconCheck, IconMinus } from "@tabler/icons-react";
import { useAuth } from "@/services/auth";
import { useTranslation } from "@/services/translation";
import { OykCard, OykGrid, OykHeading, OykTable } from "@/components/ui";

export default function OykSettingsMembers() {
  const { user } = useAuth();
  const { t } = useTranslation();

  const space = user?.currentSpace ?? null;
  const spaceId = space?.id ?? null;

  if (!user || !space || !spaceId) return null;

  const isOwner = user.id === space.ownerId;
  const grantedPerm = <IconCheck color="var(--oyk-c-accent)" />;
  const deniedPerm = <IconMinus color="var(--oyk-card-fg-muted)" />;

  const roleColumns = [isOwner ? grantedPerm : deniedPerm, deniedPerm, deniedPerm, deniedPerm, deniedPerm] as const;

  return (
    <div className="oyk-page-settings-members">
      <OykGrid>
        <OykHeading suptitle={space.name} title={t("Members")} />
      </OykGrid>
      <OykGrid>
        <OykCard>
          <OykHeading title={t("Roles & Permissions")} variant="card" />
          <OykTable size="sm">
            <OykTable.Head
              cols={["", t("Owner"), t("Editor"), t("Moderator"), t("Member"), t("Viewer")]}
              justify="center"
            />
            <OykTable.Body justifyFirst="start" justify="center">
              <OykTable.Row
                cols={[t("View Encyclopedia"), ...roleColumns]}
              />
              <OykTable.Row
                cols={[t("Create Encyclopedia entries"), ...roleColumns]}
              />
              <OykTable.Row
                cols={[t("Edit Encyclopedia entries"), ...roleColumns]}
              />
              <OykTable.Row
                cols={[t("Delete Encyclopedia entries"), ...roleColumns]}
              />
            </OykTable.Body>
          </OykTable>
        </OykCard>
      </OykGrid>
    </div>
  );
}
