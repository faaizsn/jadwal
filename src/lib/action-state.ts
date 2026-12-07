export type FormFieldErrors = Partial<Record<string, string[]>>;

export type ActionState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: FormFieldErrors }
  | { status: "success"; message: string };

export const idleState: ActionState = { status: "idle" };
