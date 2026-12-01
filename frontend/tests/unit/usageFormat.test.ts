import {
  remainingShare,
  timeUntil,
  usageTone,
} from "../../src/features/usage/format";

describe("usage format", () => {
  it("colours by how much is left", () => {
    expect(usageTone({ remaining: 30, limit: 30 })).toBe("primary");
    expect(usageTone({ remaining: 7, limit: 30 })).toBe("primary");
    expect(usageTone({ remaining: 6, limit: 30 })).toBe("warning"); // 20%
    expect(usageTone({ remaining: 0, limit: 30 })).toBe("danger");
    expect(usageTone({ remaining: 0, limit: 0 })).toBe("danger");
  });

  it("returns the share left, clamped to 0..1", () => {
    expect(remainingShare({ remaining: 15, limit: 30 })).toBe(0.5);
    expect(remainingShare({ remaining: 40, limit: 30 })).toBe(1);
    expect(remainingShare({ remaining: 3, limit: 0 })).toBe(0);
  });

  it("counts hours and minutes until the reset", () => {
    const now = new Date("2026-12-01T10:00:00Z");
    expect(timeUntil("2026-12-01T17:00:00Z", now)).toEqual({
      hours: 7,
      minutes: 0,
    });
    expect(timeUntil("2026-12-01T10:30:20Z", now)).toEqual({
      hours: 0,
      minutes: 31,
    });
    expect(timeUntil("2026-12-01T09:00:00Z", now)).toEqual({
      hours: 0,
      minutes: 0,
    });
  });
});
