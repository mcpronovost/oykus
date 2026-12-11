import "@/assets/styles/pages/_settings.scss";
import type { TypeSpaceMember, TypeAssignableSpaceRole } from "@/services/api";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IconAt, IconTrash, IconCheck, IconMinus } from "@tabler/icons-react";
import {
  addSpaceMember,
  ApiError,
  listSpaceMembers,
  queryKeys,
  removeSpaceMember,
  updateSpaceMember,
} from "@/services/api";
import { useAuth } from "@/services/auth";
import { useRouter } from "@/services/router";
import { useTranslation } from "@/services/translation";
import { OykAlert, OykAvatar, OykButton, OykCard, OykForm, OykGrid, OykHeading, OykLink, OykTable } from "@/components/ui";

const ROLE_LABELS: Record<TypeSpaceMember["role"], string> = {
  OWNER: "Owner",
  MANAGER: "Manager",
  EDITOR: "Editor",
  COLLABORATOR: "Collaborator",
  GUEST: "Guest",
};

function MembersCard({ spaceId, ownerId }: { spaceId: string; ownerId: string }) {
  const { n } = useRouter();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const queryKey = queryKeys.spaces.members(spaceId);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey,
    queryFn: ({ signal }) => listSpaceMembers(spaceId, signal),
  });
  const [slug, setSlug] = useState("");
  const [inviteRole, setInviteRole] = useState<TypeAssignableSpaceRole>("GUEST");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const roles = data?.assignableRoles ?? [];
  const roleOptions = roles.map((role) => ({ label: t(ROLE_LABELS[role]), value: role }));
  const selectedInviteRole = roles.includes(inviteRole) ? inviteRole : "GUEST";

  async function saveMember(save: () => Promise<void>, fallback: string, inviting = false) {
    setIsSaving(true);
    setError("");
    try {
      await save();
      if (inviting) setSlug("");
      await queryClient.invalidateQueries({ queryKey, exact: true });
    } catch (cause) {
      if (inviting && cause instanceof ApiError) {
        if (cause.status === 404) {
          setError("settings.members.userNotFound");
          return;
        }
        if (cause.status === 409 && cause.fields?.slug) {
          setError("settings.members.alreadyMember");
          return;
        }
        if (cause.fields?.slug) {
          setError("settings.members.invalidSlug");
          return;
        }
      }
      setError(fallback);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <OykCard>
      <OykHeading title={data ? `${t("Members")} · ${data.members.length}` : t("Members")} variant="card" />
      {isPending && <div role="status">{t("settings.members.loading")}</div>}
      {isError && (
        <OykAlert message={t("settings.members.loadError")} color="danger" variant="ghost" role="alert">
          <OykButton label={t("settings.members.retry")} onClick={() => void refetch()} />
        </OykAlert>
      )}
      {data && !isError && (
        <>
          <div className="oyk-page-settings-members-list">
            {data.members.map((member) => {
              const isSpaceOwner = member.id === ownerId;
              const canRemove = data.isOwner && !isSpaceOwner;
              const canEdit = canRemove || (!isSpaceOwner && roles.some((role) => role === member.role));
              const roleLabel = t(ROLE_LABELS[member.role]);

              return (
                <div key={member.id} className="oyk-page-settings-members-list-item">
                  <OykAvatar
                    src={member.avatar}
                    alt={member.name}
                    size={32}
                    shape="square"
                    className="oyk-page-settings-members-list-avatar"
                    clickable
                    onClick={() => n("users-profile", { slug: member.slug })}
                  />
                  <div className="oyk-page-settings-members-list-info">
                    <OykLink routeName="users-profile" routeParams={{ slug: member.slug }} className="oyk-page-settings-members-list-info-name">{member.name}</OykLink>
                    <div className="oyk-page-settings-members-list-info-slug">@{member.slug}</div>
                  </div>
                  {canEdit ? (
                    <div className="oyk-page-settings-members-list-actions">
                      <div className="oyk-page-settings-members-list-actions-field">
                        <OykForm.Field
                          name={`role-${member.id}`}
                          label={t("settings.members.memberRole", undefined, { name: member.name })}
                          hideLabel
                          type="select"
                          value={member.role}
                          placeholder={roleLabel}
                          options={roleOptions}
                          disabled={isSaving}
                          onChange={(value) => {
                            const role = roles.find((option) => option === value);
                            if (role && role !== member.role) {
                              void saveMember(
                                () => updateSpaceMember(spaceId, member.id, role),
                                "settings.members.updateError",
                              );
                            }
                          }}
                        />
                      </div>
                      {canRemove && (
                        <OykButton
                          aria-label={t("settings.members.removeMember", undefined, { name: member.name })}
                          start={IconTrash}
                          variant="pill"
                          color="danger"
                          shrink
                          disabled={isSaving}
                          onClick={() =>
                            void saveMember(() => removeSpaceMember(spaceId, member.id), "settings.members.removeError")
                          }
                        />
                      )}
                    </div>
                  ) : (
                    <div className="oyk-page-settings-members-list-role">{roleLabel}</div>
                  )}
                </div>
              );
            })}
          </div>
          {error && <OykAlert message={t(error)} color="danger" variant="ghost" role="alert" />}
          {roles.length > 0 && (
            <OykForm
              loading={isSaving}
              onSubmit={() => {
                if (slug.trim()) {
                  void saveMember(
                    () => addSpaceMember(spaceId, slug, selectedInviteRole),
                    "settings.members.inviteError",
                    true,
                  );
                }
              }}
            >
              <OykGrid nop>
                <OykGrid.Row nopb>
                  <OykGrid.Col size={{ xs: 24, sm: 12, md: 16 }}>
                    <OykForm.Field
                      name="slug"
                      label={t("settings.members.identifier")}
                      hideLabel
                      type="text"
                      placeholder={t("settings.members.identifierPlaceholder")}
                      start={IconAt}
                      value={slug}
                      onChange={(value) => setSlug(String(value))}
                      required
                      disabled={isSaving}
                    />
                  </OykGrid.Col>
                  <OykGrid.Col size={{ xs: 24, sm: 6, md: 4 }}>
                    <OykForm.Field
                      name="invite-role"
                      label={t("settings.members.inviteRole")}
                      hideLabel
                      type="select"
                      value={selectedInviteRole}
                      options={roleOptions}
                      onChange={(value) => {
                        const role = roles.find((option) => option === value);
                        if (role) setInviteRole(role);
                      }}
                      disabled={isSaving}
                    />
                  </OykGrid.Col>
                  <OykGrid.Col size={{ xs: 24, sm: 6, md: 4 }}>
                    <OykButton
                      type="submit"
                      label={t("settings.members.invite")}
                      variant="ghost"
                      color="accent"
                      grow
                      disabled={isSaving || !slug.trim()}
                    />
                  </OykGrid.Col>
                </OykGrid.Row>
              </OykGrid>
            </OykForm>
          )}
        </>
      )}
    </OykCard>
  );
}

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
        <OykGrid.Row>
          <OykGrid.Col>
            <MembersCard key={`${user.id}:${spaceId}`} spaceId={spaceId} ownerId={space.ownerId} />
          </OykGrid.Col>
          <OykGrid.Col>
            <OykCard>
              <OykHeading title={t("Roles & Permissions")} variant="card" />
              <OykTable size="sm">
                <OykTable.Head
                  cols={["", t("Owner"), t("Manager"), t("Editor"), t("Collaborator"), t("Guest")]}
                  justify="center"
                />
                <OykTable.Body justifyFirst="start" justify="center">
                  <OykTable.Row cols={[t("Edit Space"), ALLOW, ALLOW, DENY, DENY, DENY]} />
                  <OykTable.Row cols={[t("Delete Space"), ALLOW, DENY, DENY, DENY, DENY]} />
                  <OykTable.Row cols={[t("Add Space Members"), ALLOW, ALLOW, DENY, DENY, DENY]} />
                  <OykTable.Row cols={[t("Edit Space Members"), ALLOW, ALLOW, DENY, DENY, DENY]} />
                  <OykTable.Row cols={[t("Delete Space Members"), ALLOW, DENY, DENY, DENY, DENY]} />
                </OykTable.Body>
                <OykTable.Body justifyFirst="start" justify="center">
                  <OykTable.Row>
                    <OykTable.Cell colspan={6} divider>
                      {t("Encyclopedia")}
                    </OykTable.Cell>
                  </OykTable.Row>
                  <OykTable.Row cols={[t("View Encyclopedia"), ALLOW, ALLOW, ALLOW, ALLOW, ALLOW]} />
                  <OykTable.Row cols={[t("Create Encyclopedia entries"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]} />
                  <OykTable.Row cols={[t("Edit own Encyclopedia entries"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]} />
                  <OykTable.Row cols={[t("Edit any Encyclopedia entries"), ALLOW, ALLOW, ALLOW, DENY, DENY]} />
                  <OykTable.Row cols={[t("Delete own Encyclopedia entries"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]} />
                  <OykTable.Row cols={[t("Delete any Encyclopedia entries"), ALLOW, ALLOW, DENY, DENY, DENY]} />
                </OykTable.Body>
                <OykTable.Body justifyFirst="start" justify="center">
                  <OykTable.Row>
                    <OykTable.Cell colspan={6} divider>
                      {t("Notes")}
                    </OykTable.Cell>
                  </OykTable.Row>
                  <OykTable.Row cols={[t("View Notes"), ALLOW, ALLOW, ALLOW, ALLOW, ALLOW]} />
                  <OykTable.Row cols={[t("Create notes"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]} />
                  <OykTable.Row cols={[t("Edit own notes"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]} />
                  <OykTable.Row cols={[t("Edit any notes"), ALLOW, ALLOW, ALLOW, DENY, DENY]} />
                  <OykTable.Row cols={[t("Delete own notes"), ALLOW, ALLOW, ALLOW, ALLOW, DENY]} />
                  <OykTable.Row cols={[t("Delete any notes"), ALLOW, ALLOW, DENY, DENY, DENY]} />
                </OykTable.Body>
              </OykTable>
            </OykCard>
          </OykGrid.Col>
        </OykGrid.Row>
      </OykGrid>
    </div>
  );
}
