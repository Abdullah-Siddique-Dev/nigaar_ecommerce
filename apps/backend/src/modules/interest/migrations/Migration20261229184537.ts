import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261229184537 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "customer_interest" drop constraint if exists "customer_interest_customer_id_interest_id_unique";`);
    this.addSql(`alter table if exists "interest" drop constraint if exists "interest_code_unique";`);
    this.addSql(`create table if not exists "interest" ("id" text not null, "code" text not null, "name" text not null, "group" text not null, "match_by" text check ("match_by" in ('tag', 'category')) not null, "match_value" text not null, "rank" integer not null default 0, "is_active" boolean not null default true, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "interest_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_interest_code_unique" ON "interest" ("code") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_interest_deleted_at" ON "interest" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "customer_interest" ("id" text not null, "customer_id" text not null, "interest_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "customer_interest_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_customer_interest_interest_id" ON "customer_interest" ("interest_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_customer_interest_deleted_at" ON "customer_interest" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_customer_interest_customer_id_interest_id_unique" ON "customer_interest" ("customer_id", "interest_id") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "customer_interest" add constraint "customer_interest_interest_id_foreign" foreign key ("interest_id") references "interest" ("id") on update cascade on delete cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "customer_interest" drop constraint if exists "customer_interest_interest_id_foreign";`);

    this.addSql(`drop table if exists "interest" cascade;`);

    this.addSql(`drop table if exists "customer_interest" cascade;`);
  }

}
