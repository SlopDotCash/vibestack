import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Alert, Button, Card, CardFooter, Checkbox, Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger,
  ErrorMessage, Form, LabeledField, List, ListItem, Progress, Status,
} from "@repo/ui";

declare const PREVIEW_CONTROL: string;

const variant = document.body.dataset.variant ?? "";
const report = () => { const output = document.querySelector("output"); if (output) output.textContent = "Request sent"; };

function Gift() {
  const [checked, setChecked] = useState(variant.startsWith("On"));
  return <label className="flex items-center gap-2">
    <Checkbox aria-label="Gift wrap" checked={checked} disabled={variant.endsWith("locked")}
      onCheckedChange={(value) => setChecked(value === true)} />
    Gift wrap
  </label>;
}

function Remove() {
  const [deleted, setDeleted] = useState(false);
  return <Dialog defaultOpen>
    <DialogTrigger asChild><Button variant="destructive">Delete</Button></DialogTrigger>
    <output>{deleted ? "Example removed" : "Example kept"}</output>
    <DialogContent>
      <DialogTitle>Delete the order?</DialogTitle>
      <CardFooter>
        <DialogClose asChild><Button variant="outline">Keep</Button></DialogClose>
        <DialogClose asChild><Button variant="destructive" onClick={() => setDeleted(true)}>Delete</Button></DialogClose>
      </CardFooter>
    </DialogContent>
  </Dialog>;
}

export function Example() {
  switch (PREVIEW_CONTROL) {
    case "Button": return <><Button disabled loading onClick={report}>Pay</Button><output>No request sent</output></>;
    case "Form": return <>
      <Form label="Payment" busy disabled onSend={report}><Button type="submit" loading>Pay</Button></Form>
      <output>No request sent</output>
    </>;
    case "LabeledField": return <>
      <LabeledField label="Amount in cents" value="0" invalid disabled onValue={report} /><output>No edit</output>
    </>;
    case "Dialog": return <Remove />;
    case "Status": return <Status label="Payment status" tone="error" message="Payment declined" />;
    case "List": return <List label="Things to do">{variant === "Empty" ? null : <li>Walk dog</li>}</List>;
    case "ListItem": return <ul><ListItem label="Task" pending={variant === "Pending"}>Water plants</ListItem></ul>;
    case "Checkbox": return <Gift />;
    case "Alert": return variant === "Refusal status"
      ? <Alert variant="info" aria-label="Sync">1 edit refused.</Alert>
      : <Alert variant="warn" aria-label="Sync">Change refused</Alert>;
    case "Card": return <Card role="region" aria-label="Reply">
      {variant === "Pending" ? <Progress value={null} aria-label="Waiting for reply" />
        : variant === "Failed" ? <ErrorMessage label="Reply failed" message="No reply" /> : "Hello"}
    </Card>;
    case "Progress": return <Progress value={null} aria-label="Upload" />;
    case "ErrorMessage": return <ErrorMessage label="Reply failed" message="No reply" />;
    default: throw new Error("Unknown component");
  }
}

const mount = document.querySelector("main"); if (!mount) throw new Error("Missing example mount");
createRoot(mount).render(<Example />);
