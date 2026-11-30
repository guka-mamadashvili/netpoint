ALTER TABLE "np_project_categories"
ADD COLUMN "nameRu" TEXT;

ALTER TABLE "np_projects"
ADD COLUMN "titleRu" TEXT,
ADD COLUMN "summaryRu" TEXT,
ADD COLUMN "challengeRu" TEXT,
ADD COLUMN "solutionRu" TEXT,
ADD COLUMN "scopeRu" TEXT,
ADD COLUMN "resultsRu" TEXT,
ADD COLUMN "coverImageAltKa" TEXT,
ADD COLUMN "coverImageAltRu" TEXT;
