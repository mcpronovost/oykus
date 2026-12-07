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

  const ALLOW = <IconCheck color="var(--oyk-c-accent)" />;
  const DENY = <IconMinus color="var(--oyk-card-fg-muted)" />;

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
              cols={["", t("Owner"), t("Manager"), t("Editor"), t("Collaborator"), t("Guest")]}
              justify="center"
            />
            <OykTable.Body justifyFirst="start" justify="center">
              <OykTable.Row
                cols={[t("Edit Space"), ALLOW, ALLOW, DENY, DENY, DENY]}
              />
              <OykTable.Row
                cols={[t("Delete Space"), ALLOW, DENY, DENY, DENY, DENY]}
              />
              <OykTable.Row
                cols={[t("Add Space Members"), ALLOW, ALLOW, DENY, DENY, DENY]}
              />
              <OykTable.Row
                cols={[t("Edit Space Members"), ALLOW, ALLOW, DENY, DENY, DENY]}
              />
              <OykTable.Row
                cols={[t("Delete Space Members"), ALLOW, ALLOW, DENY, DENY, DENY]}
              />
            </OykTable.Body>
            <OykTable.Body justifyFirst="start" justify="center">
              <OykTable.Row>
                <OykTable.Cell colspan={6} divider>
                  {t("Encyclopedia")}
                </OykTable.Cell>
              </OykTable.Row>
              <OykTable.Row
                cols={[t("View Encyclopedia"), ALLOW, ALLOW, ALLOW, ALLOW, ALLOW]}
              />
              <OykTable.Row
                cols={[t("Create Encyclopedia entries"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]}
              />
              <OykTable.Row
                cols={[t("Edit own Encyclopedia entries"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]}
              />
              <OykTable.Row
                cols={[t("Edit any Encyclopedia entries"), ALLOW, ALLOW, ALLOW, DENY, DENY]}
              />
              <OykTable.Row
                cols={[t("Delete own Encyclopedia entries"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]}
              />
              <OykTable.Row
                cols={[t("Delete any Encyclopedia entries"), ALLOW, ALLOW, DENY, DENY, DENY]}
              />
            </OykTable.Body>
            <OykTable.Body justifyFirst="start" justify="center">
              <OykTable.Row>
                <OykTable.Cell colspan={6} divider>
                  {t("Notes")}
                </OykTable.Cell>
              </OykTable.Row>
              <OykTable.Row
                cols={[t("View Notes"), ALLOW, ALLOW, ALLOW, ALLOW, ALLOW]}
              />
              <OykTable.Row
                cols={[t("Create notes"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]}
              />
              <OykTable.Row
                cols={[t("Edit own notes"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]}
              />
              <OykTable.Row
                cols={[t("Edit any notes"), ALLOW, ALLOW, ALLOW, DENY, DENY]}
              />
              <OykTable.Row
                cols={[t("Delete own notes"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]}
              />
              <OykTable.Row
                cols={[t("Delete any notes"), ALLOW, ALLOW, DENY, DENY, DENY]}
              />
            </OykTable.Body>
          </OykTable>
        </OykCard>
      </OykGrid>
    </div>
  );
}
