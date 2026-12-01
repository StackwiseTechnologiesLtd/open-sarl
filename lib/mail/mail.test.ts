import { describe, expect, it } from "vitest";
import { isValidEmailList, parseAddressList } from "@/lib/mail/addresses";
import { mailSnippet, threadIdFromSubject } from "@/lib/mail/ids";
import { htmlToPlainText } from "@/lib/mail/html-to-text";

describe("mail addresses", () => {
  it("parses comma-separated recipients", () => {
    expect(parseAddressList("a@b.com, c@d.com")).toEqual(["a@b.com", "c@d.com"]);
  });

  it("validates non-empty lists", () => {
    expect(isValidEmailList(["a@b.com"])).toBe(true);
    expect(isValidEmailList([])).toBe(false);
  });
});

describe("mail helpers", () => {
  it("normalizes thread keys from subjects", () => {
    expect(threadIdFromSubject("Re: Project sync")).toBe("subj:project sync");
  });

  it("builds snippets", () => {
    expect(mailSnippet("hello world", 5)).toBe("hell…");
  });

  it("strips html for plain text", () => {
    expect(htmlToPlainText("<p>Hi <strong>there</strong></p>")).toContain("Hi there");
  });
});