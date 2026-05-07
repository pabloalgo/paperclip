#!/usr/bin/env node
/**
 * Cleanup stale heartbeat runs from Paperclip DB.
 *
 * Usage:
 *   node scripts/cleanup-heartbeat-runs.js [--dry-run] [--status failed,cancelled,queued] [--batch-size 1000]
 *
 * Prerequisites: Server should be STOPPED to avoid DB contention.
 *
 * Order of operations:
 *   1. Delete child tables (FK dependencies)
 *   2. Delete heartbeat_runs in batches
 *   3. Report final state
 */

const postgres = require("postgres");

const DB_URL =
	process.env.DATABASE_URL ||
	"postgres://paperclip:paperclip@127.0.0.1:54329/paperclip";

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const BATCH_SIZE = parseInt(
	args.find((a) => a.startsWith("--batch-size="))?.split("=")[1] || "1000",
	10,
);
const statuses = args
	.find((a) => a.startsWith("--status="))
	?.split("=")[1]
	?.split(",") || ["failed", "cancelled"];

async function main() {
	const sql = postgres(DB_URL, {
		connect_timeout: 10,
		idle_timeout: 5,
		max_lifetime: 60,
		fetch_types: false,
	});

	try {
		console.log(`=== Heartbeat Runs Cleanup ===`);
		console.log(`Mode: ${DRY_RUN ? "DRY RUN" : "LIVE"}`);
		console.log(`Target statuses: ${statuses.join(", ")}`);
		console.log(`Batch size: ${BATCH_SIZE}`);
		console.log();

		// 0. Check current state
		const before =
			await sql`SELECT status, count(*)::int as cnt FROM heartbeat_runs GROUP BY status ORDER BY cnt DESC`;
		console.log("Current state:");
		for (const row of before)
			console.log(`  ${row.status}: ${row.cnt.toLocaleString()}`);
		const totalBefore = before.reduce((sum, r) => sum + r.cnt, 0);
		const targetCount = before
			.filter((r) => statuses.includes(r.status))
			.reduce((sum, r) => sum + r.cnt, 0);
		console.log(
			`  Total: ${totalBefore.toLocaleString()} | To delete: ${targetCount.toLocaleString()}`,
		);
		console.log();

		if (targetCount === 0) {
			console.log("Nothing to delete. Done.");
			await sql.end();
			return;
		}

		if (DRY_RUN) {
			console.log("Dry run - no changes made.");
			await sql.end();
			return;
		}

		// 1. Check if server is active (warn if so)
		const activeConns =
			await sql`SELECT count(*)::int as cnt FROM pg_stat_activity WHERE query != 'SELECT count(*)::int as cnt FROM pg_stat_activity WHERE query' AND state = 'active' AND pid != pg_backend_pid()`;
		if (activeConns[0].cnt > 5) {
			console.log(
				`⚠️  ${activeConns[0].cnt} active DB connections. Consider stopping the server first.`,
			);
			console.log("   Kill blocked queries? (this script will proceed anyway)");
		}

		// 2. Kill any blocked queries from previous attempts
		const blocked =
			await sql`SELECT pid, left(query, 80) as q FROM pg_stat_activity WHERE state = 'active' AND query LIKE '%heartbeat_runs%' AND pid != pg_backend_pid()`;
		if (blocked.length > 0) {
			console.log(`Terminating ${blocked.length} blocked queries...`);
			for (const b of blocked) {
				try {
					await sql`SELECT pg_terminate_backend(${b.pid})`;
					console.log(`  Killed ${b.pid}: ${b.q}`);
				} catch {}
			}
			console.log();
		}

		// 3. Delete child tables (FK dependencies)
		const childTables = [
			{ table: "heartbeat_run_events", column: "run_id" },
			{ table: "activity_log", column: "run_id" },
			{ table: "document_revisions", column: "created_by_run_id" },
			{ table: "cost_events", column: "heartbeat_run_id" },
			{ table: "workspace_operations", column: "heartbeat_run_id" },
			{ table: "agent_task_sessions", column: "last_run_id" },
		];

		console.log("Step 1: Delete child table rows...");
		let totalChildren = 0;
		for (const { table, column } of childTables) {
			try {
				const result =
					await sql`DELETE FROM ${sql(table)} WHERE ${sql(column)} IN (SELECT id FROM heartbeat_runs WHERE status IN ${sql(statuses)})`;
				if (result.count > 0) {
					console.log(`  ${table}: ${result.count.toLocaleString()} deleted`);
					totalChildren += result.count;
				}
			} catch (e) {
				console.log(`  ${table}: SKIP (${e.message.slice(0, 60)})`);
			}
		}
		console.log(`  Total children deleted: ${totalChildren.toLocaleString()}`);
		console.log();

		// 4. Delete heartbeat_runs in batches
		console.log("Step 2: Delete heartbeat_runs in batches...");
		let totalDeleted = 0;
		let round = 0;

		while (true) {
			round++;
			const result =
				await sql`DELETE FROM heartbeat_runs WHERE id IN (SELECT id FROM heartbeat_runs WHERE status IN ${sql(statuses)} LIMIT ${BATCH_SIZE})`;
			totalDeleted += result.count;
			if (round % 5 === 0 || result.count === 0) {
				process.stdout.write(
					`  Round ${round}: ${totalDeleted.toLocaleString()} total\n`,
				);
			}
			if (result.count === 0) break;
		}

		console.log(
			`  Deleted: ${totalDeleted.toLocaleString()} runs in ${round} rounds`,
		);
		console.log();

		// 5. Final state
		const after =
			await sql`SELECT status, count(*)::int as cnt FROM heartbeat_runs GROUP BY status ORDER BY cnt DESC`;
		console.log("Final state:");
		for (const row of after)
			console.log(`  ${row.status}: ${row.cnt.toLocaleString()}`);
		const totalAfter = after.reduce((sum, r) => sum + r.cnt, 0);
		console.log(
			`  Total: ${totalAfter.toLocaleString()} | Removed: ${(totalBefore - totalAfter).toLocaleString()}`,
		);
		console.log();
		console.log("✅ Done.");
	} catch (e) {
		console.error("Error:", e.message);
		process.exitCode = 1;
	} finally {
		await sql.end();
	}
}

main();
