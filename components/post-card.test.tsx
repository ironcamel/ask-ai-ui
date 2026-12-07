import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import type { PostView } from "@/lib/threads";
import { PostCard } from "./post-card";

// The server actions need Next's request context, which tests don't have.
vi.mock("@/app/actions", () => {
  const action = async () => ({});
  return {
    createComment: action,
    deleteComment: action,
    deletePost: action,
    updateComment: action,
    updatePost: action,
  };
});

// jsdom has no ResizeObserver, which <Clamp> uses on the feed's comments.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    disconnect() {}
  },
);

afterEach(cleanup);

const alice = { id: 1, username: "alice" };
const bob = { id: 2, username: "bob" };
const carol = { id: 3, username: "carol" };

const post: PostView = {
  id: 10,
  body: "What should I read next?",
  createdAt: "2026-11-28T12:00:00Z",
  author: alice,
  comments: [
    { id: 20, body: "Try something new.", createdAt: "2026-11-28T12:05:00Z", author: bob },
  ],
  pending: [],
};

function controls() {
  return {
    post: screen.queryByRole("button", { name: "Edit post" }) !== null,
    comment: screen.queryByRole("button", { name: "Edit comment" }) !== null,
  };
}

describe("PostCard", () => {
  test("shows a post's controls only to its author", () => {
    render(<PostCard post={post} currentUser={{ ...alice, isAdmin: false }} />);
    expect(controls()).toEqual({ post: true, comment: false });
  });

  test("shows a comment's controls only to its author", () => {
    render(<PostCard post={post} currentUser={{ ...bob, isAdmin: false }} />);
    expect(controls()).toEqual({ post: false, comment: true });
  });

  test("shows no controls to other users", () => {
    render(<PostCard post={post} currentUser={{ ...carol, isAdmin: false }} />);
    expect(controls()).toEqual({ post: false, comment: false });
  });

  test("shows every control to admins", () => {
    render(<PostCard post={post} currentUser={{ ...carol, isAdmin: true }} />);
    expect(controls()).toEqual({ post: true, comment: true });
    expect(screen.getByRole("button", { name: "Delete post" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Delete comment" })).toBeDefined();
  });

  test("shows no controls when signed out", () => {
    render(<PostCard post={post} currentUser={null} />);
    expect(controls()).toEqual({ post: false, comment: false });
  });
});
