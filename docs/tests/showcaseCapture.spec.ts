import { describe, expect, it, vi } from "vitest";
import { HttpError, retryIfRefused, shotKey } from "../scripts/showcase/capture.js";

describe("shotKey", () => {
	it("derives a 16-hex-character key from the bytes", () => {
		const key = shotKey(Buffer.from("some image bytes"));

		expect(key).toMatch(/^shots\/[0-9a-f]{16}\.webp$/);
	});

	it("is stable for identical bytes", () => {
		const bytes = Buffer.from("same");

		expect(shotKey(bytes)).toBe(shotKey(Buffer.from("same")));
	});

	it("changes when a single byte changes", () => {
		expect(shotKey(Buffer.from("abc"))).not.toBe(shotKey(Buffer.from("abd")));
	});
});

describe("retryIfRefused", () => {
	it("does not open the second browser when the first succeeds", async () => {
		const first = vi.fn().mockResolvedValue("first"),
			second = vi.fn(),
			result = await retryIfRefused(first, second);

		expect(result).toBe("first");
		expect(second).not.toHaveBeenCalled();
	});

	it("uses the second browser when the first is refused", async () => {
		const first = vi.fn().mockRejectedValue(new HttpError(403)),
			second = vi.fn().mockResolvedValue("second"),
			result = await retryIfRefused(first, second);

		expect(result).toBe("second");
	});

	it.each([new HttpError(502), new HttpError(undefined), new Error("Timeout")])(
		"does not retry %s",
		async (error) => {
			const first = vi.fn().mockRejectedValue(error),
				second = vi.fn(),
				attempt = retryIfRefused(first, second);

			await expect(attempt).rejects.toBe(error);
			expect(second).not.toHaveBeenCalled();
		},
	);

	it("reports the second failure when both are refused", async () => {
		const first = vi.fn().mockRejectedValue(new HttpError(403)),
			second = vi.fn().mockRejectedValue(new Error("still refused")),
			attempt = retryIfRefused(first, second);

		await expect(attempt).rejects.toThrow("still refused");
	});
});
