-- CreateTable
CREATE TABLE "meeting_settings" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "midweekDay" INTEGER NOT NULL DEFAULT 3,
    "midweekTime" TEXT NOT NULL DEFAULT '19:30',
    "weekendDay" INTEGER NOT NULL DEFAULT 0,
    "weekendTime" TEXT NOT NULL DEFAULT '09:00',
    "cleaningMethods" TEXT[] DEFAULT ARRAY['groups', 'sectors']::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meeting_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meeting_user_designation" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "personId" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "meeting_user_designation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "meeting_settings_organizationId_key" ON "meeting_settings"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "meeting_user_designation_personId_designation_key" ON "meeting_user_designation"("personId", "designation");

-- CreateIndex
CREATE INDEX "meeting_user_designation_organizationId_idx" ON "meeting_user_designation"("organizationId");

-- AddForeignKey
ALTER TABLE "meeting_settings" ADD CONSTRAINT "meeting_settings_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_user_designation" ADD CONSTRAINT "meeting_user_designation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_user_designation" ADD CONSTRAINT "meeting_user_designation_personId_fkey" FOREIGN KEY ("personId") REFERENCES "person"("id") ON DELETE CASCADE ON UPDATE CASCADE;
