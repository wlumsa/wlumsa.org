import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";
import { sql } from "@payloadcms/db-postgres";

const previousTotal = { amount: 2582, date: "2026-11-01T00:00:00-04:00" };
const confirmedTotal = { amount: 16000, date: "2026-12-09T00:00:00-05:00" };

async function replaceTotal(
  db: MigrateUpArgs["db"],
  from: typeof previousTotal,
  to: typeof confirmedTotal
) {
  await db.execute(sql`
    WITH updated_campaign AS (
      UPDATE "charity_campaigns"
      SET
        "fundraising_amount_raised" = ${to.amount},
        "fundraising_last_verified_at" = ${to.date}::timestamptz,
        "updated_at" = now()
      WHERE "campaign_type" = 'charity-week'
        AND "year" = 2026
        AND "_status" = 'published'
        AND "fundraising_currency" = 'CAD'
        AND "fundraising_amount_state" = 'verified'
        AND "fundraising_amount_raised" = ${from.amount}
        AND "fundraising_last_verified_at" = ${from.date}::timestamptz
      RETURNING "id"
    )
    UPDATE "_charity_campaigns_v" AS version
    SET
      "version_fundraising_amount_raised" = ${to.amount},
      "version_fundraising_last_verified_at" = ${to.date}::timestamptz,
      "version_updated_at" = now(),
      "updated_at" = now()
    FROM updated_campaign
    WHERE version."parent_id" = updated_campaign."id"
      AND version."latest" = true
      AND version."version_fundraising_currency" = 'CAD'
      AND version."version_fundraising_amount_state" = 'verified'
      AND version."version_fundraising_amount_raised" = ${from.amount}
      AND version."version_fundraising_last_verified_at" = ${from.date}::timestamptz
  `);
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await replaceTotal(db, previousTotal, confirmedTotal);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await replaceTotal(db, confirmedTotal, previousTotal);
}
