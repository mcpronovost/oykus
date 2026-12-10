import { IconX } from "@tabler/icons-react";
import type { TypeListedSpace, TypeSpace } from "@/services/api";
import { oykClass } from "@/utils";
import { OykButton } from "@/components/ui";
import ImgPlaceholder1 from "@/assets/img/space-cover-1.webp";

type SpaceShelfCardProps = {
  space: TypeListedSpace;
  onSelect?: (space: TypeSpace) => void;
  onDelete?: (space: TypeSpace) => void;
};

export default function OykSpaceShelfCard({
  space,
  onSelect,
  onDelete,
}: SpaceShelfCardProps) {
  return (
    <div className="oyk-page-dashboard-shelf-item">
      <button
        className="oyk-page-dashboard-shelf-item-btn"
        onClick={() => onSelect?.(space)}
      >
        <div className={oykClass("oyk-page-dashboard-shelf-item-cover", space.currentUserRole === "GUEST" && "oyk-role-guest")}>
          <img
            src={space.cover || ImgPlaceholder1}
            alt={space.name}
            draggable={false}
            loading="lazy"
            className={oykClass("oyk-page-dashboard-shelf-item-cover-img", !space.isActive && "oyk-deactivated")}
          />
        </div>
        <p className="oyk-page-dashboard-shelf-item-name">{space.name}</p>
      </button>
      <div className="oyk-page-dashboard-shelf-item-delete">
        <OykButton
          start={IconX}
          shrink
          color="danger"
          variant="plain"
          onClick={() => onDelete?.(space)}
        />
      </div>
    </div>
  );
}
