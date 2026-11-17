-- CreateEnum
CREATE TYPE "np_role" AS ENUM ('ADMIN', 'EDITOR');

-- CreateEnum
CREATE TYPE "np_publication_status" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "np_inquiry_status" AS ENUM ('NEW', 'IN_PROGRESS', 'RESPONDED', 'CLOSED');

-- CreateTable
CREATE TABLE "np_users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "role" "np_role" NOT NULL DEFAULT 'EDITOR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "np_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_sessions" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "np_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_accounts" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "np_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_verifications" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "np_verifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_project_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameKa" TEXT,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "np_project_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_projects" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleKa" TEXT,
    "slug" TEXT NOT NULL,
    "clientName" TEXT,
    "location" TEXT,
    "completedAt" TIMESTAMP(3),
    "summary" TEXT NOT NULL,
    "summaryKa" TEXT,
    "challenge" TEXT,
    "challengeKa" TEXT,
    "solution" TEXT,
    "solutionKa" TEXT,
    "scope" TEXT,
    "scopeKa" TEXT,
    "results" TEXT,
    "resultsKa" TEXT,
    "technologies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "coverImage" TEXT,
    "coverImageAlt" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "status" "np_publication_status" NOT NULL DEFAULT 'DRAFT',
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "categoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "publishedAt" TIMESTAMP(3),

    CONSTRAINT "np_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_project_images" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "projectId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "np_project_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_services" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleKa" TEXT,
    "slug" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "excerptKa" TEXT,
    "body" TEXT NOT NULL,
    "bodyKa" TEXT,
    "icon" TEXT NOT NULL DEFAULT 'network',
    "heroImage" TEXT,
    "imageAlt" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "status" "np_publication_status" NOT NULL DEFAULT 'DRAFT',
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "publishedAt" TIMESTAMP(3),

    CONSTRAINT "np_services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_service_capabilities" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleKa" TEXT,
    "description" TEXT,
    "descriptionKa" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "serviceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "np_service_capabilities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_partners" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "descriptionKa" TEXT,
    "websiteUrl" TEXT,
    "logoUrl" TEXT,
    "category" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "np_publication_status" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "np_partners_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_team_members" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "jobTitle" TEXT NOT NULL,
    "jobTitleKa" TEXT,
    "biography" TEXT,
    "biographyKa" TEXT,
    "portraitUrl" TEXT,
    "linkedinUrl" TEXT,
    "email" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "status" "np_publication_status" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "np_team_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_contact_submissions" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "companyName" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "serviceInterest" TEXT,
    "description" TEXT NOT NULL,
    "privacyConsent" BOOLEAN NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "status" "np_inquiry_status" NOT NULL DEFAULT 'NEW',
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "np_contact_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_contact_notes" (
    "id" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "authorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "np_contact_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_media_assets" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "pathname" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "alt" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "np_media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_site_settings" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "np_site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "np_audit_logs" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "metadata" JSONB,
    "actorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "np_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_np_project_services" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_np_project_services_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "np_users_email_key" ON "np_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "np_sessions_token_key" ON "np_sessions"("token");

-- CreateIndex
CREATE INDEX "np_sessions_userId_idx" ON "np_sessions"("userId");

-- CreateIndex
CREATE INDEX "np_accounts_userId_idx" ON "np_accounts"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "np_accounts_providerId_accountId_key" ON "np_accounts"("providerId", "accountId");

-- CreateIndex
CREATE INDEX "np_verifications_identifier_idx" ON "np_verifications"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "np_project_categories_slug_key" ON "np_project_categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "np_projects_slug_key" ON "np_projects"("slug");

-- CreateIndex
CREATE INDEX "np_projects_status_displayOrder_idx" ON "np_projects"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "np_projects_featured_status_idx" ON "np_projects"("featured", "status");

-- CreateIndex
CREATE INDEX "np_projects_categoryId_idx" ON "np_projects"("categoryId");

-- CreateIndex
CREATE INDEX "np_project_images_projectId_sortOrder_idx" ON "np_project_images"("projectId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "np_services_slug_key" ON "np_services"("slug");

-- CreateIndex
CREATE INDEX "np_services_status_displayOrder_idx" ON "np_services"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "np_services_featured_status_idx" ON "np_services"("featured", "status");

-- CreateIndex
CREATE INDEX "np_service_capabilities_serviceId_sortOrder_idx" ON "np_service_capabilities"("serviceId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "np_partners_slug_key" ON "np_partners"("slug");

-- CreateIndex
CREATE INDEX "np_partners_status_displayOrder_idx" ON "np_partners"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "np_team_members_status_displayOrder_idx" ON "np_team_members"("status", "displayOrder");

-- CreateIndex
CREATE INDEX "np_contact_submissions_status_createdAt_idx" ON "np_contact_submissions"("status", "createdAt");

-- CreateIndex
CREATE INDEX "np_contact_submissions_email_idx" ON "np_contact_submissions"("email");

-- CreateIndex
CREATE INDEX "np_contact_submissions_ipHash_createdAt_idx" ON "np_contact_submissions"("ipHash", "createdAt");

-- CreateIndex
CREATE INDEX "np_contact_notes_submissionId_createdAt_idx" ON "np_contact_notes"("submissionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "np_media_assets_url_key" ON "np_media_assets"("url");

-- CreateIndex
CREATE UNIQUE INDEX "np_media_assets_pathname_key" ON "np_media_assets"("pathname");

-- CreateIndex
CREATE INDEX "np_media_assets_createdAt_idx" ON "np_media_assets"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "np_site_settings_key_key" ON "np_site_settings"("key");

-- CreateIndex
CREATE INDEX "np_audit_logs_entity_entityId_createdAt_idx" ON "np_audit_logs"("entity", "entityId", "createdAt");

-- CreateIndex
CREATE INDEX "np_audit_logs_actorId_createdAt_idx" ON "np_audit_logs"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "_np_project_services_B_index" ON "_np_project_services"("B");

-- AddForeignKey
ALTER TABLE "np_sessions" ADD CONSTRAINT "np_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "np_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "np_accounts" ADD CONSTRAINT "np_accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "np_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "np_projects" ADD CONSTRAINT "np_projects_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "np_project_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "np_project_images" ADD CONSTRAINT "np_project_images_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "np_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "np_service_capabilities" ADD CONSTRAINT "np_service_capabilities_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "np_services"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "np_contact_notes" ADD CONSTRAINT "np_contact_notes_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "np_contact_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "np_contact_notes" ADD CONSTRAINT "np_contact_notes_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "np_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "np_media_assets" ADD CONSTRAINT "np_media_assets_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "np_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "np_audit_logs" ADD CONSTRAINT "np_audit_logs_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "np_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_np_project_services" ADD CONSTRAINT "_np_project_services_A_fkey" FOREIGN KEY ("A") REFERENCES "np_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_np_project_services" ADD CONSTRAINT "_np_project_services_B_fkey" FOREIGN KEY ("B") REFERENCES "np_services"("id") ON DELETE CASCADE ON UPDATE CASCADE;

