import { ruleTester } from "../lib/rule-tester.ts";
import { loadingRequiresSkeleton } from "./loading-requires-skeleton.ts";

ruleTester.run("loading-requires-skeleton", loadingRequiresSkeleton, {
  valid: [
    {
      code: "const a = <Loading fallback={<UserCardSkeleton />}><UserCard /></Loading>;",
    },
    {
      code: "const a = <Loading fallback={<><HeaderSkeleton /><ListSkeleton /></>}><List /></Loading>;",
    },
    { code: "const a = <Loading fallback={<Skeleton />}><List /></Loading>;" },
    { code: "const a = <Show when={x}><List /></Show>;" },
    {
      code: "const a = <Suspense fallback={<ListPlaceholder />}><List /></Suspense>;",
      options: [{ components: ["Suspense"], skeletonPattern: "Placeholder$" }],
    },
  ],
  invalid: [
    {
      code: "const a = <Loading><List /></Loading>;",
      errors: [{ messageId: "missingFallback" }],
    },
    {
      code: "const a = <Loading fallback={<Spinner />}><List /></Loading>;",
      errors: [{ messageId: "notSkeleton" }],
    },
    {
      code: 'const a = <Loading fallback="Loading..."><List /></Loading>;',
      errors: [{ messageId: "notSkeleton" }],
    },
    {
      code: "const a = <Loading fallback={null}><List /></Loading>;",
      errors: [{ messageId: "notSkeleton" }],
    },
    {
      code: "const a = <Loading fallback={<p>Loading</p>}><List /></Loading>;",
      errors: [{ messageId: "notSkeleton" }],
    },
    {
      code: "const a = <Loading fallback={<><HeaderSkeleton /><Spinner /></>}><List /></Loading>;",
      errors: [{ messageId: "notSkeleton" }],
    },
    {
      code: "const a = <Loading fallback={skeleton}><List /></Loading>;",
      errors: [{ messageId: "notSkeleton" }],
    },
  ],
});
