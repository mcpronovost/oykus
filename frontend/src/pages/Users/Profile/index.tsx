import "@/assets/styles/pages/_user-profile.scss";
import { useQuery } from "@tanstack/react-query";
import { IconArrowLeft, IconCalendar, IconPencil, IconUserOff } from "@tabler/icons-react";
import { OykBanner, OykButton, OykCard, OykHeading, OykResult } from "@/components/ui";
import { ApiError, getUserProfile, queryKeys } from "@/services/api";
import { useAuth } from "@/services/auth";
import { useRouter } from "@/services/router";
import { useTranslation } from "@/services/translation";
import { oykDateTimeFormatter } from "@/utils";

export default function OykUsersProfile() {
  const { params } = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const { lang, t, tNode } = useTranslation();
  const userId = params.id?.toLowerCase() ?? "";
  const { data: profile, error, isPending, isFetching, refetch } = useQuery({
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
          <OykBanner
            className="oyk-page-user-profile-banner"
            size={272}
            coverSrc={profile.cover}
            coverAlt=""
            coverSize={216}
            avatarSrc={profile.avatar}
            avatarAlt={profile.name}
            avatarSize={108}
            avatarTop={158}
          />
        </div>
        <div className="oyk-page-user-profile-details">
          <OykHeading
            className="oyk-page-user-profile-heading"
            title={profile.name}
            actions={user?.id === profile.id && (
              <OykButton label={t("profile.edit")} start={IconPencil} routeName="account" />
            )}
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
    <main className="oyk-page-user-profile">
      {!isAuthLoading && !user && (
        <div className="oyk-page-user-profile-nav">
          <OykButton label={t("profile.home")} start={IconArrowLeft} routeName="home" variant="ghost" />
        </div>
      )}
      {content}
    </main>
  );
}
