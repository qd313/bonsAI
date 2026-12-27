/* The guard that keeps screen tests away from real addresses (noRealNetwork.ts) is itself checked here. The set-up
   file has already turned it on, as for every screen test. */
import { get, createServer } from "node:http";
import { connect } from "node:net";
import { describe, expect, it } from "vitest";
import { failIfSomethingWasRefused, takeRefused } from "./noRealNetwork";

const failedToConnect = (port: number, host: string) =>
  new Promise<string>((resolve) => {
    const socket = connect(port, host);
    socket.on("error", (error) => resolve(error.message));
    socket.on("connect", () => {
      socket.destroy();
      resolve("connected");
    });
  });

describe("no screen test may reach a real address", () => {
  it("refuses the PC's AI through fetch, and names the test and the address", async () => {
    await expect(fetch("http://127.0.0.1:11434/api/tags")).rejects.toThrow("127.0.0.1:11434");

    const [line, ...more] = takeRefused();
    expect(more).toEqual([]);
    expect(line).toContain("refuses the PC's AI through fetch");
    expect(line).toContain("src/test-harness/noRealNetwork.test.ts");
  });

  it("refuses it through http and through a raw socket too", async () => {
    const viaHttp = await new Promise<string>((resolve) => {
      get("http://localhost:11434/api/tags", () => resolve("answered")).on("error", (error) => resolve(error.message));
    });
    expect(viaHttp).toContain("localhost:11434");
    expect(await failedToConnect(8080, "192.168.1.10")).toContain("192.168.1.10:8080");
    expect(takeRefused()).toHaveLength(2);
  });

  it("fails the test afterwards even when the code swallowed the refusal", async () => {
    await fetch("https://ollama.com/library").catch(() => undefined);

    expect(failIfSomethingWasRefused).toThrow("ollama.com:443");
  });

  it("allows a small server the test opened itself", async () => {
    const server = createServer((_request, response) => response.end("here"));
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address() as { port: number };
    try {
      expect(await (await fetch(`http://127.0.0.1:${port}/`)).text()).toBe("here");
      expect(await failedToConnect(port, "127.0.0.1")).toBe("connected");
      expect(takeRefused()).toEqual([]);
    } finally {
      server.close();
    }
  });
});
