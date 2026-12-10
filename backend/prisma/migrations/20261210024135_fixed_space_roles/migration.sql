BEGIN;

CREATE TYPE "SpaceRole" AS ENUM ('OWNER', 'MANAGER', 'EDITOR', 'COLLABORATOR', 'GUEST');

ALTER TABLE "core_spaces_members"
    DROP CONSTRAINT "core_spaces_members_roleId_spaceId_fkey",
    DROP COLUMN "roleId",
    ADD COLUMN "role" "SpaceRole" NOT NULL;

ALTER TABLE "core_spaces_roles_permissions"
    DROP CONSTRAINT "core_spaces_roles_permissions_roleId_fkey",
    DROP COLUMN "roleId",
    ADD COLUMN "spaceId" UUID NOT NULL,
    ADD COLUMN "role" "SpaceRole" NOT NULL;

DROP TABLE "core_spaces_roles";

CREATE UNIQUE INDEX "core_spaces_roles_permissions_spaceId_role_permission_key"
    ON "core_spaces_roles_permissions"("spaceId", "role", "permission");

ALTER TABLE "core_spaces_roles_permissions"
    ADD CONSTRAINT "core_spaces_roles_permissions_spaceId_fkey"
    FOREIGN KEY ("spaceId") REFERENCES "core_spaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
