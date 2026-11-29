CREATE TABLE "tax_calculations" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"assessment_year" text NOT NULL,
	"recommended" text NOT NULL,
	"new_regime_tax" integer NOT NULL,
	"old_regime_tax" integer NOT NULL,
	"inputs" jsonb NOT NULL,
	"result" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
