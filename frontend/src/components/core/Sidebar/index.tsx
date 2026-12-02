import {
  IconLayoutGrid,
  IconBooks,
  IconNote,
  IconPlus,
  IconComponents,
  IconSettings,
} from "@tabler/icons-react";
import { useAuth } from "@/services/auth";
import { useTranslation } from "@/services/translation";
import {
  OykScrollbar,
  OykSpacer,
} from "@/components/ui";
import OykCoreSidebarNavLink from "./NavLink";

export default function OykCoreSidebar() {
  const { isAuth, user } = useAuth();
  const { t } = useTranslation();
  const featuresLocked =
    !user?.currentSpace || user.currentSpace.isActive === false;

  if (!isAuth) return null;

  return (
    <div className="oyk-core-sidebar">
      <OykScrollbar flex>
        <nav className="oyk-core-sidebar-nav">
          <ul className="oyk-core-sidebar-nav-list" aria-label={t("Tools")}>
            <OykCoreSidebarNavLink
              routeName="dashboard"
              label={t("menu.dashboard")}
              icon={IconLayoutGrid}
            />
            <OykCoreSidebarNavLink
              routeName="encyclopedia"
              label={t("menu.encyclopedia")}
              icon={IconBooks}
              disabled={featuresLocked}
            />
            <OykCoreSidebarNavLink
              routeName="notes"
              label={t("menu.notes")}
              icon={IconNote}
              disabled={featuresLocked}
            />
          </ul>
          <ul className="oyk-core-sidebar-nav-list" aria-label={t("Plugins")}>
            <OykCoreSidebarNavLink
              label={t("menu.addplugins")}
              icon={IconPlus}
              size="sm"
            />
          </ul>
          <OykSpacer />
          <ul
            className="oyk-core-sidebar-nav-list"
            aria-label={t("Preferences")}
          >
            <OykCoreSidebarNavLink
              routeName="dev-components"
              label={t("menu.dev")}
              icon={IconComponents}
            />
            <OykCoreSidebarNavLink
              routeName="settings"
              label={t("menu.settings")}
              icon={IconSettings}
              disabled={featuresLocked}
            />
          </ul>
        </nav>
      </OykScrollbar>
    </div>
  );
}
