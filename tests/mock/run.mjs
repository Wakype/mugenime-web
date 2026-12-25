/** Jalankan Next dengan mock: node tests/mock/run.mjs dev|build|start */
import { spawn } from "node:child_process";
import { createConnection } from "node:net";
import { fileURLToPath } from "node:url";
import { APP_PORT, MOCK_PORT, mockEnv } from "./env.mjs";

const command = process.argv[2] ?? "dev";
const isUp = (port) =>
  new Promise((resolve) => {
    const socket = createConnection(port, "127.0.0.1");
    socket.once("connect", () => (socket.destroy(), resolve(true)));
    socket.once("error", () => resolve(false));
  });

let mock;
if (!(await isUp(MOCK_PORT))) {
  mock = spawn(process.execPath, [fileURLToPath(new URL("./server.mjs", import.meta.url)), String(MOCK_PORT)], {
    stdio: "inherit",
  });
  while (!(await isUp(MOCK_PORT))) await new Promise((r) => setTimeout(r, 100));
}

const args = ["node_modules/next/dist/bin/next", command];
if (command !== "build") args.push("-p", String(APP_PORT), "-H", "127.0.0.1");
const next = spawn(process.execPath, args, { stdio: "inherit", env: { ...process.env, ...mockEnv } });
const stop = () => {
  next.kill();
  mock?.kill();
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
next.on("exit", (code) => {
  mock?.kill();
  process.exit(code ?? 0);
});
