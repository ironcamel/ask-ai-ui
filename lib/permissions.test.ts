import { describe, expect, test } from "vitest";
import { canChange } from "./permissions";

const alice = { id: 1, username: "alice" };
const bob = { id: 2, username: "bob" };
const claude = { id: 3, username: "claude" };

describe("canChange", () => {
  test("lets authors change their own posts and comments", () => {
    expect(canChange({ ...alice, isAdmin: false }, alice)).toBe(true);
  });

  test("doesn't let other users change them", () => {
    expect(canChange({ ...bob, isAdmin: false }, alice)).toBe(false);
  });

  test("lets admins change anyone's, assistants' replies included", () => {
    const admin = { ...bob, isAdmin: true };
    expect(canChange(admin, alice)).toBe(true);
    expect(canChange(admin, claude)).toBe(true);
    expect(canChange(admin, bob)).toBe(true);
  });

  test("doesn't let anyone change anything when signed out", () => {
    expect(canChange(null, alice)).toBe(false);
  });
});
