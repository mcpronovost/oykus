import { IconCheck, IconMinus } from "@tabler/icons-react";
import { useAuth } from "@/services/auth";
import { useTranslation } from "@/services/translation";
import { OykCard, OykGrid, OykHeading, OykTable } from "@/components/ui";

export default function OykSettingsMembers() {
  const { user } = useAuth();
  const { t } = useTranslation();

  const space = user?.currentSpace ?? null;
  const spaceId = space?.id ?? null;
  const isOwner = Boolean(user && space && user.id === space.ownerId);

  if (!user || !space || !spaceId) return null;

  return (
    <div className="oyk-page-settings-members">
      <OykGrid>
        <OykHeading suptitle={space.name} title={t("Members")} />
      </OykGrid>
      <OykGrid>
        <OykCard>
          <OykHeading title={t("Roles & Permissions")} variant="card" />
          <OykTable size="sm">
            <OykTable.Head cols={["", t("Owner"), t("Administrator"), t("Moderator"), t("Member"), t("Viewer")]}>
              <td>&nbsp;</td>
              <th>{t("Owner")}</th>
              <th>{t("Administrator")}</th>
              <th>{t("Moderator")}</th>
              <th>{t("Member")}</th>
              <th>{t("Viewer")}</th>
            </OykTable.Head>
            <OykTable.Body>
              <tr className="oyk-table-row">
                <OykTable.Cell>{t("View Encyclopedia")}</OykTable.Cell>
                <OykTable.Cell>{isOwner ? <IconCheck color="var(--oyk-c-accent)" /> : <IconMinus />}</OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
              </tr>
              <tr className="oyk-table-row">
                <OykTable.Cell>
                  {t("Create Encyclopedia entries")}
                  <br />
                  Lorem ipsum
                </OykTable.Cell>
                <OykTable.Cell>{isOwner ? <IconCheck color="var(--oyk-c-accent)" /> : <IconMinus />}</OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
              </tr>
              <tr className="oyk-table-row">
                <OykTable.Cell>{t("Edit Encyclopedia entries")}</OykTable.Cell>
                <OykTable.Cell>{isOwner ? <IconCheck color="var(--oyk-c-accent)" /> : <IconMinus />}</OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
              </tr>
              <tr className="oyk-table-row">
                <OykTable.Cell>{t("Delete Encyclopedia entries")}</OykTable.Cell>
                <OykTable.Cell>{isOwner ? <IconCheck color="var(--oyk-c-accent)" /> : <IconMinus />}</OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
                <OykTable.Cell>
                  <IconMinus color="var(--oyk-card-fg-muted)" />
                </OykTable.Cell>
              </tr>
            </OykTable.Body>
          </OykTable>
        </OykCard>
      </OykGrid>
    </div>
  );
}
