import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1797494796262 implements MigrationInterface {
    name = 'Init1797494796262'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."trucks_tempzone_enum" AS ENUM('FROZEN', 'CHILLED')`);
        await queryRunner.query(`CREATE TABLE "trucks" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying NOT NULL, "tempZone" "public"."trucks_tempzone_enum" NOT NULL, "capacity" integer NOT NULL, "usedSlots" integer NOT NULL DEFAULT '0', "origin" character varying NOT NULL, "destination" character varying NOT NULL, "lat" double precision NOT NULL, "lng" double precision NOT NULL, "status" character varying NOT NULL DEFAULT 'ACTIVE', CONSTRAINT "UQ_81dd531ac26091e9891edcca877" UNIQUE ("code"), CONSTRAINT "CHK_96b721249542c33c2770a05b94" CHECK ("usedSlots" >= 0 AND "usedSlots" <= "capacity"), CONSTRAINT "PK_6a134fb7caa4fb476d8a6e035f9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "rescue_plans" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "incidentId" uuid NOT NULL, "moves" jsonb NOT NULL, "unplaced" jsonb NOT NULL, "status" character varying NOT NULL DEFAULT 'PROPOSED', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_90091f9ab0caba79cab938a2a3e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "incidents" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "eventId" character varying NOT NULL, "truckId" uuid NOT NULL, "type" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'OPEN', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_966dfa730e2e66973700dbdfa1b" UNIQUE ("eventId"), CONSTRAINT "PK_ccb34c01719889017e2246469f9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_0f5f3bb0b0d1a0372423e5491f" ON "incidents" ("truckId") WHERE "status" = 'OPEN'`);
        await queryRunner.query(`CREATE TYPE "public"."shipments_tempzone_enum" AS ENUM('FROZEN', 'CHILLED')`);
        await queryRunner.query(`CREATE TABLE "shipments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "customer" character varying NOT NULL, "tempZone" "public"."shipments_tempzone_enum" NOT NULL, "pallets" integer NOT NULL, "origin" character varying NOT NULL, "destination" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_6deda4532ac542a93eab214b564" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "idempotency_keys" ("key" character varying NOT NULL, "requestHash" character varying NOT NULL, "response" jsonb, CONSTRAINT "PK_0afd83cbf08c9d12089a9bffc5e" PRIMARY KEY ("key"))`);
        await queryRunner.query(`CREATE TABLE "allocations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "shipmentId" uuid NOT NULL, "truckId" uuid NOT NULL, "pallets" integer NOT NULL, "active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_ca63099fc248466264af0fa6f1f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_5a5b37eddc11b322492b1a197c" ON "allocations" ("shipmentId") `);
        await queryRunner.query(`CREATE INDEX "IDX_30fba85edadaed796331e1f900" ON "allocations" ("truckId") `);
        await queryRunner.query(`CREATE TABLE "audit_logs" ("id" SERIAL NOT NULL, "action" character varying NOT NULL, "actor" character varying NOT NULL, "details" jsonb NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_1bb179d048bbc581caa3b013439" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "audit_logs"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_30fba85edadaed796331e1f900"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5a5b37eddc11b322492b1a197c"`);
        await queryRunner.query(`DROP TABLE "allocations"`);
        await queryRunner.query(`DROP TABLE "idempotency_keys"`);
        await queryRunner.query(`DROP TABLE "shipments"`);
        await queryRunner.query(`DROP TYPE "public"."shipments_tempzone_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0f5f3bb0b0d1a0372423e5491f"`);
        await queryRunner.query(`DROP TABLE "incidents"`);
        await queryRunner.query(`DROP TABLE "rescue_plans"`);
        await queryRunner.query(`DROP TABLE "trucks"`);
        await queryRunner.query(`DROP TYPE "public"."trucks_tempzone_enum"`);
    }

}
