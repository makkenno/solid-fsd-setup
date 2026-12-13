import { ruleTester } from "../lib/rule-tester.ts";
import { noHoverInteraction } from "./no-hover-interaction.ts";

ruleTester.run("no-hover-interaction", noHoverInteraction, {
  valid: [
    { code: "const a = <button onClick={open}>Open</button>;" },
    { code: "const a = <div onPointerDown={start} onKeyDown={key} />;" },
    { code: "const a = <div onMouseLeave={reset} />;" },
    {
      code: "const a = <div onMouseEnter={track} />;",
      options: [{ events: ["mouseover"] }],
    },
  ],
  invalid: [
    {
      code: "const a = <div onMouseEnter={open} />;",
      errors: [{ messageId: "hover" }],
    },
    {
      code: "const a = <div onMouseOver={open} />;",
      errors: [{ messageId: "hover" }],
    },
    {
      code: "const a = <div onPointerEnter={open} />;",
      errors: [{ messageId: "hover" }],
    },
    {
      code: "const a = <div onmouseenter={open} />;",
      errors: [{ messageId: "hover" }],
    },
    {
      code: "const a = <div on:mouseenter={open} />;",
      errors: [{ messageId: "hover" }],
    },
  ],
});
