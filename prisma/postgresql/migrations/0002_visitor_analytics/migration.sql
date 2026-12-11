-- Visitor Analytics & Tracking Tables (KVKK-Compliant)

CREATE TABLE "visitor_profiles" (
    "id" TEXT NOT NULL,
    "visitorKey" TEXT NOT NULL,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "visitCount" INTEGER NOT NULL DEFAULT 1,
    "totalDurationSeconds" INTEGER NOT NULL DEFAULT 0,
    "lastIp" TEXT,
    "lastCountry" TEXT,
    "lastCountryCode" TEXT,
    "lastRegion" TEXT,
    "lastCity" TEXT,
    "lastDeviceType" TEXT NOT NULL DEFAULT 'unknown',
    "lastBrowser" TEXT NOT NULL DEFAULT 'Unknown',
    "lastOs" TEXT NOT NULL DEFAULT 'Unknown',

    CONSTRAINT "visitor_profiles_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "visitor_profiles_visitorKey_key" ON "visitor_profiles"("visitorKey");
CREATE INDEX "visitor_profiles_lastSeenAt_idx" ON "visitor_profiles"("lastSeenAt");

CREATE TABLE "visitor_visits" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "sessionKey" TEXT NOT NULL,
    "isReturning" BOOLEAN NOT NULL DEFAULT false,
    "ipAddress" TEXT,
    "ipAnonymized" BOOLEAN NOT NULL DEFAULT false,
    "country" TEXT,
    "countryCode" TEXT,
    "region" TEXT,
    "city" TEXT,
    "deviceType" TEXT NOT NULL DEFAULT 'unknown',
    "browser" TEXT NOT NULL DEFAULT 'Unknown',
    "os" TEXT NOT NULL DEFAULT 'Unknown',
    "referrer" TEXT,
    "entryPath" TEXT NOT NULL,
    "currentPath" TEXT NOT NULL,
    "currentTitle" TEXT,
    "durationSeconds" INTEGER NOT NULL DEFAULT 0,
    "pageviewCount" INTEGER NOT NULL DEFAULT 1,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "visitor_visits_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "visitor_visits_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "visitor_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "visitor_visits_sessionKey_key" ON "visitor_visits"("sessionKey");
CREATE INDEX "visitor_visits_startedAt_idx" ON "visitor_visits"("startedAt");
CREATE INDEX "visitor_visits_lastActiveAt_idx" ON "visitor_visits"("lastActiveAt");
CREATE INDEX "visitor_visits_profileId_idx" ON "visitor_visits"("profileId");
CREATE INDEX "visitor_visits_deviceType_startedAt_idx" ON "visitor_visits"("deviceType", "startedAt");
CREATE INDEX "visitor_visits_countryCode_startedAt_idx" ON "visitor_visits"("countryCode", "startedAt");

CREATE TABLE "visitor_pageviews" (
    "id" TEXT NOT NULL,
    "visitId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "pageTitle" TEXT,
    "articleSlug" TEXT,
    "durationSeconds" INTEGER NOT NULL DEFAULT 0,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastPingAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "visitor_pageviews_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "visitor_pageviews_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "visitor_visits"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "visitor_pageviews_viewedAt_idx" ON "visitor_pageviews"("viewedAt");
CREATE INDEX "visitor_pageviews_visitId_idx" ON "visitor_pageviews"("visitId");
CREATE INDEX "visitor_pageviews_path_viewedAt_idx" ON "visitor_pageviews"("path", "viewedAt");
CREATE INDEX "visitor_pageviews_articleSlug_idx" ON "visitor_pageviews"("articleSlug");
