import type { FormEvent } from "react";

export function formDataFromSubmit(event: FormEvent<HTMLFormElement>) {
  const submitter = (event.nativeEvent as SubmitEvent).submitter;
  return new FormData(
    event.currentTarget,
    submitter instanceof HTMLElement ? submitter : null,
  );
}
