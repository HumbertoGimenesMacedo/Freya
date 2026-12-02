import { describe, expect, it } from "vitest";
import { emPortugues } from "../tex/plugin-tex";

describe("seno em português", () => {
  it("troca sin por sen e deixa sinc, sinh e o resto como estão", () => {
    expect(emPortugues(String.raw`b_n\sin(nx)+\sin x`)).toBe(String.raw`b_n\operatorname{sen}(nx)+\operatorname{sen} x`);
    expect(emPortugues(String.raw`\operatorname{sinc}(\theta)=\frac{\sin(\pi\theta)}{\pi\theta}`)).toBe(String.raw`\operatorname{sinc}(\theta)=\frac{\operatorname{sen}(\pi\theta)}{\pi\theta}`);
    expect(emPortugues(String.raw`\sinh x+\cos x`)).toBe(String.raw`\sinh x+\cos x`);
  });
});
