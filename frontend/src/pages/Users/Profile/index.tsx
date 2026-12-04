import "@/assets/styles/pages/_user-profile.scss";
import { useQuery } from "@tanstack/react-query";
import { IconCalendar, IconPencil, IconUserOff } from "@tabler/icons-react";
import { oykDateTimeFormatter } from "@/utils";
import { ApiError, getUserProfile, queryKeys } from "@/services/api";
import { useAuth } from "@/services/auth";
import { useRouter } from "@/services/router";
import { useTranslation } from "@/services/translation";
import { OykBanner, OykButton, OykCard, OykGrid, OykHeading, OykResult } from "@/components/ui";
import { OykCoreLoading } from "@/components/core";

export default function OykUsersProfile() {
  const { user, isLoading } = useAuth();
  const { params } = useRouter();
  const { lang, t, tNode } = useTranslation();

  const userId = params.id?.toLowerCase() ?? "";
  const {
    data: profile,
    error,
    isPending,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.user.profile(userId),
    queryFn: ({ signal }) => getUserProfile(userId, signal),
  });

  let content;

  if (isPending) {
    content = <OykResult title={t("profile.loading")} role="status" variant="ghost" />;
  } else if (error instanceof ApiError && error.status === 404) {
    content = <OykResult title={t("profile.notFound")} icon={IconUserOff} variant="ghost" />;
  } else if (!profile) {
    content = (
      <OykResult title={t("profile.loadError")} color="danger" variant="ghost">
        <OykButton
          label={t("Try again")}
          color="accent"
          loading={isFetching}
          disabled={isFetching}
          onClick={() => void refetch()}
        />
      </OykResult>
    );
  } else {
    const joinedDate = oykDateTimeFormatter(lang, "UTC", "date").format(new Date(profile.createdAt));

    content = (
      <OykCard nop>
        <div aria-hidden="true">
          <OykBanner coverSrc={profile.cover} coverAlt="" avatarSrc={profile.avatar} avatarAlt={profile.name} />
        </div>
        <div className="oyk-page-user-profile-details">
          <OykHeading
            className="oyk-page-user-profile-heading"
            title={profile.name}
            actions={
              user?.id === profile.id && <OykButton label={t("profile.edit")} start={IconPencil} routeName="account" />
            }
          />
          <p className="oyk-page-user-profile-joined">
            <IconCalendar size={17} stroke={1.5} aria-hidden="true" />
            <span>
              {tNode("profile.memberSince", undefined, {
                date: <time dateTime={profile.createdAt}>{joinedDate}</time>,
              })}
            </span>
          </p>
        </div>
      </OykCard>
    );
  }

  return (
    <div className="oyk-page-users-profile">
      {isPending || isLoading ? (
        <OykCoreLoading />
      ) : (
        <OykGrid>
          <OykGrid.Row>
            <OykGrid.Col>
              <OykCard nop>
                <OykBanner
                  coverSrc={profile?.cover}
                  coverAlt=""
                  avatarSrc={profile?.avatar}
                  avatarAlt={profile?.name}
                />
                <header className="oyk-page-user-profile-header">
                  <h1 className="oyk-page-user-profile-header-name">{profile?.name}</h1>
                </header>
              </OykCard>
            </OykGrid.Col>
          </OykGrid.Row>
        </OykGrid>
      )}
    </div>
  );
}
