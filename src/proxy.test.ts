import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "./proxy";

function request(path: string, init?: ConstructorParameters<typeof NextRequest>[1]) {
  return new NextRequest(new URL(path, "http://localhost:3001"), init);
}

describe("proxy auth gate", () => {
  it("redirects unauthenticated requests for member pages to login", () => {
    for (const path of ["/toi", "/viec", "/quan-tri", "/quan-tri/thanh-vien"]) {
      const response = proxy(request(path));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("http://localhost:3001/login");
    }
  });

  it("lets guests open the public app pages without a session", () => {
    for (const path of ["/", "/hoc", "/hoc/mot-bai", "/trend", "/tai", "/tu-lieu"]) {
      const response = proxy(request(path));
      expect(response.status).toBe(200);
      expect(response.headers.get("x-middleware-next")).toBe("1");
    }
  });

  it("lets unauthenticated Server Actions reach the action wrapper", () => {
    const response = proxy(request("/", { method: "POST", headers: { "next-action": "test" } }));
    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("allows public routes without a session", () => {
    const response = proxy(request("/login"));
    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});
