import type { TypeSpaceLog } from "@/services/api";
import type { TypeTranslateFn } from "@/services/translation/types";
import { useQuery } from "@tanstack/react-query";
import { oykClass, oykTimeAgo } from "@/utils";
import { listSpaceLogs, queryKeys } from "@/services/api";
import { useTranslation } from "@/services/translation";
import { OykHeatmap } from "@/components/common";
import { OykButton, OykCard, OykDivider, OykHeading } from "@/components/ui";

function getActivityText({ action, details }: TypeSpaceLog, t: TypeTranslateFn) {
  const actionKey = `activity.action.${action}`;
  const topicKey = `activity.encyclopedia.${details?.topic}`;
  const translatedTopic = t(topicKey);
  const label = t(actionKey, undefined, {
    kind: translatedTopic === topicKey ? t("activity.encyclopedia.entry") : translatedTopic,
    title: details?.title ?? t("activity.untitled"),
  });
  return label === actionKey ? t("activity.action.unknown") : label;
}

type SpaceActivityCardProps = {
  spaceId: string;
  timezone: string;
};

export default function OykSpaceActivityCard({ spaceId, timezone }: SpaceActivityCardProps) {
  const { lang, t } = useTranslation();
  const { data: logs, isPending, isError, refetch } = useQuery({
    queryKey: queryKeys.spaces.logs(spaceId),
    queryFn: ({ signal }) => listSpaceLogs(spaceId, signal),
    refetchOnMount: "always",
  });

  return (
    <OykCard>
      <section className="oyk-page-dashboard-activity">
        <OykHeading title={t("activity.recent")} tag="h2" variant="card" />
        <OykHeatmap data={logs?.map((log) => ({ date: log.createdAt, total: 1 }))} />
        <OykDivider />
        {logs?.length ? (
          <ul className="oyk-page-dashboard-activity-list">
            {logs.map((log) => (
              <li key={log.id} className="oyk-page-dashboard-activity-item">
                <div className={oykClass("oyk-page-dashboard-activity-item-flag", `oyk-flag-${log.action}`)}></div>
                <div className="oyk-page-dashboard-activity-item-content">
                  <p className="oyk-page-dashboard-activity-action">{getActivityText(log, t)}</p>
                  <div className="oyk-page-dashboard-activity-meta">
                    <span>{log.userName ?? t("activity.unknownUser")}</span>
                    <time dateTime={log.createdAt}>{oykTimeAgo(log.createdAt, lang, timezone)}</time>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : isPending ? (
          <p role="status">{t("activity.loading")}</p>
        ) : isError ? (
          <div role="status">
            <p>{t("activity.loadError")}</p>
            <OykButton label={t("activity.retry")} size="sm" onClick={() => void refetch()} />
          </div>
        ) : (
          <p>{t("activity.empty")}</p>
        )}
      </section>
    </OykCard>
  );
}
