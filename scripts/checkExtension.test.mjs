import { describe, expect, it } from "vitest";

import { complaintIn } from "./checkExtension.mjs";
import { messagesIn } from "./extension/chrome.mjs";

describe("complaintIn", () => {
  const logged = (type) => ({
    method: "Runtime.consoleAPICalled",
    params: { type, args: [{ value: "broke" }, { description: "Error: why" }] },
  });

  it("hears an exception nobody caught and an error written to the console", () => {
    const thrown = {
      exceptionDetails: { text: "Uncaught", exception: { description: "Error: a" } },
    };
    expect(complaintIn({ method: "Runtime.exceptionThrown", params: thrown })).toBe("Error: a");
    expect(complaintIn(logged("error"))).toBe("broke Error: why");
  });

  it("does not mind anything else", () => {
    expect(complaintIn(logged("log"))).toBeNull();
    expect(complaintIn({ method: "Page.loadEventFired", params: {} })).toBeNull();
  });
});

describe("messagesIn", () => {
  it("keeps a message that has not arrived whole for later", () => {
    expect(messagesIn('{"id":1}\0{"id":2}\0{"i')).toEqual({
      messages: [{ id: 1 }, { id: 2 }],
      rest: '{"i',
    });
  });
});
