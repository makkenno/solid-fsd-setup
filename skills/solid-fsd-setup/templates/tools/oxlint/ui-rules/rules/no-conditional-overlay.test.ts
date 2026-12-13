import { ruleTester } from "../lib/rule-tester.ts";
import { noConditionalOverlay } from "./no-conditional-overlay.ts";

ruleTester.run("no-conditional-overlay", noConditionalOverlay, {
  valid: [
    {
      code: "const a = <Dialog open={open()} onOpenChange={setOpen}><p>Body</p></Dialog>;",
    },
    {
      code: "const a = <Dialog.Root open={open()}><Dialog.Content>Body</Dialog.Content></Dialog.Root>;",
    },
    // Conditional content inside an always-mounted overlay is fine
    {
      code: "const a = <Dialog open={open()}><Show when={user()}><Dialog.Title>Hi</Dialog.Title></Show></Dialog>;",
    },
    // Overlays per list item are fine as long as each one is always mounted
    {
      code: "const a = <For each={items()}>{(item) => <Popover open={item.open}>x</Popover>}</For>;",
    },
    // A separate component function is a new boundary
    {
      code: "const a = <Show when={x()}><Panel /></Show>; function Panel() { return <Dialog open={o()}>x</Dialog>; }",
    },
    { code: "const a = cond && <Tooltip>x</Tooltip>;" },
  ],
  invalid: [
    {
      code: "const a = <Show when={open()}><Dialog>Body</Dialog></Show>;",
      errors: [{ messageId: "conditional" }],
    },
    {
      code: "const a = <div>{open() && <Sheet>Body</Sheet>}</div>;",
      errors: [{ messageId: "conditional" }],
    },
    {
      code: "const a = <div>{open() ? <Drawer>Body</Drawer> : null}</div>;",
      errors: [{ messageId: "conditional" }],
    },
    {
      code: "const a = <Show when={user()}>{(u) => <Dialog.Root>{u().name}</Dialog.Root>}</Show>;",
      errors: [{ messageId: "conditional" }],
    },
    {
      code: "const a = <Switch><Match when={x()}><AlertDialog>x</AlertDialog></Match></Switch>;",
      errors: [{ messageId: "conditional" }],
    },
    {
      code: "const a = <Show when={x()}><Menu>x</Menu></Show>;",
      options: [{ components: ["Menu"] }],
      errors: [{ messageId: "conditional" }],
    },
  ],
});
